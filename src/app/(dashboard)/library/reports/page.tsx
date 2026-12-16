import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const statusBadges: Record<string, string> = {
  ACTIVE:
    'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  RETURNED:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  OVERDUE:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
}

export default async function LibraryReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalBooks,
    booksByCategory,
    loansByStatus,
    popularBooks,
    overdueSummary,
  ] = await Promise.all([
    prisma.book.count({ where: { isActive: true } }),
    prisma.book.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.libraryLoan.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
    prisma.libraryLoan.groupBy({
      by: ['bookCopyId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.libraryLoan.aggregate({
      where: { status: { in: ['ACTIVE', 'OVERDUE'] }, dueDate: { lt: new Date() } },
      _sum: { fineAmount: true },
      _count: { id: true },
    }),
  ])

  const copyIds = popularBooks.map((b) => b.bookCopyId)
  const bookCopies = copyIds.length
    ? await prisma.bookCopy.findMany({
        where: { id: { in: copyIds } },
        select: { id: true, book: { select: { title: true, author: true } } },
      })
    : []
  const copyMap = new Map(bookCopies.map((c) => [c.id, c.book]))

  const overdueCount = overdueSummary._count.id
  const totalFines = Number(overdueSummary._sum.fineAmount ?? 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Library Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Catalog totals, loan status, and top borrowed titles
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Books</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalBooks}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Overdue Loans</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              overdueCount > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {overdueCount}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Fines</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              totalFines > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            ${totalFines.toFixed(2)}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Categories</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {booksByCategory.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Loans by Status
            </h2>
          </div>

          {loansByStatus.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No loan records yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th className="text-right">Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {loansByStatus.map((row) => (
                    <tr
                      key={row.status}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            statusBadges[row.status] ||
                            'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {row._count.id}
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
              Top Borrowed Books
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
                    <th>Rank</th>
                    <th>Book</th>
                    <th className="text-right">Times Borrowed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {popularBooks.map((item, index) => {
                    const book = copyMap.get(item.bookCopyId)
                    return (
                      <tr
                        key={item.bookCopyId}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <td className="text-sm font-medium tabular-nums text-slate-700 dark:text-slate-300">
                          {index + 1}
                        </td>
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
                        <td className="text-sm text-right tabular-nums text-slate-700 dark:text-slate-300">
                          {item._count.id}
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