import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { WorkshopForm } from '@/components/forms/WorkshopForm'

export default async function EditWorkshopPage({ params }: { params: { id: string } }) {
  const [workshop, trainers, regions, forms] = await Promise.all([
    prisma.workshop.findUnique({
      where: { id: params.id },
      include: { trainer: true, region: true, bookingForm: true },
    }),
    prisma.trainer.findMany({
      where: { active: true },
      include: { user: { select: { name: true } } },
    }),
    prisma.region.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
    prisma.bookingForm.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
  ])

  if (!workshop) notFound()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Workshop</h1>
        <p className="text-gray-500 mt-1">Update workshop details</p>
      </div>
      <WorkshopForm
        workshop={workshop}
        trainers={trainers}
        regions={regions}
        forms={forms}
      />
    </div>
  )
}
