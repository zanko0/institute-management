import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function GenerateDocumentsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const students = await prisma.student.findMany({
    include: {
      user: { select: { firstName: true, lastName: true } },
      programme: { select: { name: true } },
    },
    orderBy: { studentId: 'asc' },
  })

  // Document types available for generation
  const documentTypes = [
    { type: 'TRANSCRIPT', label: 'Academic Transcript', description: 'Official academic record' },
    { type: 'CERTIFICATE', label: 'Certificate', description: 'Completion or achievement certificate' },
    { type: 'ENROLLMENT_VERIFICATION', label: 'Enrollment Verification', description: 'Proof of current enrollment' },
    { type: 'DEGREE', label: 'Degree Certificate', description: 'Graduation degree certificate' },
    { type: 'ID_CARD', label: 'Student ID Card', description: 'Official identification card' },
    { type: 'OTHER', label: 'Other Document', description: 'Custom document type' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Generate Documents</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create certificates, transcripts, and other documents
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Document Types</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {documentTypes.map((dt) => (
                    <tr key={dt.type}>
                      <td className="font-medium">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                          {dt.label}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">{dt.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Students</h2>
          </div>
          <div className="card-body p-0">
            {students.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No students available</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Programme</th>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}