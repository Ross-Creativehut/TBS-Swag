import { prisma } from '@/lib/prisma'
import { WorkshopForm } from '@/components/forms/WorkshopForm'

export default async function NewWorkshopPage() {
  const [trainers, regions, forms] = await Promise.all([
    prisma.trainer.findMany({
      where: { active: true },
      include: { user: { select: { name: true } } },
    }),
    prisma.region.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
    prisma.bookingForm.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
  ])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Workshop</h1>
        <p className="text-gray-500 mt-1">Create a new educational workshop or event</p>
      </div>
      <WorkshopForm trainers={trainers} regions={regions} forms={forms} />
    </div>
  )
}
