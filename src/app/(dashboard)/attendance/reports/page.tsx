import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function AttendanceReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalRecords,
    presentCount,
    absentCount,
    lateCount,
    excusedCount,
    courseStats,
  ] = await Promise.all([
    prisma.attendance.count(),
    prisma.attendance.count({ where: { status: 'PRESENT' } }),
    prisma.attendance.count({ where: { status: 'ABSENT' } }),
    prisma.attendance.count({ where: { status: 'LATE' } }),
    prisma.attendance.count({ where: { status: 'EXCUSED' } }),
    prisma.attendance.groupBy({
      by: ['courseId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
  ])

  const presentRate = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Analyze attendance trends and statistics
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Records</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalRecords}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Present Rate</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{presentRate}%</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Present</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{presentCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Absent</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{absentCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Late</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{lateCount}</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Courses by Attendance Records</h2>
        </div>
        <div className="card-body p-0">
          {courseStats.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No attendance data available</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Course</th>
                    <th>Total Records</th>
                  </tr>
                </thead>
                <tbody>
                  {courseStats.map((stat, index) => (
                    <tr key={stat.courseId}>
                      <td className="font-medium">{index + 1}</td>
                      <td>
                        <p className="font-medium">Course ID: {stat.courseId}</p>
                      </td>
                      <td className="text-sm text-gray-500">{stat._count?.id ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}