import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Timetables</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and manage class schedules
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Active Timetable Entries</h2>
        </div>
        <div className="card-body p-0">
          {timetables.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No timetable entries yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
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
                <tbody>
                  {timetables.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <span className="font-medium">{dayNames[entry.dayOfWeek]}</span>
                      </td>
                      <td className="font-mono text-sm">
                        {entry.startTime} - {entry.endTime}
                      </td>
                      <td>
                        <p className="font-medium">{entry.course?.name}</p>
                        <p className="text-sm text-gray-500">{entry.course?.code}</p>
                      </td>
                      <td>
                        {entry.teacher?.user
                          ? `${entry.teacher.user.firstName} ${entry.teacher.user.lastName}`
                          : '—'}
                      </td>
                      <td>
                        {entry.classroom
                          ? `${entry.classroom.roomNumber} (${entry.classroom.building})`
                          : '—'}
                      </td>
                      <td className="text-sm text-gray-500">{entry.classroom?.capacity || '—'}</td>
                      <td>{entry.academicYear?.name}</td>
                      <td>{entry.semester?.name}</td>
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