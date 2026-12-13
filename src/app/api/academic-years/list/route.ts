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

    const canView = await hasPermission(session.user.role, 'academic_years.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const academicYears = await prisma.academicYear.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        isCurrent: true,
      },
      orderBy: { startDate: 'desc' },
    })

    return NextResponse.json({ academicYears })
  } catch (error) {
    console.error('Error fetching academic years list:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}