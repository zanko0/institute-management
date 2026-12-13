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

    const canView = await hasPermission(session.user.role as any, 'programmes.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const programme = await prisma.academicProgramme.findUnique({
      where: { id, isActive: true },
      include: {
        department: { select: { name: true, code: true } },
        students: {
          select: {
            id: true,
            studentId: true,
            user: { select: { firstName: true, lastName: true, email: true } }
          }
        },
        courses: {
          select: {
            id: true,
            name: true,
            code: true,
          }
        },
        _count: {
          select: {
            students: true,
            courses: true,
            enrolments: true,
          },
        },
      },
    })

    if (!programme) {
      return NextResponse.json({ error: 'Programme not found' }, { status: 404 })
    }

    return NextResponse.json(programme)
  } catch (error) {
    console.error('Error fetching programme:', error)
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

    const canUpdate = await hasPermission(session.user.role as any, 'programmes.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      code,
      description,
      departmentId,
      durationYears,
      totalCredits,
      isActive,
    } = body

    const existingProgramme = await prisma.academicProgramme.findUnique({
      where: { id, isActive: true },
    })

    if (!existingProgramme) {
      return NextResponse.json({ error: 'Programme not found' }, { status: 404 })
    }

    // Check if code is being changed and if it already exists
    if (code && code !== existingProgramme.code) {
      const codeExists = await prisma.academicProgramme.findUnique({ where: { code } })
      if (codeExists) {
        return NextResponse.json({ error: 'Programme code already exists' }, { status: 400 })
      }
    }

    // Validate department
    if (departmentId) {
      const department = await prisma.department.findUnique({ where: { id: departmentId } })
      if (!department) {
        return NextResponse.json({ error: 'Department not found' }, { status: 404 })
      }
    }

    const programme = await prisma.academicProgramme.update({
      where: { id },
      data: {
        name,
        code,
        description,
        departmentId,
        durationYears,
        totalCredits,
        isActive,
      },
      include: {
        department: { select: { name: true, code: true } },
        _count: {
          select: {
            students: true,
            courses: true,
            enrolments: true,
          },
        },
      },
    })

    return NextResponse.json(programme)
  } catch (error) {
    console.error('Error updating programme:', error)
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

    const canDelete = await hasPermission(session.user.role as any, 'programmes.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existingProgramme = await prisma.academicProgramme.findUnique({
      where: { id, isActive: true },
      include: {
        _count: {
          select: {
            students: true,
            courses: true,
            enrolments: true,
          },
        },
      },
    })

    if (!existingProgramme) {
      return NextResponse.json({ error: 'Programme not found' }, { status: 404 })
    }

    // Check for referential integrity
    if (
      existingProgramme._count.students > 0 ||
      existingProgramme._count.courses > 0 ||
      existingProgramme._count.enrolments > 0
    ) {
      return NextResponse.json(
        { error: 'Cannot delete programme with active students, courses, or enrollments' },
        { status: 400 }
      )
    }

    await prisma.academicProgramme.update({
      where: { id },
      data: { isActive: false },
    })

    return NextResponse.json({ message: 'Programme deleted successfully' })
  } catch (error) {
    console.error('Error deleting programme:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}