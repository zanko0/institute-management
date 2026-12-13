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
    const canView = await hasPermission(userRole, 'timetables.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const courseId = searchParams.get('courseId')
    const teacherId = searchParams.get('teacherId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    const timetableWhere: Record<string, unknown> = {}
    if (courseId) timetableWhere.courseId = courseId
    if (teacherId) timetableWhere.teacherId = teacherId

    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher) {
        timetableWhere.teacherId = teacher.id
      }
    }

    if (Object.keys(timetableWhere).length > 0) {
      where.timetable = timetableWhere
    }

    if (startDate || endDate) {
      where.sessionDate = {}
      if (startDate) where.sessionDate = { ...(where.sessionDate as Record<string, unknown>), gte: new Date(startDate) }
      if (endDate) where.sessionDate = { ...(where.sessionDate as Record<string, unknown>), lte: new Date(endDate) }
    }

    const [sessions, total] = await Promise.all([
      prisma.classSession.findMany({
        where,
        include: {
          timetable: {
            include: {
              course: { select: { id: true, name: true, code: true } },
              teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
            },
          },
        },
        orderBy: { sessionDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.classSession.count({ where }),
    ])

    return NextResponse.json({
      sessions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Error fetching class sessions:', error)
    return NextResponse.json({ error: 'Failed to fetch class sessions' }, { status: 500 })
  }
}