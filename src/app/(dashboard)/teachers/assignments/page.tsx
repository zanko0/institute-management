import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Teaching Assignments</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and manage teaching schedules
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Active Assignments</h2>
        </div>
        <div className="card-body p-0">
          {assignments.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No teaching assignments</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Teacher</th>
                    <th>Course</th>
                    <th>Classroom</th>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Academic Year</th>
                    <th>Semester</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td>
                        {assignment.teacher?.user
                          ? `${assignment.teacher.user.firstName} ${assignment.teacher.user.lastName}`
                          : '—'}
                      </td>
                      <td>
                        <p className="font-medium">{assignment.course?.name}</p>
                        <p className="text-sm text-gray-500">{assignment.course?.code}</p>
                      </td>
                      <td>
                        {assignment.classroom
                          ? `${assignment.classroom.roomNumber} (${assignment.classroom.building})`
                          : '—'}
                      </td>
                      <td>{dayNames[assignment.dayOfWeek]}</td>
                      <td>{assignment.startTime} - {assignment.endTime}</td>
                      <td>{assignment.academicYear?.name}</td>
                      <td>{assignment.semester?.name}</td>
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