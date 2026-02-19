import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { PublicBookingForm } from '@/components/forms/PublicBookingForm'
import { BookOpen, Clock, Users, MapPin, Lightbulb } from 'lucide-react'
import { WORKSHOP_CATEGORIES, formatDuration, formatPrice } from '@/lib/utils'

export default async function PublicBookingPage({ params }: { params: { slug: string } }) {
  const workshop = await prisma.workshop.findUnique({
    where: { slug: params.slug },
    include: {
      region: true,
      bookingForm: true,
    },
  })

  if (!workshop || !workshop.active) notFound()

  const regions = await prisma.region.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
  })

  const catConfig = WORKSHOP_CATEGORIES[workshop.category as keyof typeof WORKSHOP_CATEGORIES]
  const formFields = workshop.bookingForm?.fields ? JSON.parse(workshop.bookingForm.fields) : []

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">School Workshop Bookings</h1>
              <p className="text-sm text-gray-500">Book your workshop</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Workshop Details */}
        <div className="card p-6 mb-6">
          <div className="flex items-start justify-between mb-3">
            <span className={`badge ${catConfig?.color || 'bg-gray-100 text-gray-800'}`}>
              {catConfig?.label || workshop.category}
            </span>
            {workshop.ageRange && (
              <span className="badge bg-gray-100 text-gray-700">{workshop.ageRange}</span>
            )}
          </div>

          <h2 className="text-2xl font-bold text-gray-900">{workshop.title}</h2>

          {workshop.description && (
            <p className="text-gray-600 mt-3">{workshop.description}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gray-400" />
              {formatDuration(workshop.duration)}
            </span>
            {workshop.maxParticipants && (
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-gray-400" />
                Up to {workshop.maxParticipants} participants
              </span>
            )}
            {workshop.region && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-gray-400" />
                {workshop.region.name}
              </span>
            )}
            <span className="flex items-center gap-1.5 font-semibold text-primary-600">
              {formatPrice(workshop.price)}
            </span>
          </div>

          {workshop.requirements && (
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
              <Lightbulb className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Requirements</p>
                <p>{workshop.requirements}</p>
              </div>
            </div>
          )}
        </div>

        {/* Booking Form */}
        <PublicBookingForm
          workshopId={workshop.id}
          workshopPrice={workshop.price}
          workshopDuration={workshop.duration}
          regions={regions}
          customFields={formFields}
          defaultRegionId={workshop.regionId}
        />
      </main>
    </div>
  )
}
