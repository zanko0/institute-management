import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role, 'examinations.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const examType = searchParams.get('examType') || ''
    const academicYearId = searchParams.get('academicYearId') || ''
    const semesterId = searchParams.get('semesterId') || ''
    const courseId = searchParams.get('courseId') || ''
    const teacherId = searchParams.get('teacherId') || ''

    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { course: { name: { contains: search, mode: 'insensitive' } } },
        { course: { code: { contains: search, mode: 'insensitive' } } },
        { teacher: { user: { firstName: { contains: search, mode: 'insensitive' } } } },
        { teacher: { user: { lastName: { contains: search, mode: 'insensitive' } } } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (examType) {
      where.examType = examType
    }

    if (academicYearId) {
      where.academicYearId = academicYearId
    }

    if (semesterId) {
      where.semesterId = semesterId
    }

    if (courseId) {
      where.courseId = courseId
    }

    if (teacherId) {
      where.teacherId = teacherId
    }

    const [examinations, total] = await Promise.all([
      prisma.examination.findMany({
        where,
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
          _count: {
            select: {
              results: true,
            },
          },
        },
        orderBy: { examDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.examination.count({ where }),
    ])

    return NextResponse.json({
      examinations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching examinations:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canCreate = await hasPermission(session.user.role, 'examinations.create')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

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
      status = 'DRAFT',
    } = body

    // Validate required fields
    if (!name || !courseId || !academicYearId || !semesterId || !examType || !examDate || !maxMarks || !durationMinutes || !teacherId) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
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

    // Check if teacher exists
    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    })

    if (!teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 400 })
    }

    // Validate course belongs to the academic year and semester
    if (course.academicYearId !== academicYearId || course.semesterId !== semesterId) {
      return NextResponse.json(
        { error: 'Course does not belong to the selected academic year and semester' },
        { status: 400 }
      )
    }

    // Generate exam code
      const examCount = await prisma.examination.count()
      const code = `EXAM-${String(examCount + 1).padStart(6, '0')}`

      const examination = await prisma.examination.create({
      data: {
        name,
        code,
        courseId,
        academicYearId,
        semesterId,
        examType,
        examDate: new Date(examDate),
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

    return NextResponse.json(examination, { status: 201 })
  } catch (error) {
    console.error('Error creating examination:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}