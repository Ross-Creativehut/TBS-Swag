import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const form = await prisma.bookingForm.findUnique({
    where: { id: params.id },
    include: { workshops: { select: { id: true, title: true } } },
  })

  if (!form) {
    return NextResponse.json({ error: 'Form not found' }, { status: 404 })
  }

  return NextResponse.json(form)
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

  const form = await prisma.bookingForm.update({
    where: { id: params.id },
    data: {
      name: body.name ?? undefined,
      description: body.description ?? undefined,
      fields: body.fields ? JSON.stringify(body.fields) : undefined,
      active: body.active ?? undefined,
    },
  })

  return NextResponse.json(form)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Unlink workshops first
  await prisma.workshop.updateMany({
    where: { bookingFormId: params.id },
    data: { bookingFormId: null },
  })

  await prisma.bookingForm.delete({ where: { id: params.id } })

  return NextResponse.json({ message: 'Form deleted' })
}
