import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const regions = await prisma.region.findMany({
    include: {
      _count: { select: { trainers: true, workshops: true, bookings: true } },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(regions)
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  const existing = await prisma.region.findUnique({ where: { name: body.name } })
  if (existing) {
    return NextResponse.json({ error: 'A region with this name already exists' }, { status: 400 })
  }

  const region = await prisma.region.create({
    data: {
      name: body.name,
      description: body.description || null,
      color: body.color || '#3b82f6',
      active: body.active ?? true,
    },
  })

  return NextResponse.json(region, { status: 201 })
}
