import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Award } from 'lucide-react'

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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Exam Results</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Latest graded examination results
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Results</h2>
        </div>

        {results.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Award className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No results yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Graded examination results will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Exam</th>
                  <th>Course</th>
                  <th className="text-right">Marks Obtained</th>
                  <th className="text-right">Max Marks</th>
                  <th className="text-right">Percentage</th>
                  <th>Grade</th>
                  <th>Status</th>
                  <th>Graded At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {results.map((result) => (
                  <tr
                    key={result.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {result.student?.user
                          ? `${result.student.user.firstName} ${result.student.user.lastName}`
                          : '—'}
                      </p>
                      {result.student?.studentId && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {result.student.studentId}
                        </p>
                      )}
                    </td>
                    <td className="text-sm font-medium text-slate-900 dark:text-white">
                      {result.examination?.name || '—'}
                    </td>
                    <td>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {result.examination?.course?.name || '—'}
                      </p>
                      {result.examination?.course?.code && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {result.examination.course.code}
                        </p>
                      )}
                    </td>
                    <td className="text-sm font-medium text-right tabular-nums text-slate-900 dark:text-white">
                      {result.obtainedMarks ?? '—'}
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-500 dark:text-slate-400">
                      {result.examination?.maxMarks ?? '—'}
                    </td>
                    <td className="text-sm font-medium text-right tabular-nums text-cyan-700 dark:text-cyan-400">
                      {result.percentage != null ? `${result.percentage.toFixed(1)}%` : '—'}
                    </td>
                    <td>
                      {result.grade ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200">
                          {result.grade}
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={
                          result.status === 'PUBLISHED'
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                        }
                      >
                        {result.status}
                      </span>
                    </td>
                    <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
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
  )
}