import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, BookOpen } from 'lucide-react'
import { WORKSHOP_CATEGORIES, formatDuration, formatPrice } from '@/lib/utils'

export default async function WorkshopsPage() {
  const workshops = await prisma.workshop.findMany({
    include: {
      trainer: { include: { user: { select: { name: true } } } },
      region: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { title: 'asc' },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workshops</h1>
          <p className="text-gray-500 mt-1">Manage your educational workshops and events</p>
        </div>
        <Link href="/workshops/new" className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          New Workshop
        </Link>
      </div>

      {workshops.length === 0 ? (
        <div className="card p-12 text-center">
          <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No workshops yet</h3>
          <p className="text-gray-500 mb-4">Get started by creating your first workshop.</p>
          <Link href="/workshops/new" className="btn-primary">
            <Plus className="h-4 w-4 mr-2" />
            Create Workshop
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Workshop</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Category</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Duration</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Price</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Trainer</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Region</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Bookings</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {workshops.map((workshop) => {
                const catConfig = WORKSHOP_CATEGORIES[workshop.category as keyof typeof WORKSHOP_CATEGORIES]
                return (
                  <tr key={workshop.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <Link href={`/workshops/${workshop.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                        {workshop.title}
                      </Link>
                      {workshop.ageRange && (
                        <p className="text-xs text-gray-500 mt-0.5">{workshop.ageRange}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${catConfig?.color || 'bg-gray-100 text-gray-800'}`}>
                        {catConfig?.label || workshop.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">{formatDuration(workshop.duration)}</td>
                    <td className="px-5 py-4 text-sm text-gray-600">{formatPrice(workshop.price)}</td>
                    <td className="px-5 py-4 text-sm text-gray-600">{workshop.trainer?.user.name || '—'}</td>
                    <td className="px-5 py-4 text-sm text-gray-600">{workshop.region?.name || '—'}</td>
                    <td className="px-5 py-4 text-sm text-gray-600">{workshop._count.bookings}</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${workshop.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {workshop.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
