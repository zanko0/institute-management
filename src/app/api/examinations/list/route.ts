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

    const canView = await hasPermission(session.user.role as UserRole, 'examinations.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const academicYearId = searchParams.get('academicYearId') || ''
    const semesterId = searchParams.get('semesterId') || ''
    const courseId = searchParams.get('courseId') || ''

    // Fetch courses
    const courseWhere: any = { isActive: true }
    if (academicYearId) {
      courseWhere.academicYearId = academicYearId
    }
    if (semesterId) {
      courseWhere.semesterId = semesterId
    }

    const courses = await prisma.course.findMany({
      where: courseWhere,
      select: {
        id: true,
        name: true,
        code: true,
      },
      orderBy: { name: 'asc' },
    })

    // Fetch academic years
    const academicYears = await prisma.academicYear.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
      },
      orderBy: { startDate: 'desc' },
    })

    // Fetch semesters
    const semesterWhere: any = { isActive: true }
    if (academicYearId) {
      semesterWhere.academicYearId = academicYearId
    }

    const semesters = await prisma.semester.findMany({
      where: semesterWhere,
      select: {
        id: true,
        name: true,
        academicYearId: true,
      },
      orderBy: { startDate: 'desc' },
    })

    // Fetch teachers
    const teachers = await prisma.teacher.findMany({
      where: { employmentStatus: 'ACTIVE' },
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
      orderBy: { user: { firstName: 'asc' } },
    })

    // Fetch exam types
    const examTypes = ['MIDTERM', 'FINAL', 'QUIZ', 'ASSIGNMENT', 'PROJECT', 'PRACTICAL']

    // If courseId is provided, get the course details to pre-select academicYear, semester
    let courseDetails = null
    if (courseId) {
      courseDetails = await prisma.course.findUnique({
        where: { id: courseId },
        select: {
          id: true,
          academicYearId: true,
          semesterId: true,
        },
      })
    }

    return NextResponse.json({
      courses: courses.map(c => ({ id: c.id, name: c.name, code: c.code })),
      academicYears: academicYears.map(y => ({ id: y.id, name: y.name })),
      semesters: semesters.map(s => ({ id: s.id, name: s.name, academicYearId: s.academicYearId })),
      teachers: teachers.map(t => ({ id: t.id, name: `${t.user.firstName} ${t.user.lastName}`, employeeId: t.employeeId })),
      examTypes,
      courseDetails,
    })
  } catch (error) {
    console.error('Error fetching examination lists:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}