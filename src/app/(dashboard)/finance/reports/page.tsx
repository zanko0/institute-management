import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function FinanceReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    monthlyRevenue,
    outstandingInvoices,
  ] = await Promise.all([
    prisma.$queryRaw`
      SELECT strftime('%Y-%m', "createdAt") as month, SUM("amountDue") as total
      FROM "Invoice"
      WHERE "status" = 'COMPLETED'
      GROUP BY strftime('%Y-%m', "createdAt")
      ORDER BY month DESC
      LIMIT 12
    `,
    prisma.invoice.aggregate({
      where: { status: { in: ['PENDING', 'PARTIAL', 'FAILED'] } },
      _sum: { amountDue: true },
    }),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finance Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Financial analytics and reporting
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Outstanding Amount</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            ${(outstandingInvoices._sum.amountDue || 0).toLocaleString()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Monthly Revenue Trend</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {(monthlyRevenue as any[]).length} months
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Invoices (Paid)</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {(monthlyRevenue as any[]).reduce((sum, row) => sum + Number(row.total), 0).toLocaleString()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Average Monthly Revenue</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            ${((monthlyRevenue as any[]).reduce((sum, row) => sum + Number(row.total), 0) / Math.max((monthlyRevenue as any[]).length, 1)).toFixed(0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Revenue</h2>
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
                      <td>{row.month}</td>
                      <td className="font-medium text-green-600 dark:text-green-400">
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
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Invoice Status Summary</h2>
          </div>
          <div className="card-body p-0">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Count</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">PAID</span></td>
                    <td>{(monthlyRevenue as any[]).reduce((sum, row) => sum + 1, 0)}</td>
                    <td className="font-medium text-green-600">${(monthlyRevenue as any[]).reduce((sum, row) => sum + Number(row.total), 0).toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">PENDING</span></td>
                    <td>—</td>
                    <td className="font-medium text-yellow-600">—</td>
                  </tr>
                  <tr>
                    <td><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">OVERDUE</span></td>
                    <td>—</td>
                    <td className="font-medium text-red-600">—</td>
                  </tr>
                  <tr>
                    <td><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">PARTIAL</span></td>
                    <td>—</td>
                    <td className="font-medium text-orange-600">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}