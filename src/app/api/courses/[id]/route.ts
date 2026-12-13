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

    const canView = await hasPermission(session.user.role, 'courses.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const course = await prisma.course.findUnique({
      where: { id, isActive: true },
      include: {
        department: { select: { name: true, code: true } },
        academicYear: { select: { name: true, startDate: true, endDate: true } },
        teacher: {
          select: {
            teacherId: true,
            user: { select: { firstName: true, lastName: true, email: true } }
          }
        },
        enrolments: {
          include: {
            student: {
              select: {
                studentId: true,
                user: { select: { firstName: true, lastName: true, email: true } }
              }
            }
          }
        },
        _count: {
          select: {
            enrolments: true,
            timetables: true,
            examinations: true,
            results: true,
          },
        },
      },
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    return NextResponse.json(course)
  } catch (error) {
    console.error('Error fetching course:', error)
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

    const canUpdate = await hasPermission(session.user.role, 'courses.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      code,
      description,
      credits,
      departmentId,
      teacherId,
      academicYearId,
      semesterId,
      isActive,
    } = body

    const existingCourse = await prisma.course.findUnique({
      where: { id, isActive: true },
    })

    if (!existingCourse) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Check if code is being changed and if it already exists
    if (code && code !== existingCourse.code) {
      const codeExists = await prisma.course.findUnique({ where: { code } })
      if (codeExists) {
        return NextResponse.json({ error: 'Course code already exists' }, { status: 400 })
      }
    }

    // Validate department
    if (departmentId) {
      const department = await prisma.department.findUnique({ where: { id: departmentId } })
      if (!department) {
        return NextResponse.json({ error: 'Department not found' }, { status: 404 })
      }
    }

    // Validate academic term
    if (academicYearId) {
      const term = await prisma.academicYear.findUnique({ where: { id: academicYearId } })
      if (!term) {
        return NextResponse.json({ error: 'Academic term not found' }, { status: 404 })
      }
    }

    // Validate teacher
    if (teacherId) {
      const teacher = await prisma.teacher.findUnique({ where: { id: teacherId } })
      if (!teacher) {
        return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
      }
    }

    const course = await prisma.course.update({
      where: { id },
      data: {
        name,
        code,
        description,
        credits,
        departmentId,
        teacherId,
        academicYearId,
        semesterId,
        isActive,
      },
      include: {
        department: { select: { name: true, code: true } },
        academicYear: { select: { name: true, startDate: true, endDate: true } },
        teacher: {
          select: {
            teacherId: true,
            user: { select: { firstName: true, lastName: true } }
          }
        },
        _count: {
          select: {
            enrolments: true,
            timetables: true,
            examinations: true,
            results: true,
          },
        },
      },
    })

    return NextResponse.json(course)
  } catch (error) {
    console.error('Error updating course:', error)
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

    const canDelete = await hasPermission(session.user.role, 'courses.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existingCourse = await prisma.course.findUnique({
      where: { id, isActive: true },
      include: {
        _count: {
          select: {
            enrolments: true,
            timetables: true,
            examinations: true,
            results: true,
          },
        },
      },
    })

    if (!existingCourse) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Check for referential integrity
    if (
      existingCourse._count.enrolments > 0 ||
      existingCourse._count.timetables > 0 ||
      existingCourse._count.examinations > 0 ||
      existingCourse._count.results > 0
    ) {
      return NextResponse.json(
        { error: 'Cannot delete course with active enrolments, timetables, examinations, or results' },
        { status: 400 }
      )
    }

    await prisma.course.update({
      where: { id },
      data: { isActive: false },
    })

    return NextResponse.json({ message: 'Course deleted successfully' })
  } catch (error) {
    console.error('Error deleting course:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}