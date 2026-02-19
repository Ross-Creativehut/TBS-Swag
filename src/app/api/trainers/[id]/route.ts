import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const trainer = await prisma.trainer.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      regions: { include: { region: true } },
      workshops: { include: { region: true } },
      bookings: {
        orderBy: { date: 'desc' },
        take: 20,
        include: { workshop: true },
      },
      availability: true,
    },
  })

  if (!trainer) {
    return NextResponse.json({ error: 'Trainer not found' }, { status: 404 })
  }

  return NextResponse.json(trainer)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  const result = await prisma.$transaction(async (tx) => {
    // Update user name if provided
    const trainer = await tx.trainer.findUnique({
      where: { id: params.id },
      select: { userId: true },
    })

    if (!trainer) throw new Error('Trainer not found')

    if (body.name) {
      await tx.user.update({
        where: { id: trainer.userId },
        data: { name: body.name },
      })
    }

    // Update trainer details
    const updatedTrainer = await tx.trainer.update({
      where: { id: params.id },
      data: {
        bio: body.bio !== undefined ? body.bio : undefined,
        phone: body.phone !== undefined ? body.phone : undefined,
        specialties: body.specialties ? JSON.stringify(body.specialties) : undefined,
        calendarId: body.calendarId !== undefined ? body.calendarId : undefined,
        active: body.active !== undefined ? body.active : undefined,
      },
    })

    // Update regions if provided
    if (body.regionIds !== undefined) {
      await tx.trainerRegion.deleteMany({ where: { trainerId: params.id } })
      if (body.regionIds.length > 0) {
        await tx.trainerRegion.createMany({
          data: body.regionIds.map((regionId: string) => ({
            trainerId: params.id,
            regionId,
          })),
        })
      }
    }

    return updatedTrainer
  })

  return NextResponse.json(result)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const bookingCount = await prisma.booking.count({
    where: { trainerId: params.id },
  })

  if (bookingCount > 0) {
    await prisma.trainer.update({
      where: { id: params.id },
      data: { active: false },
    })
    return NextResponse.json({ message: 'Trainer deactivated (has existing bookings)' })
  }

  const trainer = await prisma.trainer.findUnique({
    where: { id: params.id },
    select: { userId: true },
  })

  if (trainer) {
    await prisma.user.delete({ where: { id: trainer.userId } })
  }

  return NextResponse.json({ message: 'Trainer deleted' })
}
