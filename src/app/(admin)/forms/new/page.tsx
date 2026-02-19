import { FormBuilder } from '@/components/forms/FormBuilder'

export default function NewFormPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Booking Form</h1>
        <p className="text-gray-500 mt-1">Design a custom form to collect information from schools</p>
      </div>
      <FormBuilder />
    </div>
  )
}
