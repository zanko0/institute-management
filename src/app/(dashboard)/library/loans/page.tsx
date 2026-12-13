import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Loans</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage book loans and returns
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Loans</h2>
        </div>
        <div className="card-body p-0">
          {loans.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No loans yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>ISBN</th>
                    <th>Student</th>
                    <th>Loan Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                    <th>Fine</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan) => (
                    <tr key={loan.id}>
                      <td className="font-medium max-w-xs truncate block">{loan.bookCopy?.book?.title}</td>
                      <td className="font-mono text-sm">{loan.bookCopy?.book?.isbn}</td>
                      <td>
                        {loan.student?.user
                          ? `${loan.student.user.firstName} ${loan.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm text-gray-500">
                        {new Date(loan.loanDate).toLocaleDateString()}
                      </td>
                      <td className="text-sm text-gray-500">
                        {new Date(loan.dueDate).toLocaleDateString()}
                      </td>
                      <td className="text-sm text-gray-500">
                        {loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            loan.status === 'ACTIVE'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : loan.status === 'RETURNED'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td className="font-medium text-red-600 dark:text-red-400">
                        ${(loan.fineAmount || 0).toFixed(2)}
                      </td>
                      <td>
                        <button className="text-primary-600 hover:underline text-sm">
                          View
                        </button>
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