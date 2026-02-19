'use client'

import { useState } from 'react'
import { Calendar, Send, CheckCircle } from 'lucide-react'
import type { FormField } from '@/types'

interface PublicBookingFormProps {
  workshopId: string
  workshopPrice: number
  workshopDuration: number
  regions: any[]
  customFields: FormField[]
  defaultRegionId: string | null
}

export function PublicBookingForm({
  workshopId,
  workshopPrice,
  workshopDuration,
  regions,
  customFields,
  defaultRegionId,
}: PublicBookingFormProps) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState<{ referenceNumber: string } | null>(null)

  const [form, setForm] = useState({
    schoolName: '',
    schoolAddress: '',
    schoolPostcode: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    date: '',
    startTime: '09:00',
    participants: '',
    regionId: defaultRegionId || '',
    schoolNotes: '',
    formData: {} as Record<string, any>,
  })

  function updateForm(field: string, value: any) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function updateFormData(fieldId: string, value: any) {
    setForm((prev) => ({
      ...prev,
      formData: { ...prev.formData, [fieldId]: value },
    }))
  }

  function toggleCheckbox(fieldId: string, option: string) {
    const current = form.formData[fieldId] || []
    const updated = current.includes(option)
      ? current.filter((o: string) => o !== option)
      : [...current, option]
    updateFormData(fieldId, updated)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workshopId,
        schoolName: form.schoolName,
        schoolAddress: form.schoolAddress || undefined,
        schoolPostcode: form.schoolPostcode || undefined,
        contactName: form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone || undefined,
        date: form.date,
        startTime: form.startTime,
        participants: form.participants ? Number(form.participants) : undefined,
        regionId: form.regionId || undefined,
        schoolNotes: form.schoolNotes || undefined,
        formData: Object.keys(form.formData).length > 0 ? form.formData : undefined,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Failed to submit booking. Please try again.')
      setLoading(false)
      return
    }

    const data = await res.json()
    setSuccess(data)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="card p-8 text-center">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Request Submitted</h2>
        <p className="text-gray-600 mb-4">
          Thank you for your booking request. We will confirm your booking within 2 working days.
        </p>
        <div className="inline-block rounded-lg bg-gray-50 border border-gray-200 px-6 py-3 mb-4">
          <p className="text-sm text-gray-500">Your reference number</p>
          <p className="text-2xl font-bold text-primary-600">{success.referenceNumber}</p>
        </div>
        <p className="text-sm text-gray-500">
          Please save this reference number. A confirmation email will be sent to {form.contactEmail}.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep(s)}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                s === step
                  ? 'bg-primary-600 text-white'
                  : s < step
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {s}
            </button>
            <span className={`text-sm ${s === step ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
              {s === 1 ? 'School Details' : s === 2 ? 'Booking Details' : 'Additional Info'}
            </span>
            {s < 3 && <div className="w-8 h-px bg-gray-200" />}
          </div>
        ))}
      </div>

      {/* Step 1: School Details */}
      {step === 1 && (
        <div className="card p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">School Information</h3>

          <div>
            <label className="label">School Name *</label>
            <input value={form.schoolName} onChange={(e) => updateForm('schoolName', e.target.value)} className="input" placeholder="e.g. Oakwood Primary School" required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">School Address</label>
              <input value={form.schoolAddress} onChange={(e) => updateForm('schoolAddress', e.target.value)} className="input" placeholder="Street address" />
            </div>
            <div>
              <label className="label">Postcode</label>
              <input value={form.schoolPostcode} onChange={(e) => updateForm('schoolPostcode', e.target.value)} className="input" placeholder="e.g. M1 2AB" />
            </div>
          </div>

          <div>
            <label className="label">Contact Name *</label>
            <input value={form.contactName} onChange={(e) => updateForm('contactName', e.target.value)} className="input" placeholder="Your full name" required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Contact Email *</label>
              <input type="email" value={form.contactEmail} onChange={(e) => updateForm('contactEmail', e.target.value)} className="input" placeholder="you@school.edu" required />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input type="tel" value={form.contactPhone} onChange={(e) => updateForm('contactPhone', e.target.value)} className="input" placeholder="07..." />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="button" onClick={() => setStep(2)} className="btn-primary">Next Step</button>
          </div>
        </div>
      )}

      {/* Step 2: Booking Details */}
      {step === 2 && (
        <div className="card p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Booking Details</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Preferred Date *</label>
              <input type="date" value={form.date} onChange={(e) => updateForm('date', e.target.value)} className="input" min={new Date().toISOString().split('T')[0]} required />
            </div>
            <div>
              <label className="label">Preferred Start Time *</label>
              <input type="time" value={form.startTime} onChange={(e) => updateForm('startTime', e.target.value)} className="input" required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Number of Participants</label>
              <input type="number" min={1} value={form.participants} onChange={(e) => updateForm('participants', e.target.value)} className="input" placeholder="How many children?" />
            </div>
            <div>
              <label className="label">Region</label>
              <select value={form.regionId} onChange={(e) => updateForm('regionId', e.target.value)} className="input">
                <option value="">Select region</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Notes for the Team</label>
            <textarea value={form.schoolNotes} onChange={(e) => updateForm('schoolNotes', e.target.value)} rows={3} className="input" placeholder="Anything else we should know? Parking info, access arrangements, etc." />
          </div>

          <div className="flex justify-between pt-2">
            <button type="button" onClick={() => setStep(1)} className="btn-secondary">Previous</button>
            <button type="button" onClick={() => setStep(3)} className="btn-primary">
              {customFields.length > 0 ? 'Next Step' : 'Review & Submit'}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Custom Fields + Submit */}
      {step === 3 && (
        <div className="card p-6 space-y-4">
          {customFields.length > 0 && (
            <>
              <h3 className="text-lg font-semibold text-gray-900">Additional Information</h3>

              {customFields.map((field) => (
                <div key={field.id}>
                  <label className="label">
                    {field.label} {field.required && '*'}
                  </label>

                  {field.type === 'text' && (
                    <input
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      className="input"
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                  )}

                  {field.type === 'email' && (
                    <input
                      type="email"
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      className="input"
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                  )}

                  {field.type === 'tel' && (
                    <input
                      type="tel"
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      className="input"
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                  )}

                  {field.type === 'number' && (
                    <input
                      type="number"
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      className="input"
                      min={field.min}
                      max={field.max}
                      required={field.required}
                    />
                  )}

                  {field.type === 'textarea' && (
                    <textarea
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      rows={3}
                      className="input"
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                  )}

                  {field.type === 'date' && (
                    <input
                      type="date"
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      className="input"
                      required={field.required}
                    />
                  )}

                  {field.type === 'select' && (
                    <select
                      value={form.formData[field.id] || ''}
                      onChange={(e) => updateFormData(field.id, e.target.value)}
                      className="input"
                      required={field.required}
                    >
                      <option value="">Select...</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  )}

                  {field.type === 'checkbox' && (
                    <div className="flex flex-wrap gap-3 mt-1">
                      {field.options?.map((opt) => (
                        <label key={opt} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={(form.formData[field.id] || []).includes(opt)}
                            onChange={() => toggleCheckbox(field.id, opt)}
                            className="h-4 w-4 rounded border-gray-300 text-primary-600"
                          />
                          <span className="text-sm text-gray-700">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="border-t border-gray-200 pt-4" />
            </>
          )}

          {/* Summary */}
          <div className="rounded-lg bg-gray-50 p-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Booking Summary</h4>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-gray-500">School:</dt>
              <dd className="text-gray-900">{form.schoolName || '—'}</dd>
              <dt className="text-gray-500">Contact:</dt>
              <dd className="text-gray-900">{form.contactName || '—'}</dd>
              <dt className="text-gray-500">Date:</dt>
              <dd className="text-gray-900">{form.date || '—'}</dd>
              <dt className="text-gray-500">Time:</dt>
              <dd className="text-gray-900">{form.startTime}</dd>
              {form.participants && (
                <>
                  <dt className="text-gray-500">Participants:</dt>
                  <dd className="text-gray-900">{form.participants}</dd>
                </>
              )}
            </dl>
          </div>

          <div className="flex justify-between pt-2">
            <button type="button" onClick={() => setStep(2)} className="btn-secondary">Previous</button>
            <button type="submit" disabled={loading} className="btn-primary">
              <Send className="h-4 w-4 mr-2" />
              {loading ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
