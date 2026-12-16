import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function AcademicReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalStudents,
    studentsByProgramme,
    studentsByYear,
    totalEnrolments,
    enrolmentsByCourse,
    activeTeachersCount,
    teacherWorkload,
  ] = await Promise.all([
    prisma.student.count({ where: { status: 'ACTIVE' } }),
    prisma.student.groupBy({
      by: ['programmeId'],
      where: { status: 'ACTIVE' },
      _count: { id: true },
    }),
    prisma.student.groupBy({
      by: ['currentYear'],
      where: { status: 'ACTIVE' },
      _count: { id: true },
      orderBy: { currentYear: 'asc' },
    }),
    prisma.enrolment.count({ where: { status: 'ACTIVE' } }),
    prisma.enrolment.groupBy({
      by: ['courseId'],
      where: { status: 'ACTIVE' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.teacher.count({ where: { employmentStatus: 'ACTIVE' } }),
    prisma.teacher.findMany({
      where: { employmentStatus: 'ACTIVE' },
      include: {
        user: { select: { firstName: true, lastName: true } },
        _count: { select: { courses: true } },
      },
      orderBy: { courses: { _count: 'desc' } },
      take: 10,
    }),
  ])

  const courseIds = enrolmentsByCourse.map((e) => e.courseId)
  const courses = courseIds.length
    ? await prisma.course.findMany({
        where: { id: { in: courseIds } },
        select: { id: true, name: true, code: true },
      })
    : []
  const courseMap = new Map(courses.map((c) => [c.id, c]))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Academic Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Active student distribution, course enrolments, and teacher workload
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Students</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {totalStudents}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Active Enrolments
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {totalEnrolments}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Active Programmes
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {studentsByProgramme.length}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Teachers</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {activeTeachersCount}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Students by Year Level
            </h2>
          </div>
          {studentsByYear.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No active students yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th className="text-right">Students</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {studentsByYear.map((row) => (
                    <tr
                      key={row.currentYear}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        Year {row.currentYear}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {row._count.id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Top Enrolled Courses
            </h2>
          </div>
          {enrolmentsByCourse.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No active enrolments yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th className="text-right">Enrolments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {enrolmentsByCourse.map((row) => {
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

        <div className="glass-card overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Teacher Workload (Top 10)
            </h2>
          </div>
          {teacherWorkload.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No active teachers yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Teacher</th>
                    <th className="text-right">Active Courses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {teacherWorkload.map((teacher) => (
                    <tr
                      key={teacher.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        {teacher.user
                          ? `${teacher.user.firstName} ${teacher.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {teacher._count?.courses ?? 0}
                      </td>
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