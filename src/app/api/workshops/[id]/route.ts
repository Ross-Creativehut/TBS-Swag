import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { slugify } from '@/lib/utils'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const workshop = await prisma.workshop.findUnique({
    where: { id: params.id },
    include: {
      trainer: { include: { user: { select: { name: true, email: true } } } },
      region: true,
      bookingForm: true,
      bookings: {
        orderBy: { date: 'desc' },
        take: 20,
      },
    },
  })

  if (!workshop) {
    return NextResponse.json({ error: 'Workshop not found' }, { status: 404 })
  }

  return NextResponse.json(workshop)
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

  const updateData: any = {}
  if (body.title !== undefined) {
    updateData.title = body.title
    updateData.slug = slugify(body.title)
  }
  if (body.description !== undefined) updateData.description = body.description
  if (body.category !== undefined) updateData.category = body.category
  if (body.duration !== undefined) updateData.duration = body.duration
  if (body.maxParticipants !== undefined) updateData.maxParticipants = body.maxParticipants
  if (body.minParticipants !== undefined) updateData.minParticipants = body.minParticipants
  if (body.price !== undefined) updateData.price = body.price
  if (body.ageRange !== undefined) updateData.ageRange = body.ageRange
  if (body.requirements !== undefined) updateData.requirements = body.requirements
  if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl
  if (body.active !== undefined) updateData.active = body.active
  if (body.trainerId !== undefined) updateData.trainerId = body.trainerId || null
  if (body.regionId !== undefined) updateData.regionId = body.regionId || null
  if (body.bookingFormId !== undefined) updateData.bookingFormId = body.bookingFormId || null

  const workshop = await prisma.workshop.update({
    where: { id: params.id },
    data: updateData,
  })

  return NextResponse.json(workshop)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check for existing bookings
  const bookingCount = await prisma.booking.count({
    where: { workshopId: params.id },
  })

  if (bookingCount > 0) {
    // Soft delete - deactivate instead
    await prisma.workshop.update({
      where: { id: params.id },
      data: { active: false },
    })
    return NextResponse.json({ message: 'Workshop deactivated (has existing bookings)' })
  }

  await prisma.workshop.delete({ where: { id: params.id } })
  return NextResponse.json({ message: 'Workshop deleted' })
}
