import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface MonthlyAttendanceRow {
  month: string
  total: number | bigint
  present: number | bigint | null
  absent: number | bigint | null
  late: number | bigint | null
}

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
    prisma.$queryRaw<MonthlyAttendanceRow[]>`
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

  const courseIds = attendanceByCourse.map((c) => c.courseId)
  const studentIds = attendanceByStudent.map((s) => s.studentId)

  const [courses, students] = await Promise.all([
    courseIds.length
      ? prisma.course.findMany({
          where: { id: { in: courseIds } },
          select: { id: true, name: true, code: true },
        })
      : [],
    studentIds.length
      ? prisma.student.findMany({
          where: { id: { in: studentIds } },
          select: {
            id: true,
            studentId: true,
            user: { select: { firstName: true, lastName: true } },
          },
        })
      : [],
  ])

  const courseMap = new Map(courses.map((c) => [c.id, c]))
  const studentMap = new Map(students.map((s) => [s.id, s]))

  const presentRate = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : '0.0'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Attendance Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Attendance analytics, course totals, and monthly trends
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Records</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalRecords}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Present Rate</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {presentRate}%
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
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Excused</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {excusedCount}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Attendance by Course
            </h2>
          </div>
          {attendanceByCourse.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No attendance records yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th className="text-right">Records</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {attendanceByCourse.map((row) => {
                    const course = courseMap.get(row.courseId)
                    return (
                      <tr
                        key={row.courseId}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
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
                          {row._count.id}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Top Absent/Late Students
            </h2>
          </div>
          {attendanceByStudent.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No absences or lates recorded
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th className="text-right">Absences + Lates</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {attendanceByStudent.map((row) => {
                    const student = studentMap.get(row.studentId)
                    return (
                      <tr
                        key={row.studentId}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <td>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {student?.user
                              ? `${student.user.firstName} ${student.user.lastName}`
                              : 'Unknown Student'}
                          </p>
                          {student?.studentId && (
                            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              {student.studentId}
                            </p>
                          )}
                        </td>
                        <td className="text-sm text-right tabular-nums font-medium text-rose-600 dark:text-rose-400">
                          {row._count.id}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Monthly Attendance Trend
            </h2>
          </div>
          {monthlyTrend.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No monthly attendance data yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-right">Total</th>
                    <th className="text-right">Present</th>
                    <th className="text-right">Absent</th>
                    <th className="text-right">Late</th>
                    <th className="text-right">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {monthlyTrend.map((row) => {
                    const total = Number(row.total ?? 0)
                    const present = Number(row.present ?? 0)
                    const absent = Number(row.absent ?? 0)
                    const late = Number(row.late ?? 0)

                    return (
                      <tr
                        key={row.month}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <td className="font-mono text-sm text-slate-700 dark:text-slate-300">
                          {row.month}
                        </td>
                        <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                          {total}
                        </td>
                        <td className="text-sm text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                          {present}
                        </td>
                        <td className="text-sm text-right tabular-nums text-rose-600 dark:text-rose-400">
                          {absent}
                        </td>
                        <td className="text-sm text-right tabular-nums text-amber-600 dark:text-amber-400">
                          {late}
                        </td>
                        <td className="text-sm text-right tabular-nums font-medium text-slate-900 dark:text-white">
                          {total > 0 ? `${((present / total) * 100).toFixed(1)}%` : '0.0%'}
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
    </div>
  )
}