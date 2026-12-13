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

    const canView = await hasPermission(session.user.role, 'students.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const students = await prisma.student.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        studentId: true,
        user: {
          select: { firstName: true, lastName: true, email: true }
        },
        department: {
          select: { name: true, code: true }
        },
        programme: {
          select: { name: true, code: true }
        },
        currentYear: true,
        currentSemester: true,
      },
      orderBy: { studentId: 'asc' },
    })

    return NextResponse.json({ students })
  } catch (error) {
    console.error('Error fetching students list:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}