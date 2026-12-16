import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Receipt } from 'lucide-react'

const statusStyles: Record<string, string> = {
  COMPLETED:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  FAILED:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  PARTIAL:
    'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  REFUNDED:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300',
}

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

  const totalBilled = invoices.reduce((sum, inv) => sum + Number(inv.amountDue ?? 0), 0)
  const totalOutstanding = invoices.reduce((sum, inv) => sum + Number(inv.outstandingAmount ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Invoices</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Student billing and outstanding balances
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <span className="text-slate-600 dark:text-slate-400">
            Billed:{' '}
            <strong className="text-slate-900 dark:text-white">
              ${totalBilled.toFixed(2)}
            </strong>
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            Outstanding:{' '}
            <strong
              className={
                totalOutstanding > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }
            >
              ${totalOutstanding.toFixed(2)}
            </strong>
          </span>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Invoices</h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}
          </span>
        </div>

        {invoices.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Receipt className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No invoices yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Student invoices will appear here once generated.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Student</th>
                  <th>Fee Category</th>
                  <th className="text-right">Amount Due</th>
                  <th className="text-right">Discount</th>
                  <th className="text-right">Outstanding</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th className="text-right">Payments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {invoices.map((invoice) => {
                  const amountDue = Number(invoice.amountDue ?? 0)
                  const discount = Number(invoice.discount ?? 0)
                  const outstanding = Number(invoice.outstandingAmount ?? 0)

                  return (
                    <tr
                      key={invoice.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                        {invoice.invoiceNumber}
                      </td>
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        {invoice.student?.user
                          ? `${invoice.student.user.firstName} ${invoice.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className="text-sm text-slate-600 dark:text-slate-400">
                        {invoice.feeCategory?.name || '—'}
                      </td>
                      <td className="text-sm font-medium text-right tabular-nums text-slate-900 dark:text-white">
                        ${amountDue.toFixed(2)}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-500 dark:text-slate-400">
                        ${discount.toFixed(2)}
                      </td>
                      <td
                        className={`text-sm font-medium text-right tabular-nums ${
                          outstanding > 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        ${outstanding.toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            statusStyles[invoice.status] ||
                            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                          }`}
                        >
                          {invoice.status}
                        </span>
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {invoice._count?.payments ?? 0}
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
  )
}