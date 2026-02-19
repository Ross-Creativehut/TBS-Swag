'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, Save, Trash2, GripVertical, ChevronUp, ChevronDown } from 'lucide-react'
import type { FormField } from '@/types'

const FIELD_TYPES = [
  { value: 'text', label: 'Text Input' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Dropdown' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'date', label: 'Date' },
  { value: 'email', label: 'Email' },
  { value: 'tel', label: 'Phone' },
]

interface FormBuilderProps {
  form?: {
    id: string
    name: string
    description: string | null
    fields: FormField[]
    active: boolean
  }
}

export function FormBuilder({ form }: FormBuilderProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState(form?.name || '')
  const [description, setDescription] = useState(form?.description || '')
  const [active, setActive] = useState(form?.active ?? true)
  const [fields, setFields] = useState<FormField[]>(form?.fields || [])

  function addField() {
    const id = `field_${Date.now()}`
    setFields([...fields, {
      id,
      type: 'text',
      label: '',
      required: false,
    }])
  }

  function updateField(index: number, updates: Partial<FormField>) {
    setFields(fields.map((f, i) => i === index ? { ...f, ...updates } : f))
  }

  function removeField(index: number) {
    setFields(fields.filter((_, i) => i !== index))
  }

  function moveField(index: number, direction: 'up' | 'down') {
    const newFields = [...fields]
    const swapIndex = direction === 'up' ? index - 1 : index + 1
    if (swapIndex < 0 || swapIndex >= fields.length) return
    ;[newFields[index], newFields[swapIndex]] = [newFields[swapIndex], newFields[index]]
    setFields(newFields)
  }

  function updateOptions(index: number, optionsText: string) {
    const options = optionsText.split('\n').filter(Boolean)
    updateField(index, { options })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validate
    if (!name.trim()) {
      setError('Form name is required')
      setLoading(false)
      return
    }

    for (const field of fields) {
      if (!field.label.trim()) {
        setError('All fields must have a label')
        setLoading(false)
        return
      }
      if (['select', 'checkbox'].includes(field.type) && (!field.options || field.options.length === 0)) {
        setError(`Field "${field.label}" needs at least one option`)
        setLoading(false)
        return
      }
    }

    const url = form ? `/api/forms/${form.id}` : '/api/forms'
    const method = form ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, fields, active }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Failed to save form')
      setLoading(false)
      return
    }

    router.push('/forms')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Settings */}
        <div className="lg:col-span-1">
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Form Settings</h2>

            <div>
              <label className="label">Form Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. STEM Workshop Form" required />
            </div>

            <div>
              <label className="label">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="input" placeholder="Brief description of what this form is for..." />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="active"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary-600"
              />
              <label htmlFor="active" className="text-sm text-gray-700">Active</label>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Form Fields</h2>
              <button type="button" onClick={addField} className="btn-secondary text-sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Field
              </button>
            </div>

            {fields.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-gray-200 p-8 text-center">
                <p className="text-sm text-gray-500 mb-3">No fields added yet. These fields will appear on the booking form alongside the standard booking fields.</p>
                <button type="button" onClick={addField} className="btn-primary text-sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add First Field
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="rounded-lg border border-gray-200 p-4">
                    <div className="flex items-start gap-2">
                      <div className="flex flex-col gap-1 pt-1">
                        <button type="button" onClick={() => moveField(index, 'up')} disabled={index === 0} className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30">
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => moveField(index, 'down')} disabled={index === fields.length - 1} className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30">
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs font-medium text-gray-500">Label *</label>
                          <input
                            value={field.label}
                            onChange={(e) => updateField(index, { label: e.target.value })}
                            className="input mt-1"
                            placeholder="Field label"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-gray-500">Type</label>
                          <select
                            value={field.type}
                            onChange={(e) => updateField(index, { type: e.target.value as FormField['type'] })}
                            className="input mt-1"
                          >
                            {FIELD_TYPES.map((t) => (
                              <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-gray-500">Placeholder</label>
                          <input
                            value={field.placeholder || ''}
                            onChange={(e) => updateField(index, { placeholder: e.target.value })}
                            className="input mt-1"
                            placeholder="Optional hint text"
                          />
                        </div>

                        {['select', 'checkbox'].includes(field.type) && (
                          <div className="md:col-span-3">
                            <label className="text-xs font-medium text-gray-500">Options (one per line) *</label>
                            <textarea
                              value={(field.options || []).join('\n')}
                              onChange={(e) => updateOptions(index, e.target.value)}
                              rows={3}
                              className="input mt-1"
                              placeholder="Option 1&#10;Option 2&#10;Option 3"
                            />
                          </div>
                        )}

                        {field.type === 'number' && (
                          <div className="md:col-span-3 flex gap-3">
                            <div>
                              <label className="text-xs font-medium text-gray-500">Min</label>
                              <input type="number" value={field.min || ''} onChange={(e) => updateField(index, { min: e.target.value ? Number(e.target.value) : undefined })} className="input mt-1" />
                            </div>
                            <div>
                              <label className="text-xs font-medium text-gray-500">Max</label>
                              <input type="number" value={field.max || ''} onChange={(e) => updateField(index, { max: e.target.value ? Number(e.target.value) : undefined })} className="input mt-1" />
                            </div>
                          </div>
                        )}

                        <div className="md:col-span-3">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={field.required || false}
                              onChange={(e) => updateField(index, { required: e.target.checked })}
                              className="h-4 w-4 rounded border-gray-300 text-primary-600"
                            />
                            <span className="text-sm text-gray-700">Required field</span>
                          </label>
                        </div>
                      </div>

                      <button type="button" onClick={() => removeField(index)} className="p-1.5 text-gray-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <Link href="/forms" className="btn-secondary">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Link>
        <button type="submit" disabled={loading} className="btn-primary">
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Saving...' : form ? 'Update Form' : 'Create Form'}
        </button>
      </div>
    </form>
  )
}
