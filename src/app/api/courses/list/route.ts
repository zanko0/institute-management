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

    const courses = await prisma.course.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        departmentId: true,
        department: {
          select: { name: true, code: true }
        },
        academicYearId: true,
        academicYear: {
          select: { name: true }
        },
        semester: {
          select: { name: true }
        },
        teacherId: true,
        teacher: {
          select: {
            teacherId: true,
            user: { select: { firstName: true, lastName: true } }
          }
        },
        credits: true,
        maxEnrolment: true,
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ courses })
  } catch (error) {
    console.error('Error fetching courses list:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}