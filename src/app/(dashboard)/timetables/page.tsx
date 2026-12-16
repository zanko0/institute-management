import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Clock } from 'lucide-react'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default async function TimetablesPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const timetables = await prisma.timetable.findMany({
    include: {
      course: { select: { name: true, code: true } },
      teacher: {
        include: {
          user: { select: { firstName: true, lastName: true } },
        },
      },
      classroom: { select: { roomNumber: true, building: true, capacity: true } },
      academicYear: { select: { name: true } },
      semester: { select: { name: true } },
    },
    where: { isActive: true },
    orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Timetables</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Active class schedules by day and time
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {timetables.length} {timetables.length === 1 ? 'session' : 'sessions'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Active Timetable Entries
          </h2>
        </div>

        {timetables.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Clock className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No timetable entries yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Active class schedules will appear here once assigned.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Time</th>
                  <th>Course</th>
                  <th>Teacher</th>
                  <th>Classroom</th>
                  <th>Capacity</th>
                  <th>Academic Year</th>
                  <th>Semester</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {timetables.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="text-sm font-medium text-slate-900 dark:text-white">
                      {DAY_NAMES[entry.dayOfWeek] ?? '—'}
                    </td>
                    <td className="font-mono text-sm tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {entry.startTime} - {entry.endTime}
                    </td>
                    <td>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {entry.course?.name || '—'}
                      </p>
                      {entry.course?.code && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.course.code}
                        </p>
                      )}
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {entry.teacher?.user
                        ? `${entry.teacher.user.firstName} ${entry.teacher.user.lastName}`
                        : '—'}
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {entry.classroom
                        ? `${entry.classroom.roomNumber} (${entry.classroom.building})`
                        : '—'}
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                      {entry.classroom?.capacity ?? '—'}
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {entry.academicYear?.name || '—'}
                    </td>
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {entry.semester?.name || '—'}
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