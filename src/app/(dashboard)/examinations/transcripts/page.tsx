import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function TranscriptsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const students = await prisma.student.findMany({
    include: {
      user: { select: { firstName: true, lastName: true } },
      programme: { select: { name: true, code: true } },
      _count: {
        select: {
          enrolments: true,
        },
      },
    },
    orderBy: { studentId: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transcripts</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate and manage student transcripts
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Student Transcripts</h2>
        </div>
        <div className="card-body p-0">
          {students.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No students yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Programme</th>
                    <th>Enrolments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td className="font-mono text-sm">{student.studentId}</td>
                      <td>
                        <p className="font-medium">
                          {student.user.firstName} {student.user.lastName}
                        </p>
                      </td>
                      <td>{student.programme?.name || '—'}</td>
                      <td className="text-sm text-gray-500">{student._count.enrolments}</td>
                      <td>
                        <button className="text-primary-600 hover:underline text-sm">
                          Generate Transcript
                        </button>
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