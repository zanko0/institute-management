import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { CheckCircle2 } from 'lucide-react'

export default async function OverdueBooksPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const overdueLoans = await prisma.libraryLoan.findMany({
    include: {
      bookCopy: {
        include: {
          book: { select: { title: true, author: true, isbn: true } },
        },
      },
      student: {
        include: {
          user: { select: { firstName: true, lastName: true, email: true, phone: true } },
        },
      },
    },
    where: {
      status: { in: ['ACTIVE', 'OVERDUE'] },
      dueDate: { lt: new Date() },
    },
    orderBy: { dueDate: 'asc' },
  })

  const now = Date.now()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Overdue Books</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Past-due library loans and borrower contact details
        </p>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Overdue Loans</h2>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border tabular-nums ${
              overdueLoans.length > 0
                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
            }`}
          >
            {overdueLoans.length} overdue
          </span>
        </div>

        {overdueLoans.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No overdue books
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              All active library loans are within their due dates.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Loan Date</th>
                  <th>Due Date</th>
                  <th className="text-right">Days Overdue</th>
                  <th className="text-right">Fine</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {overdueLoans.map((loan) => {
                  const daysOverdue = Math.max(
                    0,
                    Math.floor((now - new Date(loan.dueDate).getTime()) / (1000 * 60 * 60 * 24))
                  )
                  const fine = Number(loan.fineAmount ?? 0)
                  const email = loan.student?.user?.email
                  const bookTitle = loan.bookCopy?.book?.title || 'Library Book'

                  return (
                    <tr
                      key={loan.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        <span className="block max-w-xs truncate">{bookTitle}</span>
                      </td>
                      <td className="text-sm text-slate-700 dark:text-slate-300">
                        {loan.student?.user
                          ? `${loan.student.user.firstName} ${loan.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm text-slate-500 dark:text-slate-400">
                        {email || '—'}
                      </td>
                      <td className="text-sm text-slate-500 dark:text-slate-400">
                        {loan.student?.user?.phone || '—'}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {loan.loanDate ? new Date(loan.loanDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-sm font-medium text-right tabular-nums text-rose-600 dark:text-rose-400">
                        {daysOverdue}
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
                      <td className="text-right">
                        {email ? (
                          <a
                            href={`mailto:${email}?subject=${encodeURIComponent(`Overdue Book: ${bookTitle}`)}`}
                            className="text-sm font-medium text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 hover:underline"
                          >
                            Contact
                          </a>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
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