import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { BookingDetail } from '@/components/dashboard/BookingDetail'

export default async function BookingDetailPage({ params }: { params: { id: string } }) {
  const [booking, trainers] = await Promise.all([
    prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        workshop: { include: { bookingForm: true } },
        trainer: { include: { user: { select: { name: true, email: true } } } },
        region: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    }),
    prisma.trainer.findMany({
      where: { active: true },
      include: { user: { select: { name: true } } },
    }),
  ])

  if (!booking) notFound()

  return (
    <div>
      <BookingDetail booking={booking} trainers={trainers} />
    </div>
  )
}
