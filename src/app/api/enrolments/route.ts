import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role, 'enrolments.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const academicYearId = searchParams.get('academicYearId') || ''
    const semesterId = searchParams.get('semesterId') || ''
    const programmeId = searchParams.get('programmeId') || ''
    const studentId = searchParams.get('studentId') || ''
    const courseId = searchParams.get('courseId') || ''

    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
      where.OR = [
        { student: { user: { firstName: { contains: search, mode: 'insensitive' } } } },
        { student: { user: { lastName: { contains: search, mode: 'insensitive' } } } },
        { student: { studentId: { contains: search, mode: 'insensitive' } } },
        { course: { name: { contains: search, mode: 'insensitive' } } },
        { course: { code: { contains: search, mode: 'insensitive' } } },
        { programme: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (academicYearId) {
      where.academicYearId = academicYearId
    }

    if (semesterId) {
      where.semesterId = semesterId
    }

    if (programmeId) {
      where.programmeId = programmeId
    }

    if (studentId) {
      where.studentId = studentId
    }

    if (courseId) {
      where.courseId = courseId
    }

    const [enrolments, total] = await Promise.all([
      prisma.enrolment.findMany({
        where,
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
        orderBy: { enrolledAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.enrolment.count({ where }),
    ])

    return NextResponse.json({
      enrolments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching enrolments:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canCreate = await hasPermission(session.user.role, 'enrolments.create')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      studentId,
      courseId,
      academicYearId,
      semesterId,
      programmeId,
      status = 'ACTIVE',
    } = body

    // Validate required fields
    if (!studentId || !courseId || !academicYearId || !semesterId || !programmeId) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 400 })
    }

    // Check if course exists
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 400 })
    }

    // Check if academic year exists
    const academicYear = await prisma.academicYear.findUnique({
      where: { id: academicYearId },
    })

    if (!academicYear) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 400 })
    }

    // Check if semester exists
    const semester = await prisma.semester.findUnique({
      where: { id: semesterId },
    })

    if (!semester) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 400 })
    }

    // Check if programme exists
    const programme = await prisma.academicProgramme.findUnique({
      where: { id: programmeId },
    })

    if (!programme) {
      return NextResponse.json({ error: 'Programme not found' }, { status: 400 })
    }

    // Check if student is already enrolled in this course for this academic year/semester
    const existingEnrolment = await prisma.enrolment.findUnique({
      where: {
        studentId_courseId_academicYearId_semesterId: {
          studentId,
          courseId,
          academicYearId,
          semesterId,
        },
      },
    })

    if (existingEnrolment) {
      return NextResponse.json(
        { error: 'Student is already enrolled in this course for the selected academic year and semester' },
        { status: 400 }
      )
    }

    // Check if course belongs to the same academic year and semester
    if (course.academicYearId !== academicYearId || course.semesterId !== semesterId) {
      return NextResponse.json(
        { error: 'Course does not belong to the selected academic year and semester' },
        { status: 400 }
      )
    }

    // Check if course has available capacity
    const currentEnrolmentCount = await prisma.enrolment.count({
      where: {
        courseId,
        status: 'ACTIVE',
      },
    })

    if (currentEnrolmentCount >= course.maxEnrolment) {
      return NextResponse.json(
        { error: 'Course has reached maximum enrolment capacity' },
        { status: 400 }
      )
    }

    const enrolment = await prisma.enrolment.create({
      data: {
        studentId,
        courseId,
        academicYearId,
        semesterId,
        programmeId,
        status,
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

    return NextResponse.json(enrolment, { status: 201 })
  } catch (error) {
    console.error('Error creating enrolment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}