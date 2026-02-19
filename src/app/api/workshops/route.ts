import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { slugify } from '@/lib/utils'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const active = searchParams.get('active')
  const category = searchParams.get('category')
  const regionId = searchParams.get('regionId')

  const where: any = {}
  if (active !== null) where.active = active === 'true'
  if (category) where.category = category
  if (regionId) where.regionId = regionId

  const workshops = await prisma.workshop.findMany({
    where,
    include: {
      trainer: { include: { user: { select: { name: true } } } },
      region: true,
      bookingForm: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { title: 'asc' },
  })

  return NextResponse.json(workshops)
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !['ADMIN', 'TRAINER'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const slug = slugify(body.title)

  // Check for duplicate slug
  const existing = await prisma.workshop.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json({ error: 'A workshop with this title already exists' }, { status: 400 })
  }

  const workshop = await prisma.workshop.create({
    data: {
      title: body.title,
      slug,
      description: body.description || null,
      category: body.category || 'workshop',
      duration: body.duration || 60,
      maxParticipants: body.maxParticipants || null,
      minParticipants: body.minParticipants || null,
      price: body.price || 0,
      ageRange: body.ageRange || null,
      requirements: body.requirements || null,
      imageUrl: body.imageUrl || null,
      active: body.active ?? true,
      trainerId: body.trainerId || null,
      regionId: body.regionId || null,
      bookingFormId: body.bookingFormId || null,
    },
  })

  return NextResponse.json(workshop, { status: 201 })
}
