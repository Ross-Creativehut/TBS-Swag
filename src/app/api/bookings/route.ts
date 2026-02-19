import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateReferenceNumber } from '@/lib/utils'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const workshopId = searchParams.get('workshopId')
  const trainerId = searchParams.get('trainerId')
  const regionId = searchParams.get('regionId')

  const where: any = {}
  if (status) where.status = status
  if (workshopId) where.workshopId = workshopId
  if (regionId) where.regionId = regionId

  // Trainers can only see their own bookings
  if (session.user.role === 'TRAINER') {
    const trainer = await prisma.trainer.findUnique({ where: { userId: session.user.id } })
    if (trainer) {
      where.trainerId = trainer.id
    }
  } else if (trainerId) {
    where.trainerId = trainerId
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      workshop: true,
      trainer: { include: { user: { select: { name: true } } } },
      region: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(bookings)
}

// Public endpoint for schools to create bookings
export async function POST(request: NextRequest) {
  const body = await request.json()

  // Validate required fields
  if (!body.workshopId || !body.schoolName || !body.contactName || !body.contactEmail || !body.date) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Get workshop details
  const workshop = await prisma.workshop.findUnique({
    where: { id: body.workshopId },
    include: { trainer: true },
  })

  if (!workshop || !workshop.active) {
    return NextResponse.json({ error: 'Workshop not found or not available' }, { status: 404 })
  }

  // Calculate end time
  let endTime = body.endTime
  if (!endTime && body.startTime) {
    const [h, m] = body.startTime.split(':').map(Number)
    const totalMins = h * 60 + m + workshop.duration
    endTime = `${String(Math.floor(totalMins / 60)).padStart(2, '0')}:${String(totalMins % 60).padStart(2, '0')}`
  }

  const booking = await prisma.booking.create({
    data: {
      referenceNumber: generateReferenceNumber(),
      workshopId: body.workshopId,
      trainerId: body.trainerId || workshop.trainerId,
      regionId: body.regionId || workshop.regionId,
      schoolName: body.schoolName,
      schoolAddress: body.schoolAddress || null,
      schoolPostcode: body.schoolPostcode || null,
      contactName: body.contactName,
      contactEmail: body.contactEmail,
      contactPhone: body.contactPhone || null,
      date: new Date(body.date),
      startTime: body.startTime || '09:00',
      endTime: endTime || null,
      participants: body.participants || null,
      totalPrice: workshop.price,
      formData: body.formData ? JSON.stringify(body.formData) : null,
      schoolNotes: body.schoolNotes || null,
      status: 'PENDING',
    },
  })

  // Create status history entry
  await prisma.bookingStatusHistory.create({
    data: {
      bookingId: booking.id,
      status: 'PENDING',
      note: 'Booking submitted by school',
    },
  })

  return NextResponse.json({
    referenceNumber: booking.referenceNumber,
    message: 'Booking request submitted successfully',
  }, { status: 201 })
}
