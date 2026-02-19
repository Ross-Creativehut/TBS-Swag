import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, BookOpen, MapPin } from 'lucide-react'
import { BOOKING_STATUSES, formatDateShort, formatPrice } from '@/lib/utils'

export default async function TrainerDetailPage({ params }: { params: { id: string } }) {
  const trainer = await prisma.trainer.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { name: true, email: true } },
      regions: { include: { region: true } },
      workshops: { include: { region: true } },
      bookings: {
        orderBy: { date: 'desc' },
        take: 20,
        include: { workshop: true },
      },
    },
  })

  if (!trainer) notFound()

  const specialties = trainer.specialties ? JSON.parse(trainer.specialties) : []

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/trainers" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{trainer.user.name}</h1>
          <p className="text-gray-500">{trainer.user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info Panel */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Details</h3>
            {trainer.bio && <p className="text-sm text-gray-600 mb-3">{trainer.bio}</p>}
            {trainer.phone && (
              <p className="text-sm text-gray-600 mb-3">
                <span className="font-medium">Phone:</span> {trainer.phone}
              </p>
            )}

            {specialties.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-500 uppercase mb-1">Specialties</p>
                <div className="flex flex-wrap gap-1">
                  {specialties.map((s: string) => (
                    <span key={s} className="badge bg-blue-50 text-blue-700">{s}</span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">Regions</p>
              <div className="flex flex-wrap gap-1">
                {trainer.regions.map((tr) => (
                  <span key={tr.id} className="badge bg-gray-100 text-gray-700">
                    <MapPin className="h-3 w-3 mr-1" />
                    {tr.region.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Assigned Workshops</h3>
            {trainer.workshops.length === 0 ? (
              <p className="text-sm text-gray-500">No workshops assigned</p>
            ) : (
              <div className="space-y-2">
                {trainer.workshops.map((w) => (
                  <Link key={w.id} href={`/workshops/${w.id}`} className="block text-sm text-primary-600 hover:underline">
                    <BookOpen className="h-3.5 w-3.5 inline mr-1" />
                    {w.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bookings */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="border-b border-gray-200 px-5 py-4">
              <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
            </div>
            {trainer.bookings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-gray-500">No bookings yet</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {trainer.bookings.map((booking) => {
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
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
