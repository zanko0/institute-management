import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface MonthlyRevenueRow {
  month: string
  total: number | string | null
}

export default async function FinancialReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [
    totalRevenue,
    outstandingAgg,
    pendingInvoices,
    overdueInvoices,
    completedPaymentsByInvoice,
    monthlyRevenue,
    paymentMethods,
  ] = await Promise.all([
    prisma.payment.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: { status: { in: ['PENDING', 'PARTIAL', 'FAILED'] } },
      _sum: { outstandingAmount: true },
    }),
    prisma.invoice.count({ where: { status: { in: ['PENDING', 'PARTIAL'] } } }),
    prisma.invoice.count({
      where: { status: { in: ['PENDING', 'PARTIAL'] }, dueDate: { lt: new Date() } },
    }),
    prisma.payment.groupBy({
      by: ['invoiceId'],
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
    }),
    prisma.$queryRaw<MonthlyRevenueRow[]>`
      SELECT strftime('%Y-%m', "createdAt") as month, SUM(amount) as total
      FROM "Payment"
      WHERE "status" = 'COMPLETED'
      GROUP BY strftime('%Y-%m', "createdAt")
      ORDER BY month DESC
      LIMIT 12
    `,
    prisma.payment.groupBy({
      by: ['paymentMethod'],
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    }),
  ])

  const invoiceIds = completedPaymentsByInvoice
    .map((p) => p.invoiceId)
    .filter((id): id is string => Boolean(id))

  const invoices = invoiceIds.length
    ? await prisma.invoice.findMany({
        where: { id: { in: invoiceIds } },
        select: { id: true, feeCategory: { select: { name: true } } },
      })
    : []
  const invoiceCategoryMap = new Map(
    invoices.map((inv) => [inv.id, inv.feeCategory?.name || 'Uncategorized'])
  )

  const categoryTotals = new Map<string, number>()
  for (const row of completedPaymentsByInvoice) {
    const cat = row.invoiceId
      ? invoiceCategoryMap.get(row.invoiceId) || 'Uncategorized'
      : 'Uncategorized'
    categoryTotals.set(cat, (categoryTotals.get(cat) || 0) + Number(row._sum.amount ?? 0))
  }
  const revenueByCategory = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)

  const revenue = Number(totalRevenue._sum.amount ?? 0)
  const outstanding = Number(outstandingAgg._sum.outstandingAmount ?? 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Financial Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Collected revenue, outstanding balances, and payment methods
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Collected Revenue
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            ${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Outstanding Balance
          </p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              outstanding > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            ${outstanding.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Unpaid Invoices</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {pendingInvoices}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Overdue Invoices
          </p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              overdueInvoices > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {overdueInvoices}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Revenue by Category
            </h2>
          </div>
          {revenueByCategory.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No completed payments yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {revenueByCategory.map((row) => (
                    <tr
                      key={row.category}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        {row.category}
                      </td>
                      <td className="text-sm text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                        ${row.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
              Monthly Revenue Trend
            </h2>
          </div>
          {monthlyRevenue.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No monthly revenue data yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {monthlyRevenue.map((row) => (
                    <tr
                      key={row.month}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="font-mono text-sm text-slate-700 dark:text-slate-300">
                        {row.month}
                      </td>
                      <td className="text-sm text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                        ${Number(row.total ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden lg:col-span-2">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Payment Methods
            </h2>
          </div>
          {paymentMethods.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No completed payments yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Method</th>
                    <th className="text-right">Transactions</th>
                    <th className="text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {paymentMethods.map((row) => (
                    <tr
                      key={row.paymentMethod}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                        {row.paymentMethod}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {row._count.id}
                      </td>
                      <td className="text-sm text-right tabular-nums font-medium text-slate-900 dark:text-white">
                        ${Number(row._sum.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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