import { prisma } from '@/lib/prisma'
import { RegionManager } from '@/components/dashboard/RegionManager'

export default async function RegionsPage() {
  const regions = await prisma.region.findMany({
    include: {
      _count: { select: { trainers: true, workshops: true, bookings: true } },
    },
    orderBy: { name: 'asc' },
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Regions</h1>
        <p className="text-gray-500 mt-1">Manage the geographical regions you cover</p>
      </div>
      <RegionManager regions={regions} />
    </div>
  )
}
