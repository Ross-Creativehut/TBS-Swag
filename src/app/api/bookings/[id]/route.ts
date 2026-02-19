import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createCalendarEvent, deleteCalendarEvent } from '@/lib/calendar'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: {
      workshop: { include: { bookingForm: true } },
      trainer: { include: { user: { select: { name: true, email: true } } } },
      region: true,
      statusHistory: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
  }

  return NextResponse.json(booking)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || !['ADMIN', 'TRAINER'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { workshop: true, trainer: { include: { user: true } } },
  })

  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
  }

  const updateData: any = {}
  if (body.status !== undefined) updateData.status = body.status
  if (body.trainerId !== undefined) updateData.trainerId = body.trainerId || null
  if (body.date !== undefined) updateData.date = new Date(body.date)
  if (body.startTime !== undefined) updateData.startTime = body.startTime
  if (body.endTime !== undefined) updateData.endTime = body.endTime
  if (body.adminNotes !== undefined) updateData.adminNotes = body.adminNotes
  if (body.totalPrice !== undefined) updateData.totalPrice = body.totalPrice

  const updated = await prisma.booking.update({
    where: { id: params.id },
    data: updateData,
  })

  // Record status change
  if (body.status && body.status !== booking.status) {
    await prisma.bookingStatusHistory.create({
      data: {
        bookingId: params.id,
        status: body.status,
        note: body.statusNote || `Status changed to ${body.status}`,
        changedBy: session.user.id,
      },
    })

    // Create Google Calendar event when confirmed
    if (body.status === 'CONFIRMED' && booking.trainer) {
      try {
        const eventId = await createCalendarEvent(booking.trainer.userId, {
          title: `${booking.workshop.title} — ${booking.schoolName}`,
          description: `Booking: ${booking.referenceNumber}\nSchool: ${booking.schoolName}\nContact: ${booking.contactName} (${booking.contactEmail})`,
          date: updated.date,
          startTime: updated.startTime,
          endTime: updated.endTime || updated.startTime,
          location: booking.schoolAddress || undefined,
        })

        if (eventId) {
          await prisma.booking.update({
            where: { id: params.id },
            data: { googleEventId: eventId },
          })
        }
      } catch (err) {
        // Calendar sync is non-critical
        console.error('Failed to create calendar event:', err)
      }
    }

    // Delete calendar event when cancelled
    if (body.status === 'CANCELLED' && booking.googleEventId && booking.trainer) {
      try {
        await deleteCalendarEvent(booking.trainer.userId, booking.googleEventId)
        await prisma.booking.update({
          where: { id: params.id },
          data: { googleEventId: null },
        })
      } catch (err) {
        console.error('Failed to delete calendar event:', err)
      }
    }
  }

  return NextResponse.json(updated)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.bookingStatusHistory.deleteMany({ where: { bookingId: params.id } })
  await prisma.booking.delete({ where: { id: params.id } })

  return NextResponse.json({ message: 'Booking deleted' })
}
