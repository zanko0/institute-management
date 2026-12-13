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

    const canView = await hasPermission(session.user.role, 'programmes.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const departmentId = searchParams.get('departmentId') || ''

    const skip = (page - 1) * limit

    const where: any = {
      isActive: true,
    }

    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { department: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (status) {
      where.isActive = status === 'ACTIVE'
    }

    if (departmentId) {
      where.departmentId = departmentId
    }

    const [programmes, total] = await Promise.all([
      prisma.academicProgramme.findMany({
        where,
        include: {
          department: {
            select: {
              name: true,
              code: true,
            },
          },
          _count: {
            select: {
              students: true,
              courses: true,
              enrolments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.academicProgramme.count({ where }),
    ])

    return NextResponse.json({
      programmes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching programmes:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canCreate = await hasPermission(session.user.role, 'programmes.create')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      name,
      code,
      description,
      departmentId,
      durationYears,
      totalCredits,
    } = body

    // Check if code already exists
    const existingProgramme = await prisma.academicProgramme.findUnique({ where: { code } })
    if (existingProgramme) {
      return NextResponse.json({ error: 'Programme code already exists' }, { status: 400 })
    }

    // Check if department exists
    const department = await prisma.department.findUnique({ where: { id: departmentId } })
    if (!department) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 })
    }

    const programme = await prisma.academicProgramme.create({
      data: {
        name,
        code,
        description,
        departmentId,
        durationYears: durationYears || 4,
        totalCredits: totalCredits || 120,
        isActive: true,
      },
      include: {
        department: {
          select: {
            name: true,
            code: true,
          },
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

    return NextResponse.json(programme, { status: 201 })
  } catch (error) {
    console.error('Error creating programme:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}