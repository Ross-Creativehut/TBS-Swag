'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Save, Calendar, ExternalLink, Unlink } from 'lucide-react'

interface SettingsFormProps {
  settings: Record<string, string>
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [calendarStatus, setCalendarStatus] = useState<{ connected: boolean; calendarId?: string } | null>(null)

  const [form, setForm] = useState({
    site_name: settings.site_name || '',
    site_tagline: settings.site_tagline || '',
    contact_email: settings.contact_email || '',
    contact_phone: settings.contact_phone || '',
    booking_confirmation_text: settings.booking_confirmation_text || '',
    terms_and_conditions: settings.terms_and_conditions || '',
  })

  useEffect(() => {
    fetch('/api/calendar?action=status')
      .then((res) => res.json())
      .then(setCalendarStatus)
      .catch(() => {})
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    // Save each setting
    for (const [key, value] of Object.entries(form)) {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      })
    }

    setLoading(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function connectCalendar() {
    const res = await fetch('/api/calendar')
    const data = await res.json()
    if (data.authUrl) {
      window.location.href = data.authUrl
    } else if (data.error) {
      alert(data.error)
    }
  }

  async function disconnectCalendar() {
    if (!confirm('Disconnect Google Calendar? Existing events will not be deleted.')) return
    await fetch('/api/calendar', { method: 'DELETE' })
    setCalendarStatus({ connected: false })
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* General Settings */}
      <form onSubmit={handleSave}>
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">General Settings</h2>

          <div>
            <label className="label">Site Name</label>
            <input value={form.site_name} onChange={(e) => setForm((p) => ({ ...p, site_name: e.target.value }))} className="input" />
          </div>

          <div>
            <label className="label">Tagline</label>
            <input value={form.site_tagline} onChange={(e) => setForm((p) => ({ ...p, site_tagline: e.target.value }))} className="input" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Contact Email</label>
              <input type="email" value={form.contact_email} onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input value={form.contact_phone} onChange={(e) => setForm((p) => ({ ...p, contact_phone: e.target.value }))} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Booking Confirmation Text</label>
            <textarea value={form.booking_confirmation_text} onChange={(e) => setForm((p) => ({ ...p, booking_confirmation_text: e.target.value }))} rows={3} className="input" />
          </div>

          <div>
            <label className="label">Terms & Conditions</label>
            <textarea value={form.terms_and_conditions} onChange={(e) => setForm((p) => ({ ...p, terms_and_conditions: e.target.value }))} rows={4} className="input" />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
            {saved && <span className="text-sm text-green-600">Settings saved successfully</span>}
          </div>
        </div>
      </form>

      {/* Google Calendar Integration */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Google Calendar Integration</h2>
        <p className="text-sm text-gray-600 mb-4">
          Connect your Google Calendar to automatically create events when bookings are confirmed.
          Each trainer can also connect their own calendar.
        </p>

        {calendarStatus?.connected ? (
          <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-900">Google Calendar Connected</p>
                {calendarStatus.calendarId && (
                  <p className="text-xs text-green-700">{calendarStatus.calendarId}</p>
                )}
              </div>
            </div>
            <button onClick={disconnectCalendar} className="btn-secondary text-sm">
              <Unlink className="h-4 w-4 mr-1" />
              Disconnect
            </button>
          </div>
        ) : (
          <button onClick={connectCalendar} className="btn-secondary">
            <Calendar className="h-4 w-4 mr-2" />
            Connect Google Calendar
            <ExternalLink className="h-3 w-3 ml-2" />
          </button>
        )}
      </div>
    </div>
  )
}
