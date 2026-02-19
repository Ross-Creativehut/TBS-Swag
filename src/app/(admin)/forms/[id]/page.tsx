import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { FormBuilder } from '@/components/forms/FormBuilder'

export default async function EditFormPage({ params }: { params: { id: string } }) {
  const form = await prisma.bookingForm.findUnique({
    where: { id: params.id },
  })

  if (!form) notFound()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Booking Form</h1>
        <p className="text-gray-500 mt-1">Modify form fields and settings</p>
      </div>
      <FormBuilder
        form={{
          ...form,
          fields: JSON.parse(form.fields),
        }}
      />
    </div>
  )
}
