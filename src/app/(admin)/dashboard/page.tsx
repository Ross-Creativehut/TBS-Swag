import { prisma } from '@/lib/prisma'
import { Calendar, BookOpen, Users, MapPin, TrendingUp, Clock } from 'lucide-react'
import { BOOKING_STATUSES, formatDateShort, formatPrice } from '@/lib/utils'
import Link from 'next/link'

async function getStats() {
  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    totalWorkshops,
    totalTrainers,
    totalRegions,
    recentBookings,
    upcomingBookings,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'PENDING' } }),
    prisma.booking.count({ where: { status: 'CONFIRMED' } }),
    prisma.workshop.count({ where: { active: true } }),
    prisma.trainer.count({ where: { active: true } }),
    prisma.region.count({ where: { active: true } }),
    prisma.booking.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { workshop: true, trainer: { include: { user: true } } },
    }),
    prisma.booking.findMany({
      where: {
        date: { gte: new Date() },
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
      take: 10,
      orderBy: { date: 'asc' },
      include: { workshop: true, trainer: { include: { user: true } } },
    }),
  ])

  const revenue = await prisma.booking.aggregate({
    _sum: { totalPrice: true },
    where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
  })

  return {
    totalBookings,
    pendingBookings,
    confirmedBookings,
    totalWorkshops,
    totalTrainers,
    totalRegions,
    recentBookings,
    upcomingBookings,
    totalRevenue: revenue._sum.totalPrice || 0,
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const statCards = [
    { label: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'bg-blue-500' },
    { label: 'Pending Approval', value: stats.pendingBookings, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Active Workshops', value: stats.totalWorkshops, icon: BookOpen, color: 'bg-green-500' },
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: TrendingUp, color: 'bg-purple-500' },
    { label: 'Trainers', value: stats.totalTrainers, icon: Users, color: 'bg-indigo-500' },
    { label: 'Regions', value: stats.totalRegions, icon: MapPin, color: 'bg-pink-500' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your school booking system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color} text-white`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Bookings */}
        <div className="card">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Upcoming Bookings</h2>
            <Link href="/bookings" className="text-sm text-primary-600 hover:text-primary-700">View all</Link>
          </div>
          <div className="divide-y divide-gray-100">
            {stats.upcomingBookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-gray-500">
                No upcoming bookings
              </div>
            ) : (
              stats.upcomingBookings.map((booking) => {
                const statusConfig = BOOKING_STATUSES[booking.status as keyof typeof BOOKING_STATUSES]
                return (
                  <Link
                    key={booking.id}
                    href={`/bookings/${booking.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{booking.schoolName}</p>
                      <p className="text-xs text-gray-500">{booking.workshop.title}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">{formatDateShort(booking.date)}</p>
                      <span className={`badge ${statusConfig.color}`}>{statusConfig.label}</span>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="card">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
            <Link href="/bookings" className="text-sm text-primary-600 hover:text-primary-700">View all</Link>
          </div>
          <div className="divide-y divide-gray-100">
            {stats.recentBookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-gray-500">
                No bookings yet
              </div>
            ) : (
              stats.recentBookings.map((booking) => {
                const statusConfig = BOOKING_STATUSES[booking.status as keyof typeof BOOKING_STATUSES]
                return (
                  <Link
                    key={booking.id}
                    href={`/bookings/${booking.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{booking.schoolName}</p>
                      <p className="text-xs text-gray-500">
                        {booking.workshop.title}
                        {booking.trainer && ` — ${booking.trainer.user.name}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{booking.referenceNumber}</p>
                      <span className={`badge ${statusConfig.color}`}>{statusConfig.label}</span>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
