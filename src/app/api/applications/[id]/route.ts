import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canRead = await hasPermission(userRole, 'admissions.read')
  if (!canRead) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        desiredDepartment: { select: { id: true, name: true, code: true } },
        desiredProgramme: { select: { id: true, name: true, code: true } },
        reviewedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    return NextResponse.json({ application })
  } catch (error) {
    console.error('Failed to fetch application:', error)
    return NextResponse.json({ error: 'Failed to fetch application' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canUpdate = await hasPermission(userRole, 'admissions.update')
  if (!canUpdate) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params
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
      status,
      reviewNotes,
    } = body

    const updateData: Record<string, unknown> = {}
    if (firstName) updateData.firstName = firstName
    if (lastName) updateData.lastName = lastName
    if (email) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth)
    if (gender) updateData.gender = gender
    if (address !== undefined) updateData.address = address
    if (previousEducation !== undefined) updateData.previousEducation = previousEducation
    if (desiredDepartmentId) updateData.desiredDepartmentId = desiredDepartmentId
    if (desiredProgrammeId) updateData.desiredProgrammeId = desiredProgrammeId
    if (status) updateData.status = status
    if (reviewNotes !== undefined) updateData.reviewNotes = reviewNotes
    if (status && status !== 'PENDING') {
      updateData.reviewedById = session.user.id
      updateData.reviewedAt = new Date()
    }

    const application = await prisma.application.update({
      where: { id },
      data: updateData,
      include: {
        desiredDepartment: { select: { id: true, name: true, code: true } },
        desiredProgramme: { select: { id: true, name: true, code: true } },
        reviewedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    })

    return NextResponse.json({ application })
  } catch (error) {
    console.error('Failed to update application:', error)
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userRole = session.user.role as UserRole
  const canDelete = await hasPermission(userRole, 'admissions.delete')
  if (!canDelete) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { id } = await params
    await prisma.application.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete application:', error)
    return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 })
  }
}