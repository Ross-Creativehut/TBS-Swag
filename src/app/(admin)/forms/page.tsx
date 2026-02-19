import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, ClipboardList } from 'lucide-react'

export default async function FormsPage() {
  const forms = await prisma.bookingForm.findMany({
    include: {
      _count: { select: { workshops: true } },
    },
    orderBy: { name: 'asc' },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Forms</h1>
          <p className="text-gray-500 mt-1">Create custom forms for different workshop types</p>
        </div>
        <Link href="/forms/new" className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          New Form
        </Link>
      </div>

      {forms.length === 0 ? (
        <div className="card p-12 text-center">
          <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No forms yet</h3>
          <p className="text-gray-500 mb-4">Create custom booking forms to collect specific information from schools.</p>
          <Link href="/forms/new" className="btn-primary">
            <Plus className="h-4 w-4 mr-2" />
            Create Form
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {forms.map((form) => {
            const fields = JSON.parse(form.fields)
            return (
              <Link key={form.id} href={`/forms/${form.id}`} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{form.name}</h3>
                    {form.description && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{form.description}</p>
                    )}
                  </div>
                  <span className={`badge ${form.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {form.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 border-t border-gray-100 pt-3">
                  <span>{fields.length} fields</span>
                  <span>{form._count.workshops} workshops</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
