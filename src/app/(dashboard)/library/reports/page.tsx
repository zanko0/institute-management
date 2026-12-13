import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
      where: { status: { in: ['ACTIVE'] }, dueDate: { lt: new Date() } },
      _sum: { fineAmount: true },
      _count: { id: true },
    }),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Library Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Library analytics and statistics
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Books</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalBooks}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Overdue Loans</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{overdueSummary._count.id}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Fines</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            ${(overdueSummary._sum.fineAmount || 0).toFixed(2)}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Categories</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {(booksByCategory as any[]).length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Loans by Status</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {(loansByStatus as any[]).map((row) => (
                    <tr key={row.status}>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            row.status === 'ACTIVE'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : row.status === 'RETURNED'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">{row._count.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Borrowed Books</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Book Copy ID</th>
                    <th>Times Borrowed</th>
                  </tr>
                </thead>
                <tbody>
                  {(popularBooks as any[]).map((book, index) => (
                    <tr key={book.bookCopyId}>
                      <td className="font-medium">{index + 1}</td>
                      <td className="font-mono text-sm">{book.bookCopyId}</td>
                      <td className="text-sm text-gray-500">{book._count.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}