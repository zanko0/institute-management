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

    // Fetch academic years with their semesters
    const academicYears = await prisma.academicYear.findMany({
      where: { isActive: true },
      include: {
        semesters: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
          },
          orderBy: { startDate: 'asc' },
        },
      },
      orderBy: { startDate: 'desc' },
    })

    // Flatten into academic terms (year + semester combinations)
    const academicTerms = academicYears.flatMap(year =>
      year.semesters.map(semester => ({
        id: `${year.id}:${semester.id}`,
        name: `${year.name} - ${semester.name}`,
        startDate: semester.startDate,
        endDate: semester.endDate,
        academicYearId: year.id,
        academicYearName: year.name,
        semesterId: semester.id,
        semesterName: semester.name,
      }))
    )

    return NextResponse.json({ academicTerms })
  } catch (error) {
    console.error('Error fetching academic terms:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}