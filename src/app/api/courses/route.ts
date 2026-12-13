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

    const canView = await hasPermission(session.user.role, 'courses.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const departmentId = searchParams.get('departmentId') || ''
    const academicYearId = searchParams.get('academicYearId') || ''
    const semesterId = searchParams.get('semesterId') || ''

    const skip = (page - 1) * limit

    const where: any = {
      isActive: true,
    }

    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status === 'ACTIVE') where.isActive = true
    if (status === 'INACTIVE') where.isActive = false
    if (departmentId) where.departmentId = departmentId
    if (academicYearId) where.academicYearId = academicYearId
    if (semesterId) where.semesterId = semesterId

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          department: { select: { name: true, code: true } },
          academicYear: { select: { name: true, startDate: true, endDate: true } },
          semester: { select: { name: true, startDate: true, endDate: true } },
          teacher: {
            select: {
              id: true,
              employeeId: true,
              user: { select: { firstName: true, lastName: true } }
            }
          },
          _count: {
            select: {
              enrolments: true,
              timetables: true,
              examinations: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.course.count({ where }),
    ])

    return NextResponse.json({
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching courses:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canCreate = await hasPermission(session.user.role, 'courses.create')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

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
      maxEnrolment,
      isActive,
    } = body

    // Check if course code already exists
    const existingCourse = await prisma.course.findUnique({ where: { code } })
    if (existingCourse) {
      return NextResponse.json({ error: 'Course code already exists' }, { status: 400 })
    }

    // Validate department
    const department = await prisma.department.findUnique({ where: { id: departmentId } })
    if (!department) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 })
    }

    // Validate academic year
    const year = await prisma.academicYear.findUnique({ where: { id: academicYearId } })
    if (!year) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 404 })
    }

    // Validate semester
    const semester = await prisma.semester.findUnique({ where: { id: semesterId } })
    if (!semester) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 })
    }

    // Validate teacher if provided
    if (teacherId) {
      const teacher = await prisma.teacher.findUnique({ where: { id: teacherId } })
      if (!teacher) {
        return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
      }
    }

    const course = await prisma.course.create({
      data: {
        name,
        code,
        description,
        credits,
        departmentId,
        teacherId,
        academicYearId,
        semesterId,
        maxEnrolment: maxEnrolment ?? 50,
        isActive: isActive ?? true,
      },
      include: {
        department: { select: { name: true, code: true } },
        academicYear: { select: { name: true, startDate: true, endDate: true } },
        semester: { select: { name: true, startDate: true, endDate: true } },
        teacher: {
          select: {
            id: true,
            employeeId: true,
            user: { select: { firstName: true, lastName: true } }
          }
        },
        _count: {
          select: {
            enrolments: true,
            timetables: true,
            examinations: true,
          },
        },
      },
    })

    return NextResponse.json(course, { status: 201 })
  } catch (error) {
    console.error('Error creating course:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
