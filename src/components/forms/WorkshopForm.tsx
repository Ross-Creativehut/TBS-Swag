'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AGE_RANGES } from '@/lib/utils'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

interface WorkshopFormProps {
  workshop?: any
  trainers: any[]
  regions: any[]
  forms: any[]
}

export function WorkshopForm({ workshop, trainers, regions, forms }: WorkshopFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: workshop?.title || '',
    description: workshop?.description || '',
    category: workshop?.category || 'workshop',
    duration: workshop?.duration || 60,
    maxParticipants: workshop?.maxParticipants || '',
    minParticipants: workshop?.minParticipants || '',
    price: workshop?.price || 0,
    ageRange: workshop?.ageRange || '',
    requirements: workshop?.requirements || '',
    active: workshop?.active ?? true,
    trainerId: workshop?.trainerId || '',
    regionId: workshop?.regionId || '',
    bookingFormId: workshop?.bookingFormId || '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value ? Number(value) : '') : value,
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const url = workshop ? `/api/workshops/${workshop.id}` : '/api/workshops'
    const method = workshop ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        maxParticipants: formData.maxParticipants || null,
        minParticipants: formData.minParticipants || null,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Something went wrong')
      setLoading(false)
      return
    }

    router.push('/workshops')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="card p-6 max-w-3xl">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="title" className="label">Title *</label>
            <input id="title" name="title" value={formData.title} onChange={handleChange} className="input" required />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="label">Description</label>
            <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={4} className="input" />
          </div>

          <div>
            <label htmlFor="category" className="label">Category *</label>
            <select id="category" name="category" value={formData.category} onChange={handleChange} className="input">
              <option value="workshop">Workshop</option>
              <option value="assembly">Assembly</option>
              <option value="event">Event</option>
              <option value="training">Staff Training</option>
            </select>
          </div>

          <div>
            <label htmlFor="ageRange" className="label">Age Range / Key Stage</label>
            <select id="ageRange" name="ageRange" value={formData.ageRange} onChange={handleChange} className="input">
              <option value="">Any</option>
              {AGE_RANGES.map((range) => (
                <option key={range} value={range}>{range}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="duration" className="label">Duration (minutes) *</label>
            <input id="duration" name="duration" type="number" min={15} step={15} value={formData.duration} onChange={handleChange} className="input" required />
          </div>

          <div>
            <label htmlFor="price" className="label">Price (GBP) *</label>
            <input id="price" name="price" type="number" min={0} step={0.01} value={formData.price} onChange={handleChange} className="input" required />
          </div>

          <div>
            <label htmlFor="minParticipants" className="label">Min Participants</label>
            <input id="minParticipants" name="minParticipants" type="number" min={1} value={formData.minParticipants} onChange={handleChange} className="input" />
          </div>

          <div>
            <label htmlFor="maxParticipants" className="label">Max Participants</label>
            <input id="maxParticipants" name="maxParticipants" type="number" min={1} value={formData.maxParticipants} onChange={handleChange} className="input" />
          </div>

          <div>
            <label htmlFor="trainerId" className="label">Default Trainer</label>
            <select id="trainerId" name="trainerId" value={formData.trainerId} onChange={handleChange} className="input">
              <option value="">None assigned</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>{t.user.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="regionId" className="label">Region</label>
            <select id="regionId" name="regionId" value={formData.regionId} onChange={handleChange} className="input">
              <option value="">All regions</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bookingFormId" className="label">Booking Form</label>
            <select id="bookingFormId" name="bookingFormId" value={formData.bookingFormId} onChange={handleChange} className="input">
              <option value="">Default form</option>
              {forms.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              id="active"
              type="checkbox"
              checked={formData.active}
              onChange={(e) => setFormData((prev) => ({ ...prev, active: e.target.checked }))}
              className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="active" className="text-sm font-medium text-gray-700">Active (visible for bookings)</label>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="requirements" className="label">Equipment / Room Requirements</label>
            <textarea id="requirements" name="requirements" value={formData.requirements} onChange={handleChange} rows={3} className="input" placeholder="e.g. Hall with projector, tables for group work..." />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 border-t border-gray-200 pt-6">
          <Link href="/workshops" className="btn-secondary">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Link>
          <button type="submit" disabled={loading} className="btn-primary">
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Saving...' : workshop ? 'Update Workshop' : 'Create Workshop'}
          </button>
        </div>
      </div>
    </form>
  )
}
