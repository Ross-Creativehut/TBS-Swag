'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Users, X } from 'lucide-react'

interface TrainerListProps {
  trainers: any[]
  regions: any[]
}

export function TrainerList({ trainers, regions }: TrainerListProps) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    bio: '',
    specialties: '',
    regionIds: [] as string[],
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/trainers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        specialties: form.specialties.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Failed to create trainer')
      setLoading(false)
      return
    }

    setShowForm(false)
    setForm({ name: '', email: '', password: '', phone: '', bio: '', specialties: '', regionIds: [] })
    router.refresh()
    setLoading(false)
  }

  function toggleRegion(regionId: string) {
    setForm((prev) => ({
      ...prev,
      regionIds: prev.regionIds.includes(regionId)
        ? prev.regionIds.filter((id) => id !== regionId)
        : [...prev.regionIds, regionId],
    }))
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Add Trainer
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">New Trainer</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Name *</label>
              <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="input" required />
            </div>
            <div>
              <label className="label">Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="input" required />
            </div>
            <div>
              <label className="label">Password *</label>
              <input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} className="input" required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="input" />
            </div>
            <div className="md:col-span-2">
              <label className="label">Bio</label>
              <textarea value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} rows={3} className="input" />
            </div>
            <div>
              <label className="label">Specialties (comma separated)</label>
              <input value={form.specialties} onChange={(e) => setForm((p) => ({ ...p, specialties: e.target.value }))} className="input" placeholder="e.g. STEM, Drama, Wellbeing" />
            </div>
            <div>
              <label className="label">Regions</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {regions.map((region) => (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => toggleRegion(region.id)}
                    className={`badge cursor-pointer transition-colors ${
                      form.regionIds.includes(region.id)
                        ? 'bg-primary-100 text-primary-800 ring-1 ring-primary-500'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {region.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Creating...' : 'Create Trainer'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {trainers.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No trainers yet</h3>
          <p className="text-gray-500">Add your first trainer to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainers.map((trainer) => {
            const specialties = trainer.specialties ? JSON.parse(trainer.specialties) : []
            return (
              <div key={trainer.id} className="card p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-sm font-semibold">
                    {trainer.user.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900">{trainer.user.name}</h3>
                    <p className="text-xs text-gray-500">{trainer.user.email}</p>
                  </div>
                  <span className={`badge ${trainer.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {trainer.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {trainer.bio && (
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">{trainer.bio}</p>
                )}

                {specialties.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {specialties.map((s: string) => (
                      <span key={s} className="badge bg-blue-50 text-blue-700">{s}</span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-1">
                  {trainer.regions.map((tr: any) => (
                    <span key={tr.id} className="badge bg-gray-100 text-gray-700">{tr.region.name}</span>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-4 text-xs text-gray-500 border-t border-gray-100 pt-3">
                  <span>{trainer._count.workshops} workshops</span>
                  <span>{trainer._count.bookings} bookings</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
