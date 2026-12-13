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

    const canView = await hasPermission(session.user.role, 'semesters.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const semester = await prisma.semester.findUnique({
      where: { id },
      include: {
        academicYear: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            courses: true,
            enrolments: true,
            examinations: true,
            timetables: true,
            invoices: true,
          },
        },
      },
    })

    if (!semester) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 })
    }

    return NextResponse.json(semester)
  } catch (error) {
    console.error('Error fetching semester:', error)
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

    const canUpdate = await hasPermission(session.user.role, 'semesters.update')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      academicYearId,
      startDate,
      endDate,
      registrationDeadline,
      isCurrent,
      isActive,
    } = body

    const existingSemester = await prisma.semester.findUnique({
      where: { id },
    })

    if (!existingSemester) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 })
    }

    // Check if academic year exists (if being changed)
    if (academicYearId && academicYearId !== existingSemester.academicYearId) {
      const academicYear = await prisma.academicYear.findUnique({
        where: { id: academicYearId },
      })
      if (!academicYear) {
        return NextResponse.json({ error: 'Academic year not found' }, { status: 400 })
      }
    }

    // Check if name is being changed and if it already exists for the academic year
    const targetAcademicYearId = academicYearId || existingSemester.academicYearId
    if (name && name !== existingSemester.name) {
      const nameExists = await prisma.semester.findUnique({
        where: { name_academicYearId: { name, academicYearId: targetAcademicYearId } },
      })
      if (nameExists) {
        return NextResponse.json({ error: 'Semester name already exists for this academic year' }, { status: 400 })
      }
    }

    // If this is set as current, unset any existing current semester for the academic year
    if (isCurrent && !existingSemester.isCurrent) {
      await prisma.semester.updateMany({
        where: { academicYearId: targetAcademicYearId, isCurrent: true },
        data: { isCurrent: false },
      })
    }

    const semester = await prisma.semester.update({
      where: { id },
      data: {
        name,
        academicYearId,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : null,
        isCurrent,
        isActive,
      },
      include: {
        academicYear: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            courses: true,
            enrolments: true,
            examinations: true,
          },
        },
      },
    })

    return NextResponse.json(semester)
  } catch (error) {
    console.error('Error updating semester:', error)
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

    const canDelete = await hasPermission(session.user.role, 'semesters.delete')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existingSemester = await prisma.semester.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            courses: true,
            enrolments: true,
            examinations: true,
            timetables: true,
            invoices: true,
          },
        },
      },
    })

    if (!existingSemester) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 })
    }

    // Check for referential integrity
    if (
      existingSemester._count.courses > 0 ||
      existingSemester._count.enrolments > 0 ||
      existingSemester._count.examinations > 0 ||
      existingSemester._count.timetables > 0 ||
      existingSemester._count.invoices > 0
    ) {
      return NextResponse.json(
        { error: 'Cannot delete semester with associated records' },
        { status: 400 }
      )
    }

    await prisma.semester.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Semester deleted successfully' })
  } catch (error) {
    console.error('Error deleting semester:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}