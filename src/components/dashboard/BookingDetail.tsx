'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BOOKING_STATUSES, formatDate, formatPrice } from '@/lib/utils'
import { ArrowLeft, Check, X, Clock, Save, Trash2 } from 'lucide-react'

interface BookingDetailProps {
  booking: any
  trainers: any[]
}

export function BookingDetail({ booking, trainers }: BookingDetailProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || '')
  const [assignedTrainer, setAssignedTrainer] = useState(booking.trainerId || '')

  const statusConfig = BOOKING_STATUSES[booking.status as keyof typeof BOOKING_STATUSES]
  const formData = booking.formData ? JSON.parse(booking.formData) : null
  const formFields = booking.workshop.bookingForm?.fields
    ? JSON.parse(booking.workshop.bookingForm.fields)
    : []

  async function updateStatus(status: string, note?: string) {
    setLoading(true)
    await fetch(`/api/bookings/${booking.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, statusNote: note }),
    })
    router.refresh()
    setLoading(false)
  }

  async function saveChanges() {
    setLoading(true)
    await fetch(`/api/bookings/${booking.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminNotes, trainerId: assignedTrainer || null }),
    })
    router.refresh()
    setLoading(false)
  }

  async function deleteBooking() {
    if (!confirm('Are you sure you want to permanently delete this booking?')) return
    setLoading(true)
    await fetch(`/api/bookings/${booking.id}`, { method: 'DELETE' })
    router.push('/bookings')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/bookings" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{booking.referenceNumber}</h1>
              <span className={`badge ${statusConfig.color}`}>{statusConfig.label}</span>
            </div>
            <p className="text-gray-500">{booking.schoolName} — {booking.workshop.title}</p>
          </div>
        </div>

        {/* Status Actions */}
        <div className="flex gap-2">
          {booking.status === 'PENDING' && (
            <>
              <button onClick={() => updateStatus('CONFIRMED', 'Booking confirmed')} disabled={loading} className="btn-primary">
                <Check className="h-4 w-4 mr-2" />
                Confirm
              </button>
              <button onClick={() => updateStatus('CANCELLED', 'Booking declined')} disabled={loading} className="btn-danger">
                <X className="h-4 w-4 mr-2" />
                Decline
              </button>
            </>
          )}
          {booking.status === 'CONFIRMED' && (
            <>
              <button onClick={() => updateStatus('COMPLETED', 'Workshop completed')} disabled={loading} className="btn-primary">
                <Check className="h-4 w-4 mr-2" />
                Mark Complete
              </button>
              <button onClick={() => updateStatus('CANCELLED', 'Booking cancelled')} disabled={loading} className="btn-danger">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* School Details */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">School Details</h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">School Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.schoolName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Contact Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.contactName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Email</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  <a href={`mailto:${booking.contactEmail}`} className="text-primary-600 hover:underline">{booking.contactEmail}</a>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Phone</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.contactPhone || '—'}</dd>
              </div>
              {booking.schoolAddress && (
                <div className="md:col-span-2">
                  <dt className="text-xs font-medium text-gray-500 uppercase">Address</dt>
                  <dd className="mt-1 text-sm text-gray-900">{booking.schoolAddress} {booking.schoolPostcode}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Booking Details */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Details</h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Workshop</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.workshop.title}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Date</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(booking.date)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Time</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.startTime}{booking.endTime ? ` – ${booking.endTime}` : ''}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Participants</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.participants || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Region</dt>
                <dd className="mt-1 text-sm text-gray-900">{booking.region?.name || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 uppercase">Price</dt>
                <dd className="mt-1 text-sm font-semibold text-gray-900">{formatPrice(booking.totalPrice)}</dd>
              </div>
            </dl>
          </div>

          {/* Custom Form Data */}
          {formData && Object.keys(formData).length > 0 && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
              <dl className="space-y-3">
                {formFields.map((field: any) => {
                  const value = formData[field.id]
                  if (!value) return null
                  return (
                    <div key={field.id}>
                      <dt className="text-xs font-medium text-gray-500 uppercase">{field.label}</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {Array.isArray(value) ? value.join(', ') : value}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </div>
          )}

          {booking.schoolNotes && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Notes from School</h2>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{booking.schoolNotes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Assign Trainer */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Assigned Trainer</h3>
            <select value={assignedTrainer} onChange={(e) => setAssignedTrainer(e.target.value)} className="input mb-3">
              <option value="">Unassigned</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>{t.user.name}</option>
              ))}
            </select>

            <h3 className="text-sm font-semibold text-gray-900 mb-3 mt-4">Admin Notes</h3>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={4}
              className="input mb-3"
              placeholder="Internal notes about this booking..."
            />

            <button onClick={saveChanges} disabled={loading} className="btn-primary w-full">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </button>
          </div>

          {/* Status History */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Status History</h3>
            <div className="space-y-3">
              {booking.statusHistory.map((entry: any) => {
                const config = BOOKING_STATUSES[entry.status as keyof typeof BOOKING_STATUSES]
                return (
                  <div key={entry.id} className="flex items-start gap-2">
                    <div className="mt-0.5">
                      <Clock className="h-4 w-4 text-gray-400" />
                    </div>
                    <div>
                      <span className={`badge ${config.color}`}>{config.label}</span>
                      {entry.note && <p className="text-xs text-gray-600 mt-1">{entry.note}</p>}
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(entry.createdAt).toLocaleString('en-GB')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card p-6 border-red-200">
            <h3 className="text-sm font-semibold text-red-600 mb-3">Danger Zone</h3>
            <button onClick={deleteBooking} disabled={loading} className="btn-danger w-full">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
