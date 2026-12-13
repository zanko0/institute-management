import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finance Categories</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage income and expense categories
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Categories</h2>
        </div>
        <div className="card-body p-0">
          {categories.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No categories yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Code</th>
                    <th>Description</th>
                    <th>Invoices</th>
                    <th>Recurring</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td className="font-medium">{category.name}</td>
                      <td className="font-mono text-sm">{category.code}</td>
                      <td className="text-sm text-gray-500 max-w-xs truncate block">
                        {category.description || '—'}
                      </td>
                      <td className="text-sm text-gray-500">{category._count.invoices}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium">
                          {category.isRecurring ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          category.isActive
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                        }`}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </span>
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