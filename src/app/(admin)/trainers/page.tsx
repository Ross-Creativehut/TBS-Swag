import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Users } from 'lucide-react'
import { TrainerList } from '@/components/dashboard/TrainerList'

export default async function TrainersPage() {
  const [trainers, regions] = await Promise.all([
    prisma.trainer.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        regions: { include: { region: true } },
        _count: { select: { bookings: true, workshops: true } },
      },
      orderBy: { user: { name: 'asc' } },
    }),
    prisma.region.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
  ])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trainers</h1>
          <p className="text-gray-500 mt-1">Manage your team of workshop trainers</p>
        </div>
      </div>
      <TrainerList trainers={trainers} regions={regions} />
    </div>
  )
}
