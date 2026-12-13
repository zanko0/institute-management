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
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        copies: {
          include: {
            loans: {
              include: {
                student: {
                  include: {
                    user: { select: { id: true, firstName: true, lastName: true } }
                  }
                },
                issuedBy: { select: { id: true, firstName: true, lastName: true } },
                returnedBy: { select: { id: true, firstName: true, lastName: true } },
              },
              orderBy: { loanDate: 'desc' },
              take: 10,
            },
          },
        },
      },
    })

    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    return NextResponse.json({ book })
  } catch (error) {
    console.error('Failed to fetch book:', error)
    return NextResponse.json({ error: 'Failed to fetch book' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canUpdate = await hasPermission(userRole, 'library.manage_books')
  if (!canUpdate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json()
    const {
      title,
      isbn,
      author,
      publisher,
      publicationYear,
      category,
      edition,
      totalCopies,
      availableCopies,
      shelfLocation,
      description,
      coverImage,
    } = body

    const updateData: Record<string, unknown> = {}
    if (title) updateData.title = title
    if (isbn) updateData.isbn = isbn
    if (author) updateData.author = author
    if (publisher) updateData.publisher = publisher
    if (publicationYear) updateData.publicationYear = parseInt(publicationYear)
    if (category) updateData.category = category
    if (edition) updateData.edition = edition
    if (totalCopies !== undefined) updateData.totalCopies = totalCopies
    if (availableCopies !== undefined) updateData.availableCopies = availableCopies
    if (shelfLocation) updateData.shelfLocation = shelfLocation
    if (description !== undefined) updateData.description = description
    if (coverImage) updateData.coverImage = coverImage

    const book = await prisma.book.update({
      where: { id },
      data: updateData,
      include: {
        copies: { select: { id: true, copyNumber: true, condition: true, status: true } },
      },
    })

    return NextResponse.json({ book })
  } catch (error) {
    console.error('Failed to update book:', error)
    return NextResponse.json({ error: 'Failed to update book' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canDelete = await hasPermission(userRole, 'library.manage_books')
  if (!canDelete) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params

    // Check if book has active loans
    const book = await prisma.book.findUnique({
      where: { id },
      include: { copies: { include: { loans: { where: { status: 'ACTIVE' } } } } },
    })

    if (!book) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    }

    const activeLoans = book.copies.flatMap(c => c.loans).length
    if (activeLoans > 0) {
      return NextResponse.json({ error: 'Cannot delete book with active loans' }, { status: 400 })
    }

    await prisma.book.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete book:', error)
    return NextResponse.json({ error: 'Failed to delete book' }, { status: 500 })
  }
}