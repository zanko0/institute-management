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
      include: {
        desiredDepartment: { select: { id: true, name: true, code: true } },
        desiredProgramme: { select: { id: true, name: true, code: true } },
        reviewedBy: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { submittedAt: 'desc' },
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error('Failed to fetch applications:', error)
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canCreate = await hasPermission(userRole, 'admissions.create')
  if (!canCreate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await request.json()
    const {
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      previousEducation,
      desiredDepartmentId,
      desiredProgrammeId,
    } = body

    // Generate application number
    const count = await prisma.application.count()
    const applicationNumber = `APP-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`

    const application = await prisma.application.create({
      data: {
        applicationNumber,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth: new Date(dateOfBirth),
        gender,
        address,
        previousEducation,
        desiredDepartmentId,
        desiredProgrammeId,
      },
      include: {
        desiredDepartment: { select: { id: true, name: true, code: true } },
        desiredProgramme: { select: { id: true, name: true, code: true } },
      },
    })

    return NextResponse.json({ application }, { status: 201 })
  } catch (error) {
    console.error('Failed to create application:', error)
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 })
  }
}