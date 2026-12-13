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
    attendanceByCourse,
    attendanceByStudent,
    monthlyTrend,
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
    prisma.attendance.groupBy({
      by: ['studentId'],
      where: { status: { in: ['ABSENT', 'LATE'] } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.$queryRaw`
      SELECT strftime('%Y-%m', "markedAt") as month,
             COUNT(*) as total,
             SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as present,
             SUM(CASE WHEN status = 'ABSENT' THEN 1 ELSE 0 END) as absent,
             SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END) as late
      FROM "Attendance"
      GROUP BY strftime('%Y-%m', "markedAt")
      ORDER BY month DESC
      LIMIT 12
    `,
  ])

  const presentRate = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : '0.0'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Attendance analytics and trends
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
          <p className="text-sm text-gray-500 dark:text-gray-400">Absent</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{absentCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Late</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{lateCount}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Excused</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{excusedCount}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Attendance by Course</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Course ID</th>
                    <th>Records</th>
                  </tr>
                </thead>
                <tbody>
                  {(attendanceByCourse as any[]).map((row) => (
                    <tr key={row.courseId}>
                      <td className="font-mono text-sm">{row.courseId}</td>
                      <td className="text-sm text-gray-500">{row._count.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Absent/Late Students</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Absences + Lates</th>
                  </tr>
                </thead>
                <tbody>
                  {(attendanceByStudent as any[]).map((row) => (
                    <tr key={row.studentId}>
                      <td className="font-mono text-sm">{row.studentId}</td>
                      <td className="text-sm text-gray-500">{row._count.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Attendance Trend</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Total</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Late</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {(monthlyTrend as any[]).map((row) => (
                    <tr key={row.month}>
                      <td className="font-mono text-sm">{row.month}</td>
                      <td className="text-sm text-gray-500">{row.total}</td>
                      <td className="text-sm text-green-600 dark:text-green-400">{row.present}</td>
                      <td className="text-sm text-red-600 dark:text-red-400">{row.absent}</td>
                      <td className="text-sm text-yellow-600 dark:text-yellow-400">{row.late}</td>
                      <td className="text-sm font-medium">
                        {row.total > 0
                          ? `${((Number(row.present) / Number(row.total)) * 100).toFixed(1)}%`
                          : '0.0%'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}