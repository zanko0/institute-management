import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function PaymentsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const payments = await prisma.payment.findMany({
    include: {
      invoice: {
        include: {
          student: { include: { user: { select: { firstName: true, lastName: true } } } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payments</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and manage all payments
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Payments</h2>
        </div>
        <div className="card-body p-0">
          {payments.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No payments yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Payment #</th>
                    <th>Invoice</th>
                    <th>Student</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Reference</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td className="font-mono text-sm">{payment.paymentNumber}</td>
                      <td className="text-sm">{payment.invoice?.invoiceNumber}</td>
                      <td>
                        {payment.invoice?.student?.user
                          ? `${payment.invoice.student.user.firstName} ${payment.invoice.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="font-medium text-green-600 dark:text-green-400">
                        ${payment.amount.toFixed(2)}
                      </td>
                      <td className="text-sm text-gray-500">{payment.paymentMethod}</td>
                      <td className="text-sm font-mono text-gray-500">
                        {payment.transactionRef || '—'}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            payment.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : payment.status === 'FAILED'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {new Date(payment.paymentDate).toLocaleDateString()}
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