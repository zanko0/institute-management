import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canRead = await hasPermission(userRole, 'library.read')
  if (!canRead) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const loans = await prisma.libraryLoan.findMany({
      include: {
        bookCopy: {
          include: {
            book: { select: { id: true, title: true, isbn: true } },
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
    })

    // Transform to match expected response format
    const transformedLoans = loans.map(loan => ({
      ...loan,
      bookId: loan.bookCopy.book.id,
      borrowerId: loan.student.id,
      loanNumber: `LOAN-${loan.id.slice(-8).toUpperCase()}`,
      book: { id: loan.bookCopy.book.id, title: loan.bookCopy.book.title, isbn: loan.bookCopy.book.isbn },
      borrower: {
        id: loan.student.id,
        firstName: loan.student.user.firstName,
        lastName: loan.student.user.lastName,
        email: loan.student.user.email,
        studentId: loan.student.studentId
      },
      copy: { id: loan.bookCopy.id, copyNumber: loan.bookCopy.copyNumber, condition: loan.bookCopy.condition },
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

    return NextResponse.json({ loans: transformedLoans })
  } catch (error) {
    console.error('Failed to fetch loans:', error)
    return NextResponse.json({ error: 'Failed to fetch loans' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canCreate = await hasPermission(userRole, 'library.issue_books')
  if (!canCreate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await request.json()
    const { copyId, borrowerId, dueDate } = body

    // Check book copy availability
    const copy = await prisma.bookCopy.findUnique({ where: { id: copyId }, include: { book: true } })
    if (!copy || copy.status !== 'AVAILABLE') {
      return NextResponse.json({ error: 'Book copy not available' }, { status: 400 })
    }

    // Generate loan number
    const count = await prisma.libraryLoan.count()
    const loanNumber = `LOAN-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`

    const loan = await prisma.libraryLoan.create({
      data: {
        bookCopyId: copyId,
        studentId: borrowerId,
        dueDate: new Date(dueDate),
        issuedById: session.user.id,
        status: 'ACTIVE',
      },
      include: {
        bookCopy: {
          include: {
            book: { select: { id: true, title: true, isbn: true, availableCopies: true } },
          },
        },
        student: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        issuedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    // Update copy status to BORROWED
    await prisma.bookCopy.update({
      where: { id: copyId },
      data: { status: 'BORROWED' },
    })
    // Decrement available copies on book
    await prisma.book.update({
      where: { id: copy.book.id },
      data: { availableCopies: { decrement: 1 } },
    })

    // Transform to match expected response format
    const transformedLoan = {
      ...loan,
      bookId: loan.bookCopy.book.id,
      borrowerId: loan.student.id,
      loanNumber,
      book: { id: loan.bookCopy.book.id, title: loan.bookCopy.book.title, isbn: loan.bookCopy.book.isbn },
      borrower: {
        id: loan.student.id,
        firstName: loan.student.user.firstName,
        lastName: loan.student.user.lastName,
        email: loan.student.user.email,
        studentId: loan.student.studentId
      },
      copy: { id: loan.bookCopy.id, copyNumber: loan.bookCopy.copyNumber, condition: loan.bookCopy.condition, book: { id: loan.bookCopy.book.id, title: loan.bookCopy.book.title, isbn: loan.bookCopy.book.isbn, availableCopies: loan.bookCopy.book.availableCopies } },
      copyId: loan.bookCopy.id,
      dueDate: loan.dueDate.toISOString(),
      loanDate: loan.loanDate.toISOString(),
      returnDate: loan.returnDate?.toISOString() || null,
      fineAmount: Number(loan.fineAmount),
      notes: null,
      issuedBy: { id: loan.issuedBy.id, firstName: loan.issuedBy.firstName, lastName: loan.issuedBy.lastName },
      returnedBy: null,
      createdAt: loan.createdAt.toISOString(),
      updatedAt: loan.updatedAt.toISOString(),
    }

    return NextResponse.json({ loan: transformedLoan }, { status: 201 })
  } catch (error) {
    console.error('Failed to create loan:', error)
    return NextResponse.json({ error: 'Failed to create loan' }, { status: 500 })
  }
}