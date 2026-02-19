import { prisma } from '@/lib/prisma'
import { UserManager } from '@/components/dashboard/UserManager'

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      trainer: { select: { id: true, active: true } },
    },
    orderBy: { name: 'asc' },
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-500 mt-1">Manage system users and their roles</p>
      </div>
      <UserManager users={users} />
    </div>
  )
}
