import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true, phone: true } },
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

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // Student can only see their own payments
    if (userRole === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: session.user.id } })
      if (student && payment.studentId !== student.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    return NextResponse.json(payment)
  } catch (error) {
    console.error('Error fetching payment:', error)
    return NextResponse.json({ error: 'Failed to fetch payment' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canUpdate = await hasPermission(userRole, 'finance.record_payments')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { amount, paymentMethod, transactionRef, paymentDate, notes, status } = body

    const existing = await prisma.payment.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const payment = await prisma.payment.update({
      where: { id },
      data: {
        amount: amount ?? existing.amount,
        paymentMethod: paymentMethod ?? existing.paymentMethod,
        transactionRef: transactionRef ?? existing.transactionRef,
        paymentDate: paymentDate ? new Date(paymentDate) : undefined,
        notes,
        status,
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

    // Update invoice if linked
    if (existing.invoiceId) {
      const invoicePayments = await prisma.payment.findMany({
        where: { invoiceId: existing.invoiceId },
        select: { amount: true },
      })
      const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount, 0)

      const invoice = await prisma.invoice.findUnique({ where: { id: existing.invoiceId } })
      if (invoice) {
        let newStatus = invoice.status
        if (totalPaid >= invoice.amountDue) {
          newStatus = 'COMPLETED'
        } else if (totalPaid > 0) {
          newStatus = 'PARTIAL'
        }

        await prisma.invoice.update({
          where: { id: existing.invoiceId },
          data: {
            outstandingAmount: Math.max(0, invoice.amountDue - totalPaid),
            status: newStatus,
          },
        })
      }
    }

    return NextResponse.json(payment)
  } catch (error) {
    console.error('Error updating payment:', error)
    return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canDelete = await hasPermission(userRole, 'finance.record_payments')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await prisma.payment.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const invoiceId = existing.invoiceId

    await prisma.payment.delete({ where: { id } })

    // Update invoice if linked
    if (invoiceId) {
      const invoicePayments = await prisma.payment.findMany({
        where: { invoiceId },
        select: { amount: true },
      })
      const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount, 0)

      const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } })
      if (invoice) {
        let newStatus = invoice.status
        if (totalPaid >= invoice.amountDue) {
          newStatus = 'COMPLETED'
        } else if (totalPaid > 0) {
          newStatus = 'PARTIAL'
        } else {
          newStatus = 'PENDING'
        }

        await prisma.invoice.update({
          where: { id: invoiceId },
          data: {
            outstandingAmount: Math.max(0, invoice.amountDue - totalPaid),
            status: newStatus,
          },
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting payment:', error)
    return NextResponse.json({ error: 'Failed to delete payment' }, { status: 500 })
  }
}