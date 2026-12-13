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
    const category = await prisma.book.findUnique({
      where: { id },
      include: {
        copies: { select: { id: true, copyNumber: true, condition: true, status: true } },
      },
    })

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    return NextResponse.json({ category })
  } catch (error) {
    console.error('Failed to fetch category:', error)
    return NextResponse.json({ error: 'Failed to fetch category' }, { status: 500 })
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
    const { name, description } = body

    // Category is now a string field in Book model, not a separate model
    // This endpoint is now deprecated - categories are just strings
    return NextResponse.json({ error: 'Categories are now string fields on books. Edit the book directly.' }, { status: 400 })
  } catch (error) {
    console.error('Failed to update category:', error)
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 })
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
    // Categories are now string fields on books, not a separate model
    return NextResponse.json({ error: 'Categories are now string fields on books. Edit the book directly.' }, { status: 400 })
  } catch (error) {
    console.error('Failed to delete category:', error)
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 })
  }
}