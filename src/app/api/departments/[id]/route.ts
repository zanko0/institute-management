import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { UserRole } from '@prisma/client'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!hasPermission(session.user.role as UserRole, 'departments.update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { code, name, description, isActive, headId } = body

    // Check if department exists
    const existing = await prisma.department.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 })
    }

    // Check if code already exists (if changing code)
    if (code && code.toUpperCase() !== existing.code) {
      const codeExists = await prisma.department.findUnique({
        where: { code: code.toUpperCase() },
      })

      if (codeExists) {
        return NextResponse.json({ error: 'Department code already exists' }, { status: 400 })
      }
    }

    const department = await prisma.department.update({
      where: { id },
      data: {
        code: code?.toUpperCase(),
        name,
        description,
        isActive,
        headId: headId || null,
      },
      include: {
        head: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entityType: 'Department',
        entityId: department.id,
        oldValues: existing,
        newValues: department,
      },
    })

    return NextResponse.json(department)
  } catch (error) {
    console.error('Error updating department:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!hasPermission(session.user.role as UserRole, 'departments.delete')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    // Check if department exists
    const existing = await prisma.department.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            programmes: true,
            teachers: true,
            students: true,
            courses: true,
          },
        },
      },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 })
    }

    // Prevent deletion if department has related records
    if (
      existing._count.programmes > 0 ||
      existing._count.teachers > 0 ||
      existing._count.students > 0 ||
      existing._count.courses > 0
    ) {
      return NextResponse.json(
        { error: 'Cannot delete department with associated records' },
        { status: 400 }
      )
    }

    await prisma.department.delete({
      where: { id },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entityType: 'Department',
        entityId: id,
        oldValues: existing,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting department:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}