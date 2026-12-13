import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { hashPassword } from '@/lib/auth-utils'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role, 'teachers.read')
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
      employmentStatus: 'ACTIVE',
    }

    if (search) {
      where.OR = [
        { teacherId: { contains: search, mode: 'insensitive' } },
        { employeeId: { contains: search, mode: 'insensitive' } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (status) {
      where.employmentStatus = status
    }

    if (departmentId) {
      where.departmentId = departmentId
    }

    const [teachers, total] = await Promise.all([
      prisma.teacher.findMany({
        where,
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
          _count: {
            select: {
              courses: true,
              timetables: true,
              examinations: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.teacher.count({ where }),
    ])

    return NextResponse.json({
      teachers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching teachers:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canCreate = await hasPermission(session.user.role, 'teachers.create')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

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
      password,
    } = body

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
    }

    // Check if employee ID already exists
    const existingTeacher = await prisma.teacher.findUnique({ where: { employeeId } })
    if (existingTeacher) {
      return NextResponse.json({ error: 'Employee ID already exists' }, { status: 400 })
    }

    // Check if department exists
    const department = await prisma.department.findUnique({ where: { id: departmentId } })
    if (!department) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 })
    }

    const hashedPassword = await hashPassword(password || 'password123')

    // Generate teacher ID
    const teacherCount = await prisma.teacher.count()
    const teacherId = `TCH-${String(teacherCount + 1).padStart(5, '0')}`

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName,
          lastName,
          email,
          phone,
          passwordHash: hashedPassword,
          role: 'TEACHER',
          status: 'ACTIVE',
        },
      })

      const teacher = await tx.teacher.create({
        data: {
          teacherId,
          employeeId,
          userId: user.id,
          departmentId,
          specialization,
          qualifications,
          hireDate: new Date(hireDate),
          employmentStatus: employmentStatus || 'ACTIVE',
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

      // Assign TEACHER role to the user
      await tx.user.update({
        where: { id: user.id },
        data: { role: 'TEACHER' },
      })

      return teacher
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error creating teacher:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}