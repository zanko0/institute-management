import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function InvoicesPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const invoices = await prisma.invoice.findMany({
    include: {
      student: {
        include: {
          user: { select: { firstName: true, lastName: true } },
        },
      },
      feeCategory: { select: { name: true } },
      _count: {
        select: { payments: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage student invoices and billing
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Invoices</h2>
        </div>
        <div className="card-body p-0">
          {invoices.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No invoices yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Student</th>
                    <th>Fee Category</th>
                    <th>Amount Due</th>
                    <th>Discount</th>
                    <th>Outstanding</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Payments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="font-mono text-sm">{invoice.invoiceNumber}</td>
                      <td>
                        {invoice.student?.user
                          ? `${invoice.student.user.firstName} ${invoice.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm text-gray-500">{invoice.feeCategory?.name}</td>
                      <td className="font-medium">${invoice.amountDue.toFixed(2)}</td>
                      <td className="text-sm text-gray-500">${invoice.discount.toFixed(2)}</td>
                      <td className="font-medium text-red-600 dark:text-red-400">
                        ${invoice.outstandingAmount.toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            invoice.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : invoice.status === 'FAILED'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              : invoice.status === 'PARTIAL'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : invoice.status === 'REFUNDED'
                              ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}
                        >
                          {invoice.status}
                        </span>
                      </td>
                      <td className="text-sm text-gray-500">
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </td>
                      <td className="text-sm text-gray-500">{invoice._count.payments}</td>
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