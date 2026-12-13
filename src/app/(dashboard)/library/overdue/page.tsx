import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
        include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } },
      },
    },
    where: {
      status: { in: ['ACTIVE'] },
      dueDate: { lt: new Date() },
    },
    orderBy: { dueDate: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Overdue Books</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and manage overdue book loans
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Overdue Loans</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
            {overdueLoans.length} overdue
          </span>
        </div>
        <div className="card-body p-0">
          {overdueLoans.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No overdue books — great job!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Loan Date</th>
                    <th>Due Date</th>
                    <th>Days Overdue</th>
                    <th>Fine</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueLoans.map((loan) => {
                    const daysOverdue = Math.floor(
                      (new Date().getTime() - new Date(loan.dueDate).getTime()) / (1000 * 60 * 60 * 24)
                    )
                    return (
                      <tr key={loan.id}>
                        <td className="font-medium max-w-xs truncate block">{loan.bookCopy?.book?.title}</td>
                        <td>
                          {loan.student?.user
                            ? `${loan.student.user.firstName} ${loan.student.user.lastName}`
                            : '—'}
                        </td>
                        <td className="text-sm text-gray-500">{loan.student?.user?.email || '—'}</td>
                        <td className="text-sm text-gray-500">{loan.student?.user?.phone || '—'}</td>
                        <td className="text-sm text-gray-500">
                          {new Date(loan.loanDate).toLocaleDateString()}
                        </td>
                        <td className="text-sm text-gray-500">
                          {new Date(loan.dueDate).toLocaleDateString()}
                        </td>
                        <td className="font-medium text-red-600 dark:text-red-400">{daysOverdue}</td>
                        <td className="font-medium text-red-600 dark:text-red-400">
                          ${(loan.fineAmount || 0).toFixed(2)}
                        </td>
                        <td>
                          <button className="text-primary-600 hover:underline text-sm">
                            Contact
                          </button>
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