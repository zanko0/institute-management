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
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role as UserRole, 'examinations.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const examination = await prisma.examination.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true,
            credits: true,
            teacher: {
              select: {
                id: true,
                employeeId: true,
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                    email: true,
                  },
                },
              },
            },
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        academicYear: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
          },
        },
        semester: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
          },
        },
        teacher: {
          select: {
            id: true,
            employeeId: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: {
            results: true,
          },
        },
      },
    })

    if (!examination) {
      return NextResponse.json({ error: 'Examination not found' }, { status: 404 })
    }

    return NextResponse.json(examination)
  } catch (error) {
    console.error('Error fetching examination:', error)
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

    const canUpdate = await hasPermission(session.user.role as UserRole, 'examinations.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      courseId,
      academicYearId,
      semesterId,
      examType,
      examDate,
      maxMarks,
      durationMinutes,
      teacherId,
      instructions,
      status,
    } = body

    const existingExamination = await prisma.examination.findUnique({
      where: { id },
    })

    if (!existingExamination) {
      return NextResponse.json({ error: 'Examination not found' }, { status: 404 })
    }

    // Validate course if being changed
    if (courseId && courseId !== existingExamination.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      })
      if (!course) {
        return NextResponse.json({ error: 'Course not found' }, { status: 400 })
      }
    }

    // Validate academic year if being changed
    if (academicYearId && academicYearId !== existingExamination.academicYearId) {
      const academicYear = await prisma.academicYear.findUnique({
        where: { id: academicYearId },
      })
      if (!academicYear) {
        return NextResponse.json({ error: 'Academic year not found' }, { status: 400 })
      }
    }

    // Validate semester if being changed
    if (semesterId && semesterId !== existingExamination.semesterId) {
      const semester = await prisma.semester.findUnique({
        where: { id: semesterId },
      })
      if (!semester) {
        return NextResponse.json({ error: 'Semester not found' }, { status: 400 })
      }
    }

    // Validate teacher if being changed
    if (teacherId && teacherId !== existingExamination.teacherId) {
      const teacher = await prisma.teacher.findUnique({
        where: { id: teacherId },
      })
      if (!teacher) {
        return NextResponse.json({ error: 'Teacher not found' }, { status: 400 })
      }
    }

    // If course, academicYear, or semester changed, validate they match
    const targetCourseId = courseId || existingExamination.courseId
    const targetAcademicYearId = academicYearId || existingExamination.academicYearId
    const targetSemesterId = semesterId || existingExamination.semesterId

    if (courseId || academicYearId || semesterId) {
      const course = await prisma.course.findUnique({
        where: { id: targetCourseId },
      })

      if (course && (course.academicYearId !== targetAcademicYearId || course.semesterId !== targetSemesterId)) {
        return NextResponse.json(
          { error: 'Course does not belong to the selected academic year and semester' },
          { status: 400 }
        )
      }
    }

    const examination = await prisma.examination.update({
      where: { id },
      data: {
        name,
        courseId,
        academicYearId,
        semesterId,
        examType,
        examDate: examDate ? new Date(examDate) : undefined,
        maxMarks,
        durationMinutes,
        teacherId,
        instructions,
        status,
      },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        academicYear: {
          select: {
            id: true,
            name: true,
          },
        },
        semester: {
          select: {
            id: true,
            name: true,
          },
        },
        teacher: {
          select: {
            id: true,
            employeeId: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json(examination)
  } catch (error) {
    console.error('Error updating examination:', error)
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

    const canDelete = await hasPermission(session.user.role as UserRole, 'examinations.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existingExamination = await prisma.examination.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            results: true,
          },
        },
      },
    })

    if (!existingExamination) {
      return NextResponse.json({ error: 'Examination not found' }, { status: 404 })
    }

    // Check for referential integrity
    if (existingExamination._count.results > 0) {
      return NextResponse.json(
        { error: 'Cannot delete examination with associated results' },
        { status: 400 }
      )
    }

    await prisma.examination.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Examination deleted successfully' })
  } catch (error) {
    console.error('Error deleting examination:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}