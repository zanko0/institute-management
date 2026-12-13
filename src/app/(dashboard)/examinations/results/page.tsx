import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function ExamResultsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const results = await prisma.result.findMany({
    include: {
      student: {
        include: {
          user: { select: { firstName: true, lastName: true } },
        },
      },
      examination: {
        include: {
          course: { select: { name: true, code: true } },
        },
      },
    },
    orderBy: { gradedAt: 'desc' },
    take: 100,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Exam Results</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and manage exam results
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Results</h2>
        </div>
        <div className="card-body p-0">
          {results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No results yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Exam</th>
                    <th>Course</th>
                    <th>Marks Obtained</th>
                    <th>Max Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Status</th>
                    <th>Graded At</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result.id}>
                      <td>
                        <p className="font-medium">
                          {result.student?.user
                            ? `${result.student.user.firstName} ${result.student.user.lastName}`
                            : '—'}
                        </p>
                        <p className="text-sm text-gray-500">{result.student?.studentId}</p>
                      </td>
                      <td className="font-medium">{result.examination?.name}</td>
                      <td>
                        <p>{result.examination?.course?.name}</p>
                        <p className="text-sm text-gray-500">{result.examination?.course?.code}</p>
                      </td>
                      <td className="font-medium">{result.obtainedMarks}</td>
                      <td className="text-sm text-gray-500">{result.examination?.maxMarks}</td>
                      <td className="font-medium text-primary-600 dark:text-primary-400">
                        {result.percentage.toFixed(1)}%
                      </td>
                      <td>
                        {result.grade && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                            {result.grade}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            result.status === 'PUBLISHED'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}
                        >
                          {result.status}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {result.gradedAt ? new Date(result.gradedAt).toLocaleDateString() : '—'}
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