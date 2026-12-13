import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role, 'teachers.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const teachers = await prisma.teacher.findMany({
      where: { employmentStatus: 'ACTIVE' },
      select: {
        id: true,
        teacherId: true,
        employeeId: true,
        user: { select: { firstName: true, lastName: true } },
        department: { select: { name: true, code: true } },
      },
      orderBy: { teacherId: 'asc' },
    })

    return NextResponse.json({ teachers })
  } catch (error) {
    console.error('Error fetching teachers list:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
