import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { BookMarked } from 'lucide-react'

const statusBadges: Record<string, string> = {
  ACTIVE:
    'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  RETURNED:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  OVERDUE:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
}

export default async function LibraryLoansPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const loans = await prisma.libraryLoan.findMany({
    include: {
      bookCopy: {
        include: {
          book: { select: { title: true, author: true, isbn: true } },
        },
      },
      student: {
        include: { user: { select: { firstName: true, lastName: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Loans</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Library book loans, due dates, and returns
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {loans.length} {loans.length === 1 ? 'loan' : 'loans'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Loans</h2>
        </div>

        {loans.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <BookMarked className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No loans yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Issued library loans will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>ISBN</th>
                  <th>Student</th>
                  <th>Loan Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th className="text-right">Fine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {loans.map((loan) => {
                  const fine = Number(loan.fineAmount ?? 0)
                  return (
                    <tr
                      key={loan.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        <span className="block max-w-xs truncate">
                          {loan.bookCopy?.book?.title || '—'}
                        </span>
                      </td>
                      <td className="font-mono text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {loan.bookCopy?.book?.isbn || '—'}
                      </td>
                      <td className="text-sm text-slate-700 dark:text-slate-300">
                        {loan.student?.user
                          ? `${loan.student.user.firstName} ${loan.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {loan.loanDate ? new Date(loan.loanDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            statusBadges[loan.status] ||
                            'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td
                        className={`text-sm font-medium text-right tabular-nums ${
                          fine > 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        ${fine.toFixed(2)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}