import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { LibraryTabs } from '@/components/library/LibraryTabs'

export default async function LibraryPage() {
  const session = await auth()

  if (!session) {
    return null
  }

  const [totalBooks, availableCopies, borrowedCopies, overdueLoans, booksList, loansList, booksWithCategories] =
    await Promise.all([
      prisma.book.count(),
      prisma.bookCopy.count({ where: { status: 'AVAILABLE' } }),
      prisma.bookCopy.count({ where: { status: 'BORROWED' } }),
      prisma.libraryLoan.count({
        where: { status: { in: ['ACTIVE', 'OVERDUE'] }, dueDate: { lt: new Date() } },
      }),
      prisma.book.findMany({
        include: {
          copies: { select: { id: true, copyNumber: true, condition: true, status: true } },
        },
        orderBy: { title: 'asc' },
      }),
      prisma.libraryLoan.findMany({
        include: {
          bookCopy: {
            include: {
              book: { select: { id: true, title: true, isbn: true, totalCopies: true, availableCopies: true } },
            },
          },
          student: {
            include: {
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          issuedBy: { select: { id: true, firstName: true, lastName: true } },
          returnedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { loanDate: 'desc' },
      }),
      prisma.book.findMany({ select: { category: true } }),
    ])

  const categoryMap = new Map<string, number>()
  booksWithCategories.forEach((book) => {
    const cat = book.category || 'Uncategorized'
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1)
  })
  const categories = Array.from(categoryMap.entries())
    .map(([name, count]) => ({ id: name, name, _count: { books: count } }))
    .sort((a, b) => a.name.localeCompare(b.name))

  const books = booksList.map((book) => ({
    ...book,
    authorId: null,
    categoryId: null,
    location: book.shelfLocation,
    _count: { loans: 0 },
    category: book.category || null,
    author: book.author || null,
    edition: null,
    status: book.copies.some((c) => c.status === 'AVAILABLE')
      ? 'AVAILABLE'
      : book.copies.some((c) => c.status === 'BORROWED')
      ? 'BORROWED'
      : 'UNAVAILABLE',
    totalCopies: book.totalCopies,
    availableCopies: book.availableCopies,
    shelfLocation: book.shelfLocation,
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
  }))

  const loans = loansList.map((loan) => ({
    ...loan,
    bookId: loan.bookCopy.book.id,
    borrowerId: loan.student.id,
    loanNumber: `LOAN-${loan.id.slice(-8).toUpperCase()}`,
    status: loan.status,
    book: { id: loan.bookCopy.book.id, title: loan.bookCopy.book.title, isbn: loan.bookCopy.book.isbn },
    borrower: {
      id: loan.student.id,
      firstName: loan.student.user?.firstName || '',
      lastName: loan.student.user?.lastName || '',
      email: loan.student.user?.email || '',
      studentId: loan.student.studentId,
    },
    copy: {
      id: loan.bookCopy.id,
      copyNumber: loan.bookCopy.copyNumber,
      condition: loan.bookCopy.condition,
      book: {
        id: loan.bookCopy.book.id,
        title: loan.bookCopy.book.title,
        isbn: loan.bookCopy.book.isbn,
        availableCopies: loan.bookCopy.book.availableCopies ?? (loan.bookCopy.book.totalCopies || 1),
      },
    },
    copyId: loan.bookCopy.id,
    dueDate: loan.dueDate.toISOString(),
    loanDate: loan.loanDate.toISOString(),
    returnDate: loan.returnDate?.toISOString() || null,
    fineAmount: Number(loan.fineAmount),
    notes: null,
    issuedBy: { id: loan.issuedBy.id, firstName: loan.issuedBy.firstName, lastName: loan.issuedBy.lastName },
    returnedBy: loan.returnedBy
      ? { id: loan.returnedBy.id, firstName: loan.returnedBy.firstName, lastName: loan.returnedBy.lastName }
      : null,
    createdAt: loan.createdAt.toISOString(),
    updatedAt: loan.updatedAt.toISOString(),
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Library</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Books, loans, and library resources
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Books</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalBooks}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Available Copies</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {availableCopies}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Borrowed Copies</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
            {borrowedCopies}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Overdue Loans</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              overdueLoans > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {overdueLoans}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Categories</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {categories.length}
          </p>
        </div>
      </div>

      <LibraryTabs books={books} loans={loans} categories={categories} />
    </div>
  )
}