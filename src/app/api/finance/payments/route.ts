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
    const paymentMethod = searchParams.get('paymentMethod')
    const studentId = searchParams.get('studentId')
    const invoiceId = searchParams.get('invoiceId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { paymentNumber: { contains: search, mode: 'insensitive' } },
        { student: { user: { firstName: { contains: search, mode: 'insensitive' } } } },
        { student: { user: { lastName: { contains: search, mode: 'insensitive' } } } },
        { student: { studentId: { contains: search, mode: 'insensitive' } } },
        { transactionRef: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status) where.status = status
    if (paymentMethod) where.paymentMethod = paymentMethod
    if (studentId) where.studentId = studentId
    if (invoiceId) where.invoiceId = invoiceId
    if (startDate || endDate) {
      where.paymentDate = {}
      if (startDate) where.paymentDate = { ...(where.paymentDate as Record<string, unknown>), gte: new Date(startDate) }
      if (endDate) where.paymentDate = { ...(where.paymentDate as Record<string, unknown>), lte: new Date(endDate) }
    }

    // Student can only see their own payments
    if (userRole === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: session.user.id } })
      if (student) {
        where.studentId = student.id
      }
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          student: {
            include: {
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          invoice: {
            include: {
              student: { include: { user: { select: { firstName: true, lastName: true } } } },
              feeCategory: { select: { id: true, name: true, code: true } },
            },
          },
          recordedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { paymentDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ])

    return NextResponse.json({
      payments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canCreate = await hasPermission(userRole, 'finance.record_payments')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      studentId,
      invoiceId,
      amount,
      paymentMethod,
      transactionRef,
      paymentDate,
      notes,
    } = body

    if (!studentId || !amount || !paymentMethod) {
      return NextResponse.json({ error: 'Missing required fields: studentId, amount, paymentMethod' }, { status: 400 })
    }

    // Verify student exists
    const student = await prisma.student.findUnique({ where: { id: studentId } })
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // If invoiceId provided, verify it exists and belongs to the student
    let invoice = null
    if (invoiceId) {
      invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } })
      if (!invoice) {
        return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
      }
      if (invoice.studentId !== studentId) {
        return NextResponse.json({ error: 'Invoice does not belong to this student' }, { status: 400 })
      }
    }

    // Generate payment number
    const count = await prisma.payment.count()
    const paymentNumber = `PAY-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`

    const payment = await prisma.payment.create({
      data: {
        paymentNumber,
        studentId,
        invoiceId,
        amount,
        paymentMethod,
        transactionRef,
        paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
        recordedById: session.user.id,
        notes,
        status: 'COMPLETED',
      },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        invoice: {
          include: {
            student: { include: { user: { select: { firstName: true, lastName: true } } } },
            feeCategory: { select: { id: true, name: true, code: true } },
          },
        },
        recordedBy: { select: { firstName: true, lastName: true } },
      },
    })

    // Update invoice outstanding amount and status if linked to invoice
    if (invoiceId && invoice) {
      const invoicePayments = await prisma.payment.findMany({
        where: { invoiceId },
        select: { amount: true },
      })
      const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount, 0)

      let newStatus = invoice.status
      if (totalPaid >= invoice.amountDue) {
        newStatus = 'COMPLETED'
      } else if (totalPaid > 0) {
        newStatus = 'PARTIAL'
      }

      await prisma.invoice.update({
        where: { id: invoiceId },
        data: {
          outstandingAmount: Math.max(0, invoice.amountDue - totalPaid),
          status: newStatus,
        },
      })
    }

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 })
  }
}