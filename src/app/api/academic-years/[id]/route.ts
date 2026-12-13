import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canView = await hasPermission(session.user.role, 'academic_years.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const academicYear = await prisma.academicYear.findUnique({
      where: { id },
      include: {
        semesters: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
            isActive: true,
          },
          orderBy: { startDate: 'asc' },
        },
        _count: {
          select: {
            semesters: true,
            courses: true,
            enrolments: true,
          },
        },
      },
    })

    if (!academicYear) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 404 })
    }

    return NextResponse.json(academicYear)
  } catch (error) {
    console.error('Error fetching academic year:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canUpdate = await hasPermission(session.user.role, 'academic_years.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      startDate,
      endDate,
      isCurrent,
      isActive,
    } = body

    const existingYear = await prisma.academicYear.findUnique({
      where: { id },
    })

    if (!existingYear) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 404 })
    }

    // Check if name is being changed and if it already exists
    if (name && name !== existingYear.name) {
      const nameExists = await prisma.academicYear.findUnique({ where: { name } })
      if (nameExists) {
        return NextResponse.json({ error: 'Academic year name already exists' }, { status: 400 })
      }
    }

    // If this is set as current, unset any existing current year
    if (isCurrent && !existingYear.isCurrent) {
      await prisma.academicYear.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      })
    }

    const academicYear = await prisma.academicYear.update({
      where: { id },
      data: {
        name,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        isCurrent,
        isActive,
      },
      include: {
        _count: {
          select: {
            semesters: true,
            courses: true,
            enrolments: true,
          },
        },
      },
    })

    return NextResponse.json(academicYear)
  } catch (error) {
    console.error('Error updating academic year:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const canDelete = await hasPermission(session.user.role, 'academic_years.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existingYear = await prisma.academicYear.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            semesters: true,
            courses: true,
            enrolments: true,
            timetables: true,
            examinations: true,
            invoices: true,
          },
        },
      },
    })

    if (!existingYear) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 404 })
    }

    // Check for referential integrity
    if (
      existingYear._count.semesters > 0 ||
      existingYear._count.courses > 0 ||
      existingYear._count.enrolments > 0 ||
      existingYear._count.timetables > 0 ||
      existingYear._count.examinations > 0 ||
      existingYear._count.invoices > 0
    ) {
      return NextResponse.json(
        { error: 'Cannot delete academic year with associated records' },
        { status: 400 }
      )
    }

    await prisma.academicYear.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Academic year deleted successfully' })
  } catch (error) {
    console.error('Error deleting academic year:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}