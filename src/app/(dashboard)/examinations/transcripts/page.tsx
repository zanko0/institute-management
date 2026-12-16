import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { FileText } from 'lucide-react'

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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Transcripts</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Generate and manage student transcripts
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {students.length} {students.length === 1 ? 'student' : 'students'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Student Transcripts
          </h2>
        </div>

        {students.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <FileText className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No students yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enrolled students will appear here for transcript generation.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Programme</th>
                  <th className="text-right">Enrolments</th>
                  <th className="text-right">Actions</th>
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
                    <td className="text-sm text-slate-700 dark:text-slate-300">
                      {student.programme?.name || '—'}
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {student._count?.enrolments ?? 0}
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/documents/generate?studentId=${student.id}&type=TRANSCRIPT`}
                        className="text-sm font-medium text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 hover:underline"
                      >
                        Generate Transcript
                      </Link>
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