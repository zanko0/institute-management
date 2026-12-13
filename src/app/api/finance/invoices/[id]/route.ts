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

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true, phone: true } },
          },
        },
        feeCategory: { select: { id: true, name: true, code: true, isRecurring: true } },
        academicYear: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
        payments: {
          include: {
            recordedBy: { select: { firstName: true, lastName: true } },
          },
          orderBy: { paymentDate: 'desc' },
        },
        adjustments: {
          include: {
            adjustedBy: { select: { firstName: true, lastName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Student can only see their own invoices
    if (userRole === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: session.user.id } })
      if (student && invoice.studentId !== student.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    return NextResponse.json(invoice)
  } catch (error) {
    console.error('Error fetching invoice:', error)
    return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 })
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
    const canUpdate = await hasPermission(userRole, 'finance.create_invoices')
    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const {
      feeCategoryId,
      academicYearId,
      semesterId,
      amountDue,
      discount,
      additionalCharges,
      dueDate,
      description,
      status,
    } = body

    const existing = await prisma.invoice.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Verify fee category if provided
    if (feeCategoryId) {
      const feeCategory = await prisma.feeCategory.findUnique({ where: { id: feeCategoryId } })
      if (!feeCategory) {
        return NextResponse.json({ error: 'Fee category not found' }, { status: 404 })
      }
    }

    // Verify academic year if provided
    if (academicYearId) {
      const academicYear = await prisma.academicYear.findUnique({ where: { id: academicYearId } })
      if (!academicYear) {
        return NextResponse.json({ error: 'Academic year not found' }, { status: 404 })
      }
    }

    // Verify semester if provided
    if (semesterId) {
      const semester = await prisma.semester.findUnique({ where: { id: semesterId } })
      if (!semester) {
        return NextResponse.json({ error: 'Semester not found' }, { status: 404 })
      }
    }

    const newAmountDue = amountDue ?? existing.amountDue
    const newDiscount = discount ?? existing.discount
    const newAdditionalCharges = additionalCharges ?? existing.additionalCharges
    const newOutstandingAmount = newAmountDue - newDiscount + newAdditionalCharges

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        feeCategoryId,
        academicYearId,
        semesterId,
        amountDue: newAmountDue,
        discount: newDiscount,
        additionalCharges: newAdditionalCharges,
        outstandingAmount: newOutstandingAmount,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        description,
        status,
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

    return NextResponse.json(invoice)
  } catch (error) {
    console.error('Error updating invoice:', error)
    return NextResponse.json({ error: 'Failed to update invoice' }, { status: 500 })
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
    const canDelete = await hasPermission(userRole, 'finance.create_invoices')
    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await prisma.invoice.findUnique({
      where: { id },
      include: { _count: { select: { payments: true, adjustments: true } } },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    if (existing._count.payments > 0 || existing._count.adjustments > 0) {
      return NextResponse.json(
        { error: 'Cannot delete invoice with existing payments or adjustments' },
        { status: 409 }
      )
    }

    await prisma.invoice.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting invoice:', error)
    return NextResponse.json({ error: 'Failed to delete invoice' }, { status: 500 })
  }
}