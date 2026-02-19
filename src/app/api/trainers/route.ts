import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  const trainers = await prisma.trainer.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      regions: { include: { region: true } },
      _count: { select: { bookings: true, workshops: true } },
    },
    orderBy: { user: { name: 'asc' } },
  })

  return NextResponse.json(trainers)
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  // Check if email already exists
  const existingUser = await prisma.user.findUnique({ where: { email: body.email } })
  if (existingUser) {
    return NextResponse.json({ error: 'A user with this email already exists' }, { status: 400 })
  }

  // Create user and trainer in a transaction
  const result = await prisma.$transaction(async (tx) => {
    const passwordHash = await bcrypt.hash(body.password || 'changeme123', 12)

    const user = await tx.user.create({
      data: {
        name: body.name,
        email: body.email,
        passwordHash,
        role: 'TRAINER',
      },
    })

    const trainer = await tx.trainer.create({
      data: {
        userId: user.id,
        bio: body.bio || null,
        phone: body.phone || null,
        specialties: body.specialties ? JSON.stringify(body.specialties) : null,
      },
    })

    // Assign regions
    if (body.regionIds?.length) {
      await tx.trainerRegion.createMany({
        data: body.regionIds.map((regionId: string) => ({
          trainerId: trainer.id,
          regionId,
        })),
      })
    }

    return { user, trainer }
  })

  return NextResponse.json(result, { status: 201 })
}
