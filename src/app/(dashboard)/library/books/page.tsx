import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { BookOpen } from 'lucide-react'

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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Books</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Library book catalog and copy availability
          </p>
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          {books.length} {books.length === 1 ? 'title' : 'titles'}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">All Books</h2>
        </div>

        {books.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <BookOpen className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-medium text-slate-900 dark:text-white">No books yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Active library titles will appear here once cataloged.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>ISBN</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Publisher</th>
                  <th className="text-right">Year</th>
                  <th className="text-right">Total Copies</th>
                  <th className="text-right">Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {books.map((book) => {
                  const totalCopies = book.copies.length
                  const availableCopies = book.copies.filter((c) => c.status === 'AVAILABLE').length
                  const isAvailable = availableCopies > 0

                  return (
                    <tr
                      key={book.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                    >
                      <td className="font-mono text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {book.isbn}
                      </td>
                      <td className="text-sm font-medium text-slate-900 dark:text-white">
                        <span className="block max-w-xs truncate">{book.title}</span>
                      </td>
                      <td className="text-sm text-slate-700 dark:text-slate-300">
                        {book.author}
                      </td>
                      <td className="text-sm text-slate-600 dark:text-slate-400">
                        {book.category}
                      </td>
                      <td className="text-sm text-slate-500 dark:text-slate-400">
                        {book.publisher || '—'}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-500 dark:text-slate-400">
                        {book.publicationYear || '—'}
                      </td>
                      <td className="text-sm text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {totalCopies}
                      </td>
                      <td className="text-sm text-right tabular-nums font-medium text-slate-900 dark:text-white">
                        {availableCopies}
                      </td>
                      <td>
                        <span
                          className={
                            isAvailable
                              ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
                          }
                        >
                          {isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                        </span>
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