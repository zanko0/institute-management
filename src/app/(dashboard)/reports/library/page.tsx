import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
    prisma.libraryLoan.count({ where: { status: 'OVERDUE' } }),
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
    prisma.$queryRaw`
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Library Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Library analytics: books, loans, and borrower statistics
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Books</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalBooks}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Loans</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalLoans}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active Loans</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{activeLoans}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Overdue</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{overdueLoans}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Fines</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            ${Number(totalFines._sum.fineAmount || 0).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Books by Category</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Category ID</th>
                    <th>Books</th>
                  </tr>
                </thead>
                <tbody>
                  {(booksByCategory as any[]).map((row) => (
                    <tr key={row.categoryId}>
                      <td className="font-mono text-sm">{row.categoryId}</td>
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
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Loans by Month</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Loans</th>
                  </tr>
                </thead>
                <tbody>
                  {(loansByMonth as any[]).map((row) => (
                    <tr key={row.month}>
                      <td className="font-mono text-sm">{row.month}</td>
                      <td className="text-sm text-gray-500">{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Borrowers</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Loans</th>
                  </tr>
                </thead>
                <tbody>
                  {(topBorrowers as any[]).map((row, index) => (
                    <tr key={row.studentId}>
                      <td className="font-mono text-sm">{row.studentId}</td>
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
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Popular Books</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Book ID</th>
                    <th>Times Borrowed</th>
                  </tr>
                </thead>
                <tbody>
                  {(popularBooks as any[]).map((row, index) => (
                    <tr key={row.bookId}>
                      <td className="font-mono text-sm">{row.bookId}</td>
                      <td className="text-sm text-gray-500">{row._count.id}</td>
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