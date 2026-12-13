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

    const canView = await hasPermission(session.user.role, 'semesters.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const academicYearId = searchParams.get('academicYearId') || ''

    const skip = (page - 1) * limit

    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.isActive = status === 'ACTIVE'
    }

    if (academicYearId) {
      where.academicYearId = academicYearId
    }

    const [semesters, total] = await Promise.all([
      prisma.semester.findMany({
        where,
        include: {
          academicYear: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              courses: true,
              enrolments: true,
              examinations: true,
            },
          },
        },
        orderBy: { startDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.semester.count({ where }),
    ])

    return NextResponse.json({
      semesters,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching semesters:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canCreate = await hasPermission(session.user.role, 'semesters.create')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      name,
      academicYearId,
      startDate,
      endDate,
      registrationDeadline,
      isCurrent,
    } = body

    // Check if academic year exists
    const academicYear = await prisma.academicYear.findUnique({
      where: { id: academicYearId },
    })

    if (!academicYear) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 400 })
    }

    // Check if semester name already exists for this academic year
    const existingSemester = await prisma.semester.findUnique({
      where: { name_academicYearId: { name, academicYearId } },
    })

    if (existingSemester) {
      return NextResponse.json({ error: 'Semester name already exists for this academic year' }, { status: 400 })
    }

    // If this is set as current, unset any existing current semester for this academic year
    if (isCurrent) {
      await prisma.semester.updateMany({
        where: { academicYearId, isCurrent: true },
        data: { isCurrent: false },
      })
    }

    const semester = await prisma.semester.create({
      data: {
        name,
        academicYearId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
        isCurrent: isCurrent || false,
        isActive: true,
      },
      include: {
        academicYear: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            courses: true,
            enrolments: true,
            examinations: true,
          },
        },
      },
    })

    return NextResponse.json(semester, { status: 201 })
  } catch (error) {
    console.error('Error creating semester:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}