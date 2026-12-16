import Link from 'next/link'
import { Calendar } from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default async function TeacherAssignmentsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const assignments = await prisma.timetable.findMany({
    include: {
      teacher: {
        include: {
          user: { select: { firstName: true, lastName: true } },
        },
      },
      course: { select: { name: true, code: true } },
      classroom: { select: { roomNumber: true, building: true } },
      academicYear: { select: { name: true } },
      semester: { select: { name: true } },
    },
    where: { isActive: true },
    orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Teaching Assignments
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            View active weekly teaching schedules
          </p>
        </div>
        <Link
          href="/timetables"
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 transition-colors self-start sm:self-auto"
        >
          Manage Timetables
        </Link>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
        <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Active Assignments
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {assignments.length}
          </span>
        </div>

        {assignments.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Calendar className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No active teaching assignments
            </p>
            <Link
              href="/timetables"
              className="mt-3 inline-block text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Set up a timetable →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 pl-6 pr-3">Teacher</th>
                  <th className="py-3.5 px-3">Course</th>
                  <th className="py-3.5 px-3 hidden md:table-cell">Classroom</th>
                  <th className="py-3.5 px-3">Day</th>
                  <th className="py-3.5 px-3">Time</th>
                  <th className="py-3.5 px-3 hidden lg:table-cell">Academic Year</th>
                  <th className="py-3.5 pl-3 pr-6 hidden lg:table-cell">Semester</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {assignments.map((assignment) => (
                  <tr
                    key={assignment.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-3 text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {assignment.teacher?.user
                        ? `${assignment.teacher.user.firstName} ${assignment.teacher.user.lastName}`
                        : '—'}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {assignment.course?.name ?? '—'}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {assignment.course?.code ?? ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {assignment.classroom
                        ? `${assignment.classroom.roomNumber}${assignment.classroom.building ? ` (${assignment.classroom.building})` : ''}`
                        : '—'}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-500/10 text-sky-700 dark:text-sky-300 whitespace-nowrap">
                        {DAY_NAMES[assignment.dayOfWeek] ?? '—'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {assignment.startTime} - {assignment.endTime}
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {assignment.academicYear?.name ?? '—'}
                    </td>
                    <td className="py-3.5 pl-3 pr-6 hidden lg:table-cell text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {assignment.semester?.name ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}