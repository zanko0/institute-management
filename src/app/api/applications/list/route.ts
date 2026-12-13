import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canRead = await hasPermission(userRole, 'admissions.read')
  if (!canRead) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const applications = await prisma.application.findMany({
      select: {
        id: true,
        applicationNumber: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        submittedAt: true,
        desiredDepartment: { select: { id: true, name: true, code: true } },
        desiredProgramme: { select: { id: true, name: true, code: true } },
      },
      orderBy: { submittedAt: 'desc' },
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error('Failed to fetch applications list:', error)
    return NextResponse.json({ error: 'Failed to fetch applications list' }, { status: 500 })
  }
}