import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function FinancialReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalRevenue,
    pendingInvoices,
    overdueInvoices,
    revenueByCategory,
    monthlyRevenue,
    paymentMethods,
  ] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { amount: true },
    }),
    prisma.invoice.count({ where: { status: 'PENDING' } }),
    prisma.invoice.count({ where: { status: 'PENDING', dueDate: { lt: new Date() } } }),
    prisma.payment.groupBy({
      by: ['invoiceId'],
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 10,
    }),
    prisma.$queryRaw`
      SELECT strftime('%Y-%m', "createdAt") as month, SUM(amount) as total
      FROM "Payment"
      GROUP BY strftime('%Y-%m', "createdAt")
      ORDER BY month DESC
      LIMIT 12
    `,
    prisma.payment.groupBy({
      by: ['paymentMethod'],
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    }),
  ])

  const revenue = Number(totalRevenue._sum.amount || 0)
  const expenses = 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Financial Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Revenue, expenses, and financial analytics
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            ${revenue.toLocaleString()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Expenses</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            ${expenses.toLocaleString()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Net Income</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            ${(revenue - expenses).toLocaleString()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending Invoices</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {pendingInvoices}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Overdue Invoices</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            {overdueInvoices}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue by Category</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Category ID</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(revenueByCategory as any[]).map((row) => (
                    <tr key={row.categoryId}>
                      <td className="font-mono text-sm">{row.categoryId}</td>
                      <td className="text-sm text-gray-500">
                        ${Number(row._sum.amount || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Revenue Trend</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {(monthlyRevenue as any[]).map((row) => (
                    <tr key={row.month}>
                      <td className="font-mono text-sm">{row.month}</td>
                      <td className="text-sm text-gray-500">
                        ${Number(row.total).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Payment Methods</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Transactions</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentMethods.map((row) => (
                    <tr key={row.paymentMethod}>
                      <td className="font-medium capitalize">{row.paymentMethod}</td>
                      <td className="text-sm text-gray-500">{row._count.id}</td>
                      <td className="text-sm text-gray-500">
                        ${Number(row._sum.amount || 0).toLocaleString()}
                      </td>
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