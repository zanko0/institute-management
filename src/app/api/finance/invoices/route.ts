import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canView = await hasPermission(userRole, 'finance.read')
    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search')
    const status = searchParams.get('status')
    const studentId = searchParams.get('studentId')
    const feeCategoryId = searchParams.get('feeCategoryId')
    const academicYearId = searchParams.get('academicYearId')
    const semesterId = searchParams.get('semesterId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { student: { user: { firstName: { contains: search, mode: 'insensitive' } } } },
        { student: { user: { lastName: { contains: search, mode: 'insensitive' } } } },
        { student: { studentId: { contains: search, mode: 'insensitive' } } },
      ]
    }

    if (status) where.status = status
    if (studentId) where.studentId = studentId
    if (feeCategoryId) where.feeCategoryId = feeCategoryId
    if (academicYearId) where.academicYearId = academicYearId
    if (semesterId) where.semesterId = semesterId
    if (startDate || endDate) {
      where.dueDate = {}
      if (startDate) where.dueDate = { ...(where.dueDate as Record<string, unknown>), gte: new Date(startDate) }
      if (endDate) where.dueDate = { ...(where.dueDate as Record<string, unknown>), lte: new Date(endDate) }
    }

    // Student can only see their own invoices
    if (userRole === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: session.user.id } })
      if (student) {
        where.studentId = student.id
      }
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          student: {
            include: {
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          feeCategory: { select: { id: true, name: true, code: true } },
          academicYear: { select: { id: true, name: true } },
          semester: { select: { id: true, name: true } },
          _count: { select: { payments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.invoice.count({ where }),
    ])

    return NextResponse.json({
      invoices,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Error fetching invoices:', error)
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canCreate = await hasPermission(userRole, 'finance.create_invoices')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      studentId,
      feeCategoryId,
      academicYearId,
      semesterId,
      amountDue,
      discount,
      additionalCharges,
      dueDate,
      description,
    } = body

    if (!studentId || !feeCategoryId || !academicYearId || !amountDue || !dueDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify student exists
    const student = await prisma.student.findUnique({ where: { id: studentId } })
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Verify fee category exists
    const feeCategory = await prisma.feeCategory.findUnique({ where: { id: feeCategoryId } })
    if (!feeCategory) {
      return NextResponse.json({ error: 'Fee category not found' }, { status: 404 })
    }

    // Verify academic year exists
    const academicYear = await prisma.academicYear.findUnique({ where: { id: academicYearId } })
    if (!academicYear) {
      return NextResponse.json({ error: 'Academic year not found' }, { status: 404 })
    }

    // Verify semester if provided
    if (semesterId) {
      const semester = await prisma.semester.findUnique({ where: { id: semesterId } })
      if (!semester) {
        return NextResponse.json({ error: 'Semester not found' }, { status: 404 })
      }
    }

    // Generate invoice number
    const count = await prisma.invoice.count()
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`

    const outstandingAmount = amountDue - (discount || 0) + (additionalCharges || 0)

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        studentId,
        feeCategoryId,
        academicYearId,
        semesterId,
        amountDue,
        discount: discount || 0,
        additionalCharges: additionalCharges || 0,
        outstandingAmount,
        dueDate: new Date(dueDate),
        description,
      },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        feeCategory: { select: { id: true, name: true, code: true } },
        academicYear: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    console.error('Error creating invoice:', error)
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}