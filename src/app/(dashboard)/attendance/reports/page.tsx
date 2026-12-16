import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ClipboardList } from 'lucide-react'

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

  const courseIds = courseStats.map((s) => s.courseId)
  const courses = courseIds.length
    ? await prisma.course.findMany({
        where: { id: { in: courseIds } },
        select: { id: true, name: true, code: true },
      })
    : []
  const courseMap = new Map(courses.map((c) => [c.id, c]))

  const presentRate = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : '0.0'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Attendance Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Attendance breakdown across all recorded sessions
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Records</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalRecords}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {excusedCount} excused
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Present Rate</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {presentRate}%
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Present</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {presentCount}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Absent</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {absentCount}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Late</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {lateCount}
          </p>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Top Courses by Attendance Records
          </h2>
        </div>

        {courseStats.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <ClipboardList className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No attendance data available
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Course attendance totals will appear once sessions are recorded.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Course</th>
                  <th className="text-right">Total Records</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {courseStats.map((stat, index) => {
                  const course = courseMap.get(stat.courseId)
                  return (
                    <tr
                      key={stat.courseId}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium tabular-nums text-slate-700 dark:text-slate-300">
                        {index + 1}
                      </td>
                      <td>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {course?.name || 'Unknown Course'}
                        </p>
                        {course?.code && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {course.code}
                          </p>
                        )}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {stat._count?.id ?? 0}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}