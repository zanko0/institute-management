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

    const canView = await hasPermission(session.user.role, 'enrolments.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const enrolment = await prisma.enrolment.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            department: {
              select: {
                id: true,
                name: true,
              },
            },
            programme: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true,
            credits: true,
            teacher: {
              select: {
                id: true,
                teacherId: true,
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
        programme: {
          select: {
            id: true,
            name: true,
            code: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    })

    if (!enrolment) {
      return NextResponse.json({ error: 'Enrolment not found' }, { status: 404 })
    }

    return NextResponse.json(enrolment)
  } catch (error) {
    console.error('Error fetching enrolment:', error)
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

    const canUpdate = await hasPermission(session.user.role, 'enrolments.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      studentId,
      courseId,
      academicYearId,
      semesterId,
      programmeId,
      status,
      grade,
    } = body

    const existingEnrolment = await prisma.enrolment.findUnique({
      where: { id },
    })

    if (!existingEnrolment) {
      return NextResponse.json({ error: 'Enrolment not found' }, { status: 404 })
    }

    // Validate student if being changed
    if (studentId && studentId !== existingEnrolment.studentId) {
      const student = await prisma.student.findUnique({
        where: { id: studentId },
      })
      if (!student) {
        return NextResponse.json({ error: 'Student not found' }, { status: 400 })
      }
    }

    // Validate course if being changed
    if (courseId && courseId !== existingEnrolment.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
      })
      if (!course) {
        return NextResponse.json({ error: 'Course not found' }, { status: 400 })
      }
    }

    // Validate academic year if being changed
    if (academicYearId && academicYearId !== existingEnrolment.academicYearId) {
      const academicYear = await prisma.academicYear.findUnique({
        where: { id: academicYearId },
      })
      if (!academicYear) {
        return NextResponse.json({ error: 'Academic year not found' }, { status: 400 })
      }
    }

    // Validate semester if being changed
    if (semesterId && semesterId !== existingEnrolment.semesterId) {
      const semester = await prisma.semester.findUnique({
        where: { id: semesterId },
      })
      if (!semester) {
        return NextResponse.json({ error: 'Semester not found' }, { status: 400 })
      }
    }

    // Validate programme if being changed
    if (programmeId && programmeId !== existingEnrolment.programmeId) {
      const programme = await prisma.academicProgramme.findUnique({
        where: { id: programmeId },
      })
      if (!programme) {
        return NextResponse.json({ error: 'Programme not found' }, { status: 400 })
      }
    }

    // Check for duplicate enrolment if student, course, academicYear, or semester changed
    const targetStudentId = studentId || existingEnrolment.studentId
    const targetCourseId = courseId || existingEnrolment.courseId
    const targetAcademicYearId = academicYearId || existingEnrolment.academicYearId
    const targetSemesterId = semesterId || existingEnrolment.semesterId

    if (
      studentId ||
      courseId ||
      academicYearId ||
      semesterId
    ) {
      const duplicateEnrolment = await prisma.enrolment.findUnique({
        where: {
          studentId_courseId_academicYearId_semesterId: {
            studentId: targetStudentId,
            courseId: targetCourseId,
            academicYearId: targetAcademicYearId,
            semesterId: targetSemesterId,
          },
        },
      })

      if (duplicateEnrolment && duplicateEnrolment.id !== id) {
        return NextResponse.json(
          { error: 'Student is already enrolled in this course for the selected academic year and semester' },
          { status: 400 }
        )
      }
    }

    // If course, academicYear, or semester changed, validate they match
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

    // If status changed to ACTIVE, check capacity
    if (status === 'ACTIVE' && existingEnrolment.status !== 'ACTIVE') {
      const course = await prisma.course.findUnique({
        where: { id: targetCourseId },
      })

      if (course) {
        const currentEnrolmentCount = await prisma.enrolment.count({
          where: {
            courseId: targetCourseId,
            status: 'ACTIVE',
          },
        })

        if (currentEnrolmentCount >= course.maxEnrolment) {
          return NextResponse.json(
            { error: 'Course has reached maximum enrolment capacity' },
            { status: 400 }
          )
        }
      }
    }

    const enrolment = await prisma.enrolment.update({
      where: { id },
      data: {
        studentId,
        courseId,
        academicYearId,
        semesterId,
        programmeId,
        status,
        grade,
      },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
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
        programme: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    })

    return NextResponse.json(enrolment)
  } catch (error) {
    console.error('Error updating enrolment:', error)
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

    const canDelete = await hasPermission(session.user.role, 'enrolments.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existingEnrolment = await prisma.enrolment.findUnique({
      where: { id },
    })

    if (!existingEnrolment) {
      return NextResponse.json({ error: 'Enrolment not found' }, { status: 404 })
    }

    await prisma.enrolment.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Enrolment deleted successfully' })
  } catch (error) {
    console.error('Error deleting enrolment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}