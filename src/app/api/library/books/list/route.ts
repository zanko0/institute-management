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
      select: {
        id: true,
        title: true,
        isbn: true,
        availableCopies: true,
        totalCopies: true,
      },
      orderBy: { title: 'asc' },
    })

    return NextResponse.json({ books })
  } catch (error) {
    console.error('Failed to fetch books list:', error)
    return NextResponse.json({ error: 'Failed to fetch books list' }, { status: 500 })
  }
}