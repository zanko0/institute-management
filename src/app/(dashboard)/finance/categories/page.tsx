import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Tags } from 'lucide-react'

export default async function FinanceCategoriesPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const categories = await prisma.feeCategory.findMany({
    include: {
      _count: {
        select: {
          invoices: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Fee Categories</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Fee categories used for student invoicing
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {categories.length} {categories.length === 1 ? 'category' : 'categories'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Categories</h2>
        </div>

        {categories.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Tags className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No categories yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Configured fee categories will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Description</th>
                  <th className="text-right">Invoices</th>
                  <th>Recurring</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="text-sm font-medium text-slate-900 dark:text-white">
                      {category.name}
                    </td>
                    <td className="font-mono text-sm text-slate-700 dark:text-slate-300">
                      {category.code}
                    </td>
                    <td className="text-sm text-slate-600 dark:text-slate-400">
                      <span className="block max-w-xs truncate">
                        {category.description || '—'}
                      </span>
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {category._count?.invoices ?? 0}
                    </td>
                    <td>
                      <span
                        className={
                          category.isRecurring
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-400'
                        }
                      >
                        {category.isRecurring ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>
                      <span
                        className={
                          category.isActive
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-400'
                        }
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}