import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ArrowLeft } from 'lucide-react'

const documentTypes = [
  { type: 'TRANSCRIPT', label: 'Academic Transcript', description: 'Official academic record' },
  { type: 'CERTIFICATE', label: 'Certificate', description: 'Completion or achievement certificate' },
  { type: 'ENROLLMENT_VERIFICATION', label: 'Enrollment Verification', description: 'Proof of current enrollment' },
  { type: 'DEGREE', label: 'Degree Certificate', description: 'Graduation degree certificate' },
  { type: 'ID_CARD', label: 'Student ID Card', description: 'Official identification card' },
  { type: 'OTHER', label: 'Other Document', description: 'Custom document type' },
]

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Document Templates</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Available document types and eligible students
          </p>
        </div>
        <Link
          href="/documents"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/15 rounded-lg hover:bg-slate-50 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Document Records
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Document Types
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {documentTypes.map((dt) => (
                  <tr
                    key={dt.type}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300">
                        {dt.label}
                      </span>
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400">
                      {dt.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Students</h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {students.length}
            </span>
          </div>
          {students.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No students available
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Programme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                        {student.studentId}
                      </td>
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        {student.user
                          ? `${student.user.firstName} ${student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm text-slate-600 dark:text-slate-400">
                        {student.programme?.name || '—'}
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