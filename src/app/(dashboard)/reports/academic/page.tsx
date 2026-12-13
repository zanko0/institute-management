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
    }),
    prisma.enrolment.count({ where: { status: 'ACTIVE' } }),
    prisma.enrolment.groupBy({
      by: ['courseId'],
      where: { status: 'ACTIVE' },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Academic Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Student performance, enrolments, and academic analytics
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalStudents}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active Enrolments</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{totalEnrolments}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Programmes</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {(studentsByProgramme as any[]).length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active Teachers</p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {teacherWorkload.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Students by Year Level</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Students</th>
                  </tr>
                </thead>
                <tbody>
                  {(studentsByYear as any[]).map((row) => (
                    <tr key={row.currentYear}>
                      <td className="font-medium">Year {row.currentYear}</td>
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
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Enrolled Courses</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Course ID</th>
                    <th>Enrolments</th>
                  </tr>
                </thead>
                <tbody>
                  {(enrolmentsByCourse as any[]).map((row, index) => (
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
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Teacher Workload</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Teacher</th>
                    <th>Active Courses</th>
                  </tr>
                </thead>
                <tbody>
                  {teacherWorkload.map((teacher) => (
                    <tr key={teacher.id}>
                      <td className="font-medium">
                        {teacher.user.firstName} {teacher.user.lastName}
                      </td>
                      <td className="text-sm text-gray-500">
                        {teacher._count.courses}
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