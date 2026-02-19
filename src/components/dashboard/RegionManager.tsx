'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, MapPin, Pencil, Trash2, X, Check } from 'lucide-react'

interface RegionManagerProps {
  regions: any[]
}

export function RegionManager({ regions }: RegionManagerProps) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', description: '', color: '#3b82f6' })

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/regions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Failed to create region')
      setLoading(false)
      return
    }

    setShowForm(false)
    setForm({ name: '', description: '', color: '#3b82f6' })
    router.refresh()
    setLoading(false)
  }

  async function handleUpdate(id: string) {
    setLoading(true)
    const res = await fetch(`/api/regions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (res.ok) {
      setEditingId(null)
      router.refresh()
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure? This will deactivate the region if it has associated data.')) return

    await fetch(`/api/regions/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  function startEdit(region: any) {
    setEditingId(region.id)
    setForm({ name: region.name, description: region.description || '', color: region.color })
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => { setShowForm(!showForm); setEditingId(null) }} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Add Region
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">New Region</h3>
          {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}
          <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="label">Name *</label>
              <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="input" required />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="label">Description</label>
              <input value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label">Color</label>
              <input type="color" value={form.color} onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))} className="h-[42px] w-16 rounded-lg border border-gray-300 p-1 cursor-pointer" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Creating...' : 'Create'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </form>
        </div>
      )}

      {regions.length === 0 ? (
        <div className="card p-12 text-center">
          <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No regions yet</h3>
          <p className="text-gray-500">Add your first region to organise your coverage areas.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Region</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Description</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Trainers</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Workshops</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Bookings</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {regions.map((region) => (
                <tr key={region.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    {editingId === region.id ? (
                      <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="input" />
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: region.color }} />
                        <span className="text-sm font-medium text-gray-900">{region.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {editingId === region.id ? (
                      <input value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="input" />
                    ) : (
                      region.description || '—'
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{region._count.trainers}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{region._count.workshops}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{region._count.bookings}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${region.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {region.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {editingId === region.id ? (
                      <div className="flex justify-end gap-1">
                        <button onClick={() => handleUpdate(region.id)} className="rounded p-1.5 text-green-600 hover:bg-green-50">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="rounded p-1.5 text-gray-400 hover:bg-gray-100">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-1">
                        <button onClick={() => startEdit(region)} className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(region.id)} className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
