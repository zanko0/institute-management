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
    const classSessionId = searchParams.get('classSessionId')

    if (!classSessionId) {
      return NextResponse.json({ error: 'classSessionId is required' }, { status: 400 })
    }

    // Verify the class session exists and get its timetable
    const classSession = await prisma.classSession.findUnique({
      where: { id: classSessionId },
      include: {
        timetable: {
          include: {
            course: true,
            teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
          },
        },
      },
    })

    if (!classSession) {
      return NextResponse.json({ error: 'Class session not found' }, { status: 404 })
    }

    // If teacher, verify they own this session
    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher && classSession.timetable.teacherId !== teacher.id) {
        return NextResponse.json({ error: 'Not authorized for this session' }, { status: 403 })
      }
    }

    // Get all students enrolled in the course of this class session
    const enrolments = await prisma.enrolment.findMany({
      where: {
        courseId: classSession.timetable.courseId,
        status: 'ACTIVE',
      },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
      orderBy: {
        student: { user: { lastName: 'asc' } },
      },
    })

    const students = enrolments.map(e => ({
      id: e.student.id,
      firstName: e.student.user.firstName,
      lastName: e.student.user.lastName,
      email: e.student.user.email,
      studentId: e.student.studentId,
    }))

    return NextResponse.json({ students })
  } catch (error) {
    console.error('Error fetching students for attendance:', error)
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 })
  }
}