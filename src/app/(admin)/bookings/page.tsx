import { prisma } from '@/lib/prisma'
import { BookingTable } from '@/components/dashboard/BookingTable'

export default async function BookingsPage() {
  const [bookings, workshops, trainers, regions] = await Promise.all([
    prisma.booking.findMany({
      include: {
        workshop: true,
        trainer: { include: { user: { select: { name: true } } } },
        region: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.workshop.findMany({ where: { active: true }, orderBy: { title: 'asc' } }),
    prisma.trainer.findMany({ where: { active: true }, include: { user: { select: { name: true } } } }),
    prisma.region.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
  ])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
        <p className="text-gray-500 mt-1">Manage school workshop bookings</p>
      </div>
      <BookingTable bookings={bookings} workshops={workshops} trainers={trainers} regions={regions} />
    </div>
  )
}
