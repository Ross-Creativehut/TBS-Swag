'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BOOKING_STATUSES, formatDateShort, formatPrice } from '@/lib/utils'
import { Search, Filter, Calendar } from 'lucide-react'

interface BookingTableProps {
  bookings: any[]
  workshops: any[]
  trainers: any[]
  regions: any[]
}

export function BookingTable({ bookings, workshops, trainers, regions }: BookingTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [workshopFilter, setWorkshopFilter] = useState('')

  const filtered = bookings.filter((b) => {
    if (statusFilter && b.status !== statusFilter) return false
    if (workshopFilter && b.workshopId !== workshopFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        b.schoolName.toLowerCase().includes(q) ||
        b.contactName.toLowerCase().includes(q) ||
        b.referenceNumber.toLowerCase().includes(q) ||
        b.contactEmail.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <div>
      {/* Filters */}
      <div className="card p-4 mb-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search school, contact, reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input w-auto">
            <option value="">All statuses</option>
            {Object.entries(BOOKING_STATUSES).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
          <select value={workshopFilter} onChange={(e) => setWorkshopFilter(e.target.value)} className="input w-auto">
            <option value="">All workshops</option>
            {workshops.map((w) => (
              <option key={w.id} value={w.id}>{w.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-500">
            {bookings.length === 0
              ? 'Bookings will appear here when schools make requests.'
              : 'Try adjusting your filters.'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Reference</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">School</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Workshop</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Trainer</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Region</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Price</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((booking) => {
                  const statusConfig = BOOKING_STATUSES[booking.status as keyof typeof BOOKING_STATUSES]
                  return (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <Link href={`/bookings/${booking.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                          {booking.referenceNumber}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-900">{booking.schoolName}</p>
                        <p className="text-xs text-gray-500">{booking.contactName}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{booking.workshop.title}</td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-900">{formatDateShort(booking.date)}</p>
                        <p className="text-xs text-gray-500">{booking.startTime}{booking.endTime ? ` – ${booking.endTime}` : ''}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{booking.trainer?.user.name || '—'}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{booking.region?.name || '—'}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{formatPrice(booking.totalPrice)}</td>
                      <td className="px-5 py-4">
                        <span className={`badge ${statusConfig.color}`}>{statusConfig.label}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-gray-200 bg-gray-50 px-5 py-3 text-sm text-gray-500">
            Showing {filtered.length} of {bookings.length} bookings
          </div>
        </div>
      )}
    </div>
  )
}
