import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { UserRole } from '@prisma/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, phone: true, role: true } },
        department: { select: { name: true, code: true } },
        programme: { select: { name: true, code: true } },
        _count: {
          select: {
            enrolments: true,
            attendances: true,
            results: true,
            invoices: true,
          },
        },
      },
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    return NextResponse.json(student)
  } catch (error) {
    console.error('Error fetching student:', error)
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

    if (!hasPermission(session.user.role as UserRole, 'students.update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      studentId,
      firstName,
      lastName,
      email,
      phone,
      admissionDate,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      emergencyPhone,
      guardianName,
      guardianPhone,
      guardianEmail,
      departmentId,
      programmeId,
      currentYear,
      currentSemester,
      status,
    } = body

    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
      include: { user: true },
    })

    if (!existingStudent) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Check if student ID already exists (excluding current)
    if (studentId && studentId !== existingStudent.studentId) {
      const duplicateStudent = await prisma.student.findUnique({
        where: { studentId },
      })

      if (duplicateStudent) {
        return NextResponse.json({ error: 'Student ID already exists' }, { status: 400 })
      }
    }

    // Check if email already exists (excluding current)
    if (email && email !== existingStudent.user.email) {
      const duplicateUser = await prisma.user.findUnique({
        where: { email },
      })

      if (duplicateUser) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update user
      await tx.user.update({
        where: { id: existingStudent.userId },
        data: {
          firstName,
          lastName,
          email,
          phone,
        },
      })

      // Update student
      const student = await tx.student.update({
        where: { id },
        data: {
          studentId: studentId || existingStudent.studentId,
          admissionDate: admissionDate ? new Date(admissionDate) : existingStudent.admissionDate,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : existingStudent.dateOfBirth,
          gender,
          address,
          emergencyContact,
          emergencyPhone,
          guardianName,
          guardianPhone,
          guardianEmail,
          departmentId,
          programmeId,
          currentYear: currentYear || existingStudent.currentYear,
          currentSemester: currentSemester || existingStudent.currentSemester,
          status: status || existingStudent.status,
        },
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          department: { select: { name: true, code: true } },
          programme: { select: { name: true, code: true } },
        },
      })

      return student
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entityType: 'Student',
        entityId: id,
        newValues: result,
      },
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error updating student:', error)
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

    if (!hasPermission(session.user.role as UserRole, 'students.delete')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
      include: { user: true },
    })

    if (!existingStudent) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    await prisma.$transaction(async (tx) => {
      // Delete student (cascades to user if configured)
      await tx.student.delete({ where: { id } })
      await tx.user.delete({ where: { id: existingStudent.userId } })
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entityType: 'Student',
        entityId: id,
        oldValues: existingStudent,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting student:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}