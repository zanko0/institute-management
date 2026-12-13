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
    const canView = await hasPermission(userRole, 'attendance.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const record = await prisma.attendance.findUnique({
      where: { id },
      include: {
        student: {
          include: { user: { select: { firstName: true, lastName: true, email: true } } },
        },
        classSession: {
          include: {
            timetable: {
              include: {
                course: { select: { id: true, name: true, code: true } },
                teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
              },
            },
          },
        },
        course: { select: { id: true, name: true, code: true } },
        teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
        markedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    if (!record) {
      return NextResponse.json({ error: 'Attendance record not found' }, { status: 404 })
    }

    return NextResponse.json(record)
  } catch (error) {
    console.error('Error fetching attendance record:', error)
    return NextResponse.json({ error: 'Failed to fetch attendance record' }, { status: 500 })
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
    const canUpdate = await hasPermission(userRole, 'attendance.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { status, notes } = body

    const existing = await prisma.attendance.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Attendance record not found' }, { status: 404 })
    }

    // If teacher, verify they own this session
    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher && existing.teacherId !== teacher.id) {
        return NextResponse.json({ error: 'Not authorized for this record' }, { status: 403 })
      }
    }

    const record = await prisma.attendance.update({
      where: { id },
      data: {
        status: status || existing.status,
        notes: notes !== undefined ? notes : existing.notes,
      },
      include: {
        student: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
        classSession: {
          include: {
            timetable: {
              include: {
                course: { select: { id: true, name: true, code: true } },
                teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
              },
            },
          },
        },
        course: { select: { id: true, name: true, code: true } },
        teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
        markedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    return NextResponse.json(record)
  } catch (error) {
    console.error('Error updating attendance:', error)
    return NextResponse.json({ error: 'Failed to update attendance' }, { status: 500 })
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
    const canDelete = await hasPermission(userRole, 'attendance.update')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await prisma.attendance.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Attendance record not found' }, { status: 404 })
    }

    // If teacher, verify they own this session
    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher && existing.teacherId !== teacher.id) {
        return NextResponse.json({ error: 'Not authorized for this record' }, { status: 403 })
      }
    }

    await prisma.attendance.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting attendance:', error)
    return NextResponse.json({ error: 'Failed to delete attendance' }, { status: 500 })
  }
}