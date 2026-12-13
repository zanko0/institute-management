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

    const canView = await hasPermission(session.user.role, 'programmes.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const programmes = await prisma.academicProgramme.findMany({
      where: { isActive: true },
      select: {
        id: true,
        code: true,
        name: true,
        departmentId: true,
        department: {
          select: { name: true, code: true }
        },
        durationYears: true,
        totalCredits: true,
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ programmes })
  } catch (error) {
    console.error('Error fetching programmes list:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}