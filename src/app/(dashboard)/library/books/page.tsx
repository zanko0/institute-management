import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function LibraryBooksPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const books = await prisma.book.findMany({
    include: {
      copies: {
        select: {
          status: true,
        },
      },
    },
    where: { isActive: true },
    orderBy: { title: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Books</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage library book catalog
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Books</h2>
        </div>
        <div className="card-body p-0">
          {books.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No books yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>ISBN</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Publisher</th>
                    <th>Year</th>
                    <th>Total Copies</th>
                    <th>Available</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => {
                    const totalCopies = book.copies.length
                    const availableCopies = book.copies.filter(c => c.status === 'AVAILABLE').length
                    const isAvailable = availableCopies > 0
                    return (
                      <tr key={book.id}>
                        <td className="font-mono text-sm">{book.isbn}</td>
                        <td className="font-medium max-w-xs truncate block">{book.title}</td>
                        <td>{book.author}</td>
                        <td>{book.category}</td>
                        <td className="text-sm text-gray-500">{book.publisher || '—'}</td>
                        <td className="text-sm text-gray-500">{book.publicationYear || '—'}</td>
                        <td className="text-sm text-gray-500">{totalCopies}</td>
                        <td className="text-sm text-gray-500">{availableCopies}</td>
                        <td>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              isAvailable
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                          >
                            {isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                          </span>
                        </td>
                        <td>
                          <button className="text-primary-600 hover:underline text-sm">
                            View
                          </button>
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
    </div>
  )
}