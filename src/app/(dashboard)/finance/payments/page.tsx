import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { CreditCard } from 'lucide-react'

const statusStyles: Record<string, string> = {
  COMPLETED:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  FAILED:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  REFUNDED:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300',
}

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

  const totalCollected = payments
    .filter((p) => p.status === 'COMPLETED')
    .reduce((sum, p) => sum + Number(p.amount ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Payments</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Payment transactions and receipts
          </p>
        </div>
        <span className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
          Collected:{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">
            ${totalCollected.toFixed(2)}
          </strong>
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Payments</h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {payments.length} {payments.length === 1 ? 'payment' : 'payments'}
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <CreditCard className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No payments yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Recorded student payments will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Payment #</th>
                  <th>Invoice</th>
                  <th>Student</th>
                  <th className="text-right">Amount</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {payments.map((payment) => {
                  const amount = Number(payment.amount ?? 0)
                  const amountColor =
                    payment.status === 'COMPLETED'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : payment.status === 'FAILED'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-900 dark:text-white'

                  return (
                    <tr
                      key={payment.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                        {payment.paymentNumber}
                      </td>
                      <td className="font-mono text-sm text-slate-700 dark:text-slate-300">
                        {payment.invoice?.invoiceNumber || '—'}
                      </td>
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        {payment.invoice?.student?.user
                          ? `${payment.invoice.student.user.firstName} ${payment.invoice.student.user.lastName}`
                          : '—'}
                      </td>
                      <td className={`text-sm font-medium text-right tabular-nums ${amountColor}`}>
                        ${amount.toFixed(2)}
                      </td>
                      <td className="text-sm text-slate-600 dark:text-slate-400">
                        {payment.paymentMethod}
                      </td>
                      <td className="text-sm font-mono text-slate-500 dark:text-slate-400">
                        {payment.transactionRef || '—'}
                      </td>
                      <td>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            statusStyles[payment.status] ||
                            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {payment.paymentDate
                          ? new Date(payment.paymentDate).toLocaleDateString()
                          : '—'}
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