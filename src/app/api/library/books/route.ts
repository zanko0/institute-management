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
    const books = await prisma.book.findMany({
      include: {
        copies: { select: { id: true, copyNumber: true, condition: true, status: true } },
      },
      orderBy: { title: 'asc' },
    })

    return NextResponse.json({ books })
  } catch (error) {
    console.error('Failed to fetch books:', error)
    return NextResponse.json({ error: 'Failed to fetch books' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canCreate = await hasPermission(userRole, 'library.manage_books')
  if (!canCreate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await request.json()
    const {
      title,
      isbn,
      author,
      publisher,
      publicationYear,
      category,
      totalCopies,
      availableCopies,
      shelfLocation,
      description,
      coverImage,
    } = body

    const book = await prisma.book.create({
      data: {
        title,
        isbn,
        author,
        publisher,
        publicationYear: publicationYear ? parseInt(publicationYear) : null,
        category,
        totalCopies: totalCopies || 1,
        availableCopies: availableCopies ?? (totalCopies || 1),
        shelfLocation,
        description,
        coverImage,
      },
      include: {
        copies: { select: { id: true, copyNumber: true, condition: true, status: true } },
      },
    })

    return NextResponse.json({ book }, { status: 201 })
  } catch (error) {
    console.error('Failed to create book:', error)
    return NextResponse.json({ error: 'Failed to create book' }, { status: 500 })
  }
}