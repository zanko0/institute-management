'use client'

import { useEffect, useState } from 'react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { BooksTable, type Book } from '@/components/library/BooksTable'
import { LoansTable, type Loan } from '@/components/library/LoansTable'
import { CategoriesTable, type Category } from '@/components/library/CategoriesTable'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { toast } from 'sonner'
import type { Session } from 'next-auth'
import type { UserRole } from '@prisma/client'

export default function LibraryPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [loans, setLoans] = useState<Loan[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableCopies: 0,
    borrowedCopies: 0,
    overdueLoans: 0,
  })

  useEffect(() => {
    fetchSession()
  }, [])

  const fetchSession = async () => {
    const s = await auth()
    setSession(s)
    if (s) setUserRole(s.user.role)
  }

  const fetchLibraryData = async () => {
    if (!session) return
    setIsLoading(true)
    try {
      const [totalBooks, availableCopies, borrowedCopies, overdueLoans, booksList, loansList] = await Promise.all([
        prisma.book.count(),
        prisma.bookCopy.count({ where: { status: 'AVAILABLE' } }),
        prisma.bookCopy.count({ where: { status: 'BORROWED' } }),
        prisma.libraryLoan.count({
          where: { status: 'ACTIVE', dueDate: { lt: new Date() } },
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
      ])

      // Get unique categories with counts
      const booksWithCategories = await prisma.book.findMany({ select: { category: true } })
      const categoryMap = new Map<string, number>()
      booksWithCategories.forEach(book => {
        const cat = book.category || 'Uncategorized'
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1)
      })
      const categoryList = Array.from(categoryMap.entries())
        .map(([name, count]) => ({ id: name, name, _count: { books: count } }))
        .sort((a, b) => a.name.localeCompare(b.name))

      // Transform books
      const transformedBooks = booksList.map(book => ({
        ...book,
        authorId: null,
        categoryId: null,
        location: book.shelfLocation,
        _count: { loans: book.copies.reduce((acc, c) => acc + 0, 0) },
        category: book.category || null,
        author: book.author || null,
        edition: null,
        status: book.copies.some(c => c.status === 'AVAILABLE') ? 'AVAILABLE' :
                book.copies.some(c => c.status === 'BORROWED') ? 'BORROWED' : 'UNAVAILABLE',
        totalCopies: book.totalCopies,
        availableCopies: book.availableCopies,
        shelfLocation: book.shelfLocation,
        createdAt: book.createdAt.toISOString(),
        updatedAt: book.updatedAt.toISOString(),
      }))

      // Transform loans
      const transformedLoans = loansList.map(loan => ({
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
          studentId: loan.student.studentId
        },
        copy: {
          id: loan.bookCopy.id,
          copyNumber: loan.bookCopy.copyNumber,
          condition: loan.bookCopy.condition,
          book: {
            id: loan.bookCopy.book.id,
            title: loan.bookCopy.book.title,
            isbn: loan.bookCopy.book.isbn,
            availableCopies: loan.bookCopy.book.availableCopies ?? (loan.bookCopy.book.totalCopies || 1)
          }
        },
        copyId: loan.bookCopy.id,
        dueDate: loan.dueDate.toISOString(),
        loanDate: loan.loanDate.toISOString(),
        returnDate: loan.returnDate?.toISOString() || null,
        fineAmount: Number(loan.fineAmount),
        notes: null,
        issuedBy: { id: loan.issuedBy.id, firstName: loan.issuedBy.firstName, lastName: loan.issuedBy.lastName },
        returnedBy: loan.returnedBy ? { id: loan.returnedBy.id, firstName: loan.returnedBy.firstName, lastName: loan.returnedBy.lastName } : null,
        createdAt: loan.createdAt.toISOString(),
        updatedAt: loan.updatedAt.toISOString(),
      }))

      setStats({ totalBooks, availableCopies, borrowedCopies, overdueLoans })
      setBooks(transformedBooks)
      setLoans(transformedLoans)
      setCategories(categoryList)
    } catch (error) {
      console.error('Failed to fetch library data:', error)
      toast.error('Failed to load library data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLibraryData()
  }, [session])

  const handleBooksDeleted = () => {
    fetchLibraryData()
  }

  const handleLoansDeleted = () => {
    fetchLibraryData()
  }

  const handleCategoriesDeleted = () => {
    fetchLibraryData()
  }

  if (!session) {
    return null
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Library</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage books, loans, and library resources
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Books</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalBooks}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Available Copies</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.availableCopies}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Borrowed Copies</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.borrowedCopies}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Overdue Loans</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdueLoans}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Categories</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{categories.length}</p>
        </div>
      </div>

      <Tabs defaultValue="books" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="books">Books ({books.length})</TabsTrigger>
          <TabsTrigger value="loans">Loans ({loans.length})</TabsTrigger>
          <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="books">
          <BooksTable books={books} onEdit={() => {}} onDelete={handleBooksDeleted} />
        </TabsContent>

        <TabsContent value="loans">
          <LoansTable loans={loans} onEdit={() => {}} onDelete={handleLoansDeleted} />
        </TabsContent>

        <TabsContent value="categories">
          <CategoriesTable categories={categories} onEdit={() => {}} onDelete={handleCategoriesDeleted} />
        </TabsContent>
      </Tabs>
    </div>
  )
}