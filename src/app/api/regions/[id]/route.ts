import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  const region = await prisma.region.update({
    where: { id: params.id },
    data: {
      name: body.name,
      description: body.description ?? undefined,
      color: body.color ?? undefined,
      active: body.active ?? undefined,
    },
  })

  return NextResponse.json(region)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const counts = await prisma.region.findUnique({
    where: { id: params.id },
    include: {
      _count: { select: { workshops: true, bookings: true, trainers: true } },
    },
  })

  if (counts && (counts._count.workshops > 0 || counts._count.bookings > 0)) {
    await prisma.region.update({
      where: { id: params.id },
      data: { active: false },
    })
    return NextResponse.json({ message: 'Region deactivated (has associated data)' })
  }

  // Clean up trainer associations
  await prisma.trainerRegion.deleteMany({ where: { regionId: params.id } })
  await prisma.region.delete({ where: { id: params.id } })

  return NextResponse.json({ message: 'Region deleted' })
}
