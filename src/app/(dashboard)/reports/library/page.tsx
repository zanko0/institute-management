import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface MonthlyLoanRow {
  month: string
  total: number | bigint
}

export default async function LibraryReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalBooks,
    totalLoans,
    activeLoans,
    overdueLoans,
    totalFines,
    booksByCategory,
    loansByMonth,
    topBorrowers,
    popularBooks,
  ] = await Promise.all([
    prisma.book.count({ where: { isActive: true } }),
    prisma.libraryLoan.count(),
    prisma.libraryLoan.count({ where: { status: 'ACTIVE' } }),
    prisma.libraryLoan.count({
      where: {
        OR: [
          { status: 'OVERDUE' },
          { status: 'ACTIVE', dueDate: { lt: new Date() } },
        ],
      },
    }),
    prisma.libraryLoan.aggregate({
      _sum: { fineAmount: true },
    }),
    prisma.book.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.$queryRaw<MonthlyLoanRow[]>`
      SELECT strftime('%Y-%m', "createdAt") as month, COUNT(*) as total
      FROM "LibraryLoan"
      GROUP BY strftime('%Y-%m', "createdAt")
      ORDER BY month DESC
      LIMIT 12
    `,
    prisma.libraryLoan.groupBy({
      by: ['studentId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.libraryLoan.groupBy({
      by: ['bookCopyId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
  ])

  const studentIds = topBorrowers.map((b) => b.studentId)
  const copyIds = popularBooks.map((b) => b.bookCopyId)

  const [students, bookCopies] = await Promise.all([
    studentIds.length
      ? prisma.student.findMany({
          where: { id: { in: studentIds } },
          select: {
            id: true,
            studentId: true,
            user: { select: { firstName: true, lastName: true } },
          },
        })
      : [],
    copyIds.length
      ? prisma.bookCopy.findMany({
          where: { id: { in: copyIds } },
          select: { id: true, book: { select: { title: true, author: true } } },
        })
      : [],
  ])

  const studentMap = new Map(students.map((s) => [s.id, s]))
  const copyMap = new Map(bookCopies.map((c) => [c.id, c.book]))
  const finesAmount = Number(totalFines._sum.fineAmount ?? 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Library Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Catalog breakdown, loan volume, and borrower activity
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Books</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalBooks}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Loans</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {totalLoans}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Loans</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {activeLoans}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Overdue</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              overdueLoans > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {overdueLoans}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Fines</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              finesAmount > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            ${finesAmount.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Books by Category
            </h2>
          </div>
          {booksByCategory.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No active books yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="text-right">Books</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {booksByCategory.map((row) => {
                    const category = row.category || 'Uncategorized'
                    return (
                      <tr
                        key={category}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <td className="text-sm font-medium text-slate-900 dark:text-white">
                          {category}
                        </td>
                        <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                          {row._count.id}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Loans by Month
            </h2>
          </div>
          {loansByMonth.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No loan history yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-right">Loans</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {loansByMonth.map((row) => (
                    <tr
                      key={row.month}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="font-mono text-sm text-slate-700 dark:text-slate-300">
                        {row.month}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {Number(row.total ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Top Borrowers
            </h2>
          </div>
          {topBorrowers.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No borrowers yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th className="text-right">Loans</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {topBorrowers.map((row) => {
                    const student = studentMap.get(row.studentId)
                    return (
                      <tr
                        key={row.studentId}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <td>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {student?.user
                              ? `${student.user.firstName} ${student.user.lastName}`
                              : 'Unknown Student'}
                          </p>
                          {student?.studentId && (
                            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                              {student.studentId}
                            </p>
                          )}
                        </td>
                        <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                          {row._count.id}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Popular Books
            </h2>
          </div>
          {popularBooks.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No borrowing history yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th className="text-right">Times Borrowed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {popularBooks.map((row) => {
                    const book = copyMap.get(row.bookCopyId)
                    return (
                      <tr
                        key={row.bookCopyId}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <td>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {book?.title || 'Unknown Title'}
                          </p>
                          {book?.author && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {book.author}
                            </p>
                          )}
                        </td>
                        <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                          {row._count.id}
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
    </div>
  )
}