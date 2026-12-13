import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import bcrypt from 'bcryptjs'
import { UserRole } from '@prisma/client'

export async function POST(request: Request) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!hasPermission(session.user.role as UserRole, 'students.create')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      studentId,
      firstName,
      lastName,
      email,
      phone,
      password,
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

    // Validation
    if (!studentId || !firstName || !lastName || !email || !admissionDate || !dateOfBirth || !gender || !address || !emergencyContact || !emergencyPhone || !departmentId || !programmeId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if student ID already exists
    const existingStudent = await prisma.student.findUnique({
      where: { studentId },
    })

    if (existingStudent) {
      return NextResponse.json({ error: 'Student ID already exists' }, { status: 400 })
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password || 'TempPass123!', 12)

    // Create user and student in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          phone,
          role: 'STUDENT',
          status: 'ACTIVE',
          emailVerified: new Date(),
        },
      })

      const student = await tx.student.create({
        data: {
          studentId,
          userId: user.id,
          admissionDate: new Date(admissionDate),
          dateOfBirth: new Date(dateOfBirth),
          gender,
          address,
          emergencyContact,
          emergencyPhone,
          guardianName,
          guardianPhone,
          guardianEmail,
          departmentId,
          programmeId,
          currentYear: currentYear || 1,
          currentSemester: currentSemester || 1,
          status: status || 'ACTIVE',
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
        action: 'CREATE',
        entityType: 'Student',
        entityId: result.id,
        newValues: result,
      },
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error('Error creating student:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}