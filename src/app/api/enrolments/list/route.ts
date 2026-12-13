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

    const canView = await hasPermission(session.user.role, 'enrolments.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const academicYearId = searchParams.get('academicYearId') || ''
    const semesterId = searchParams.get('semesterId') || ''
    const programmeId = searchParams.get('programmeId') || ''
    const courseId = searchParams.get('courseId') || ''

    // Fetch students
    const studentWhere: any = { status: 'ACTIVE' }
    if (programmeId) {
      studentWhere.programmeId = programmeId
    }

    const students = await prisma.student.findMany({
      where: studentWhere,
      select: {
        id: true,
        studentId: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { user: { firstName: 'asc' } },
      take: 500,
    })

    // Fetch courses
    const courseWhere: any = { isActive: true }
    if (academicYearId) {
      courseWhere.academicYearId = academicYearId
    }
    if (semesterId) {
      courseWhere.semesterId = semesterId
    }
    if (programmeId) {
      courseWhere.programmeId = programmeId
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

    // Fetch programmes
    const programmes = await prisma.academicProgramme.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
      },
      orderBy: { name: 'asc' },
    })

    // If courseId is provided, get the course details to pre-select academicYear, semester, programme
    let courseDetails = null
    if (courseId) {
      courseDetails = await prisma.course.findUnique({
        where: { id: courseId },
        select: {
          id: true,
          academicYearId: true,
          semesterId: true,
          programmeId: true,
        },
      })
    }

    return NextResponse.json({
      students: students.map(s => ({ id: s.id, name: `${s.user.firstName} ${s.user.lastName}`, studentId: s.studentId })),
      courses: courses.map(c => ({ id: c.id, name: c.name, code: c.code })),
      academicYears: academicYears.map(y => ({ id: y.id, name: y.name })),
      semesters: semesters.map(s => ({ id: s.id, name: s.name, academicYearId: s.academicYearId })),
      programmes: programmes.map(p => ({ id: p.id, name: p.name, code: p.code })),
      courseDetails,
    })
  } catch (error) {
    console.error('Error fetching enrolment lists:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}