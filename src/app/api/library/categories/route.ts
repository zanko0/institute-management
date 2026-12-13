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
    // Categories are now string fields on Book model - get unique categories with book counts
    const books = await prisma.book.findMany({
      select: { category: true },
    })

    const categoryMap = new Map<string, number>()
    books.forEach(book => {
      const cat = book.category || 'Uncategorized'
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1)
    })

    const categories = Array.from(categoryMap.entries())
      .map(([name, count]) => ({ id: name, name, _count: { books: count } }))
      .sort((a, b) => a.name.localeCompare(b.name))

    return NextResponse.json({ categories })
  } catch (error) {
    console.error('Failed to fetch categories:', error)
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canCreate = await hasPermission(userRole, 'library.manage_books')
  if (!canCreate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Categories are now string fields on Book model, not a separate model
  // No need to create categories separately - just use them when creating books
  return NextResponse.json({
    message: 'Categories are now string fields on books. Just use the category name when creating/editing books.'
  }, { status: 200 })
}