import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role, 'teachers.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const teacher = await prisma.teacher.findUnique({
      where: { id, employmentStatus: 'ACTIVE' },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        },
        department: {
          select: {
            name: true,
            code: true,
          },
        },
        courses: {
          select: {
            id: true,
            name: true,
            code: true,
            academicYear: {
              select: { name: true },
            },
          },
        },
        _count: {
          select: {
            courses: true,
            timetables: true,
            examinations: true,
          },
        },
      },
    })

    if (!teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
    }

    return NextResponse.json(teacher)
  } catch (error) {
    console.error('Error fetching teacher:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canUpdate = await hasPermission(session.user.role, 'teachers.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      firstName,
      lastName,
      email,
      phone,
      employeeId,
      departmentId,
      specialization,
      qualifications,
      hireDate,
      employmentStatus,
    } = body

    // Check if teacher exists
    const existingTeacher = await prisma.teacher.findUnique({
      where: { id, employmentStatus: 'ACTIVE' },
      include: { user: true },
    })

    if (!existingTeacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
    }

    // Check if email is being changed and if it already exists
    if (email && email !== existingTeacher.user.email) {
      const emailExists = await prisma.user.findUnique({ where: { email } })
      if (emailExists) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
      }
    }

    // Check if employee ID is being changed and if it already exists
    if (employeeId && employeeId !== existingTeacher.employeeId) {
      const employeeExists = await prisma.teacher.findUnique({ where: { employeeId } })
      if (employeeExists) {
        return NextResponse.json({ error: 'Employee ID already exists' }, { status: 400 })
      }
    }

    // Check if department exists
    if (departmentId) {
      const department = await prisma.department.findUnique({ where: { id: departmentId } })
      if (!department) {
        return NextResponse.json({ error: 'Department not found' }, { status: 404 })
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update user
      await tx.user.update({
        where: { id: existingTeacher.userId },
        data: {
          firstName,
          lastName,
          email,
          phone,
        },
      })

      // Update teacher
      const teacher = await tx.teacher.update({
        where: { id },
        data: {
          employeeId,
          departmentId,
          specialization,
          qualifications,
          hireDate: hireDate ? new Date(hireDate) : undefined,
          employmentStatus,
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          department: {
            select: {
              name: true,
              code: true,
            },
          },
        },
      })

      return teacher
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error updating teacher:', error)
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

    const canDelete = await hasPermission(session.user.role, 'teachers.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    // Check if teacher exists
    const existingTeacher = await prisma.teacher.findUnique({
      where: { id, employmentStatus: 'ACTIVE' },
      include: {
        _count: {
          select: {
            courses: true,
            timetables: true,
            examinations: true,
          },
        },
      },
    })

    if (!existingTeacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
    }

    // Check for referential integrity
    if (existingTeacher._count.courses > 0 || existingTeacher._count.timetables > 0 || existingTeacher._count.examinations > 0) {
      return NextResponse.json(
        { error: 'Cannot delete teacher with active courses, timetables, or examinations' },
        { status: 400 }
      )
    }

    await prisma.$transaction(async (tx) => {
      // Soft delete teacher
      await tx.teacher.update({
        where: { id },
        data: { employmentStatus: 'TERMINATED' },
      })

      // Soft delete user
      await tx.user.update({
        where: { id: existingTeacher.userId },
        data: { status: 'INACTIVE' },
      })
    })

    return NextResponse.json({ message: 'Teacher deleted successfully' })
  } catch (error) {
    console.error('Error deleting teacher:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}