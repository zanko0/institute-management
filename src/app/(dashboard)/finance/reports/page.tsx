import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface MonthlyRevenueRow {
  month: string
  total: number | string | null
}

const statusBadges: Record<string, string> = {
  COMPLETED:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  PENDING:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  PARTIAL:
    'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  FAILED:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  REFUNDED:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300',
}

export default async function FinanceReportsPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [monthlyRevenueRaw, statusGroups] = await Promise.all([
    prisma.$queryRaw<MonthlyRevenueRow[]>`
      SELECT strftime('%Y-%m', "createdAt") as month, SUM("amountDue") as total
      FROM "Invoice"
      WHERE "status" = 'COMPLETED'
      GROUP BY strftime('%Y-%m', "createdAt")
      ORDER BY month DESC
      LIMIT 12
    `,
    prisma.invoice.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { amountDue: true, outstandingAmount: true },
    }),
  ])

  const monthlyRevenue = monthlyRevenueRaw.map((row) => ({
    month: row.month,
    total: Number(row.total ?? 0),
  }))

  const totalRevenue = monthlyRevenue.reduce((sum, row) => sum + row.total, 0)
  const avgMonthlyRevenue = monthlyRevenue.length > 0 ? totalRevenue / monthlyRevenue.length : 0

  const totalOutstanding = statusGroups
    .filter((g) => ['PENDING', 'PARTIAL', 'FAILED'].includes(g.status))
    .reduce((sum, g) => sum + Number(g._sum.outstandingAmount ?? 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Finance Reports</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Revenue trends and invoice status breakdown
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Outstanding Balance
          </p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              totalOutstanding > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            ${totalOutstanding.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Active Revenue Months
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {monthlyRevenue.length} {monthlyRevenue.length === 1 ? 'month' : 'months'}
          </p>
        </div>

        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Total Revenue (Paid)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Avg. Monthly Revenue
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            ${Math.round(avgMonthlyRevenue).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Monthly Revenue
            </h2>
          </div>

          {monthlyRevenue.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No completed invoices yet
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
                      <td className="text-sm font-medium text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                        ${row.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
              Invoice Status Summary
            </h2>
          </div>

          {statusGroups.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No invoices yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th className="text-right">Count</th>
                    <th className="text-right">Total Billed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                  {statusGroups.map((group) => (
                    <tr
                      key={group.status}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            statusBadges[group.status] ||
                            'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {group.status}
                        </span>
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {group._count._all}
                      </td>
                      <td className="text-sm font-medium text-right tabular-nums text-slate-900 dark:text-white">
                        ${Number(group._sum.amountDue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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