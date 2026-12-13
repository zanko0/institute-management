import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canRead = await hasPermission(userRole, 'library.read')
  if (!canRead) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params
    const loan = await prisma.libraryLoan.findUnique({
      where: { id },
      include: {
        bookCopy: {
          include: {
            book: { select: { id: true, title: true, isbn: true } },
          },
        },
        student: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } }
          }
        },
        issuedBy: { select: { id: true, firstName: true, lastName: true } },
        returnedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 })
    }

    // Transform to match expected response format
    const transformedLoan = {
      ...loan,
      book: loan.bookCopy?.book || null,
      borrower: loan.student || null,
      copy: loan.bookCopy ? { id: loan.bookCopy.id, copyNumber: loan.bookCopy.copyNumber, condition: loan.bookCopy.condition } : null,
    }

    return NextResponse.json({ loan: transformedLoan })
  } catch (error) {
    console.error('Failed to fetch loan:', error)
    return NextResponse.json({ error: 'Failed to fetch loan' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canUpdate = await hasPermission(userRole, 'library.issue_books')
  if (!canUpdate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json()
    const { status, returnDate, fineAmount, notes } = body

    // Get current loan to check status transition
    const currentLoan = await prisma.libraryLoan.findUnique({
      where: { id },
      include: { bookCopy: { include: { book: true } } },
    })

    if (!currentLoan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (status) updateData.status = status
    if (returnDate) updateData.returnDate = new Date(returnDate)
    if (fineAmount !== undefined) updateData.fineAmount = fineAmount

    // Handle book copy count changes on status transitions
    if (status === 'RETURNED' && currentLoan.status !== 'RETURNED') {
      updateData.returnedById = session.user.id
      updateData.returnDate = new Date()
      // Update copy status to AVAILABLE
      await prisma.bookCopy.update({
        where: { id: currentLoan.bookCopyId },
        data: { status: 'AVAILABLE' },
      })
      // Increment available copies on book
      await prisma.book.update({
        where: { id: currentLoan.bookCopy.book.id },
        data: { availableCopies: { increment: 1 } },
      })
    } else if (status === 'ACTIVE' && currentLoan.status === 'RETURNED') {
      // Reopening a returned loan - check if copy is available
      const copy = await prisma.bookCopy.findUnique({ where: { id: currentLoan.bookCopyId } })
      if (!copy || copy.status !== 'AVAILABLE') {
        return NextResponse.json({ error: 'Book copy not available for re-loan' }, { status: 400 })
      }
      updateData.returnedById = null
      updateData.returnDate = null
      // Update copy status to BORROWED
      await prisma.bookCopy.update({
        where: { id: currentLoan.bookCopyId },
        data: { status: 'BORROWED' },
      })
      // Decrement available copies on book
      await prisma.book.update({
        where: { id: currentLoan.bookCopy.book.id },
        data: { availableCopies: { decrement: 1 } },
      })
    } else if (status === 'LOST' && currentLoan.status !== 'LOST') {
      // Mark as lost - don't return the copy
      updateData.returnedById = session.user.id
      updateData.returnDate = new Date()
      // Update copy status to LOST
      await prisma.bookCopy.update({
        where: { id: currentLoan.bookCopyId },
        data: { status: 'LOST' },
      })
      // Decrement available copies on book
      await prisma.book.update({
        where: { id: currentLoan.bookCopy.book.id },
        data: { availableCopies: { decrement: 1 } },
      })
    }

    const loan = await prisma.libraryLoan.update({
      where: { id },
      data: updateData,
      include: {
        bookCopy: {
          include: {
            book: { select: { id: true, title: true, isbn: true } },
          },
        },
        student: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } }
          }
        },
        issuedBy: { select: { id: true, firstName: true, lastName: true } },
        returnedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    // Transform to match expected response format
    const transformedLoan = {
      ...loan,
      book: loan.bookCopy?.book || null,
      borrower: loan.student || null,
      copy: loan.bookCopy ? { id: loan.bookCopy.id, copyNumber: loan.bookCopy.copyNumber, condition: loan.bookCopy.condition } : null,
    }

    return NextResponse.json({ loan: transformedLoan })
  } catch (error) {
    console.error('Failed to update loan:', error)
    return NextResponse.json({ error: 'Failed to update loan' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canDelete = await hasPermission(userRole, 'library.issue_books')
  if (!canDelete) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params

    // Get loan first to restore book copies if needed
    const loan = await prisma.libraryLoan.findUnique({
      where: { id },
      include: { bookCopy: { include: { book: true } } },
    })

    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 })
    }

    // If loan is active, restore the book copy
    if (loan.status === 'ACTIVE') {
      await prisma.bookCopy.update({
        where: { id: loan.bookCopyId },
        data: { status: 'AVAILABLE' },
      })
      await prisma.book.update({
        where: { id: loan.bookCopy.book.id },
        data: { availableCopies: { increment: 1 } },
      })
    }

    await prisma.libraryLoan.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete loan:', error)
    return NextResponse.json({ error: 'Failed to delete loan' }, { status: 500 })
  }
}