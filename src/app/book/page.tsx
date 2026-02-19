import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, Clock, Users, MapPin } from 'lucide-react'
import { WORKSHOP_CATEGORIES, formatDuration, formatPrice } from '@/lib/utils'

export default async function PublicWorkshopsPage() {
  const [workshops, regions] = await Promise.all([
    prisma.workshop.findMany({
      where: { active: true },
      include: {
        region: true,
      },
      orderBy: { title: 'asc' },
    }),
    prisma.region.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
  ])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">School Workshop Bookings</h1>
              <p className="text-sm text-gray-500">Inspiring workshops for schools across the UK</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Available Workshops</h2>
          <p className="text-gray-500 mt-1">Browse our selection of educational workshops and book directly online.</p>
        </div>

        {workshops.length === 0 ? (
          <div className="card p-12 text-center">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No workshops available</h3>
            <p className="text-gray-500">Check back soon for new workshops.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workshops.map((workshop) => {
              const catConfig = WORKSHOP_CATEGORIES[workshop.category as keyof typeof WORKSHOP_CATEGORIES]
              return (
                <Link
                  key={workshop.id}
                  href={`/book/${workshop.slug}`}
                  className="card overflow-hidden hover:shadow-lg transition-shadow group"
                >
                  {/* Color banner */}
                  <div className="h-2 bg-primary-600" />

                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <span className={`badge ${catConfig?.color || 'bg-gray-100 text-gray-800'}`}>
                        {catConfig?.label || workshop.category}
                      </span>
                      {workshop.ageRange && (
                        <span className="badge bg-gray-100 text-gray-700">{workshop.ageRange}</span>
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      {workshop.title}
                    </h3>

                    {workshop.description && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-3">{workshop.description}</p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDuration(workshop.duration)}
                      </span>
                      {workshop.maxParticipants && (
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          Up to {workshop.maxParticipants}
                        </span>
                      )}
                      {workshop.region && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {workshop.region.name}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-lg font-bold text-primary-600">{formatPrice(workshop.price)}</span>
                      <span className="text-sm text-primary-600 font-medium group-hover:underline">Book now</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
