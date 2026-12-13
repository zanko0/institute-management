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

    const semesters = await prisma.semester.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        academicYearId: true,
        startDate: true,
        endDate: true,
        registrationDeadline: true,
        isCurrent: true,
        isActive: true,
      },
      orderBy: { startDate: 'desc' },
    })

    // Get academic year names for the semesters
    const academicYearIds = [...new Set(semesters.map(s => s.academicYearId))]
    const academicYears = await prisma.academicYear.findMany({
      where: { id: { in: academicYearIds } },
      select: {
        id: true,
        name: true,
      },
    })

    const academicYearMap = new Map(academicYears.map(y => [y.id, y.name]))

    const semestersWithYearName = semesters.map(semester => ({
      ...semester,
      academicYearName: academicYearMap.get(semester.academicYearId) || 'Unknown',
    }))

    return NextResponse.json({ semesters: semestersWithYearName })
  } catch (error) {
    console.error('Error fetching semesters list:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}