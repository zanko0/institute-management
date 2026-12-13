import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canView = await hasPermission(userRole, 'finance.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const category = await prisma.feeCategory.findUnique({
      where: { id },
      include: {
        invoices: {
          include: {
            student: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
          },
          take: 20,
        },
        _count: { select: { invoices: true } },
      },
    })

    if (!category) {
      return NextResponse.json({ error: 'Fee category not found' }, { status: 404 })
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error fetching fee category:', error)
    return NextResponse.json({ error: 'Failed to fetch fee category' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canUpdate = await hasPermission(userRole, 'finance.create_invoices')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { name, code, description, isRecurring, isActive } = body

    const existing = await prisma.feeCategory.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Fee category not found' }, { status: 404 })
    }

    if (code && code !== existing.code) {
      const codeExists = await prisma.feeCategory.findUnique({ where: { code } })
      if (codeExists) {
        return NextResponse.json({ error: 'Fee category with this code already exists' }, { status: 409 })
      }
    }

    const category = await prisma.feeCategory.update({
      where: { id },
      data: { name, code, description, isRecurring, isActive },
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error updating fee category:', error)
    return NextResponse.json({ error: 'Failed to update fee category' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canDelete = await hasPermission(userRole, 'finance.create_invoices')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await prisma.feeCategory.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Fee category not found' }, { status: 404 })
    }

    const invoiceCount = await prisma.invoice.count({ where: { feeCategoryId: id } })
    if (invoiceCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete fee category with existing invoices' },
        { status: 409 }
      )
    }

    await prisma.feeCategory.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting fee category:', error)
    return NextResponse.json({ error: 'Failed to delete fee category' }, { status: 500 })
  }
}