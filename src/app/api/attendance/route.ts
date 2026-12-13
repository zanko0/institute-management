import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canView = await hasPermission(userRole, 'attendance.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const studentId = searchParams.get('studentId')
    const classSessionId = searchParams.get('classSessionId')
    const courseId = searchParams.get('courseId')
    const status = searchParams.get('status')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (studentId) where.studentId = studentId
    if (classSessionId) where.classSessionId = classSessionId
    if (courseId) where.courseId = courseId
    if (status) where.status = status
    if (startDate || endDate) {
      where.markedAt = {}
      if (startDate) where.markedAt = { ...(where.markedAt as Record<string, unknown>), gte: new Date(startDate) }
      if (endDate) where.markedAt = { ...(where.markedAt as Record<string, unknown>), lte: new Date(endDate) }
    }

    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher) {
        where.teacherId = teacher.id
      }
    }

    if (userRole === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: session.user.id } })
      if (student) {
        where.studentId = student.id
      }
    }

    const [records, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        include: {
          student: {
            include: {
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          classSession: {
            include: {
              timetable: {
                include: {
                  course: { select: { id: true, name: true, code: true } },
                  teacher: {
                    include: {
                      user: { select: { firstName: true, lastName: true } },
                    },
                  },
                },
              },
            },
          },
          course: { select: { id: true, name: true, code: true } },
          teacher: {
            include: {
              user: { select: { firstName: true, lastName: true } },
            },
          },
          markedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { markedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.attendance.count({ where }),
    ])

    return NextResponse.json({ records, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
  } catch (error) {
    console.error('Error fetching attendance:', error)
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canCreate = await hasPermission(userRole, 'attendance.record')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { studentId, classSessionId, courseId, teacherId, status, notes } = body

    if (!studentId || !classSessionId || !courseId || !teacherId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const classSession = await prisma.classSession.findUnique({
      where: { id: classSessionId },
      include: { timetable: { include: { course: true } } },
    })

    if (!classSession) {
      return NextResponse.json({ error: 'Class session not found' }, { status: 404 })
    }

    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher && classSession.timetable.teacherId !== teacher.id) {
        return NextResponse.json({ error: 'Not authorized for this session' }, { status: 403 })
      }
    }

    const existing = await prisma.attendance.findUnique({
      where: { studentId_classSessionId: { studentId, classSessionId } },
    })

    if (existing) {
      return NextResponse.json({ error: 'Attendance already recorded for this student in this session' }, { status: 409 })
    }

    const record = await prisma.attendance.create({
      data: { studentId, classSessionId, courseId, teacherId, status, notes, markedById: session.user.id },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        classSession: {
          include: {
            timetable: {
              include: {
                course: { select: { id: true, name: true, code: true } },
                teacher: {
                  include: {
                    user: { select: { firstName: true, lastName: true } },
                  },
                },
              },
            },
          },
        },
        course: { select: { id: true, name: true, code: true } },
        teacher: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
        markedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    return NextResponse.json(record, { status: 201 })
  } catch (error) {
    console.error('Error creating attendance:', error)
    return NextResponse.json({ error: 'Failed to create attendance' }, { status: 500 })
  }
}