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
    const copies = await prisma.bookCopy.findMany({
      include: {
        book: { select: { id: true, title: true, isbn: true, availableCopies: true, totalCopies: true } },
        loans: {
          where: { status: 'ACTIVE' },
          include: {
            student: {
              include: {
                user: { select: { id: true, firstName: true, lastName: true } }
              }
            },
          },
          take: 1,
        },
      },
      orderBy: [{ book: { title: 'asc' } }, { copyNumber: 'asc' }],
    })

    return NextResponse.json({ copies })
  } catch (error) {
    console.error('Failed to fetch copies list:', error)
    return NextResponse.json({ error: 'Failed to fetch copies list' }, { status: 500 })
  }
}