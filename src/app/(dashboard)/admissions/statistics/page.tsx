import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function AdmissionsStatisticsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [totalApplications, pendingApplications, approvedApplications, rejectedApplications, enrolledApplications] = await Promise.all([
    prisma.application.count(),
    prisma.application.count({ where: { status: 'PENDING' } }),
    prisma.application.count({ where: { status: 'APPROVED' } }),
    prisma.application.count({ where: { status: 'REJECTED' } }),
    prisma.application.count({ where: { status: 'ENROLLED' } }),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admission Statistics</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Overview of admission metrics and trends
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Applications</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalApplications}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
          <p className="text-3xl font-bold text-yellow-600">{pendingApplications}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
          <p className="text-3xl font-bold text-green-600">{approvedApplications}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Rejected</p>
          <p className="text-3xl font-bold text-red-600">{rejectedApplications}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Enrolled</p>
          <p className="text-3xl font-bold text-blue-600">{enrolledApplications}</p>
        </div>
      </div>
    </div>
  )
}