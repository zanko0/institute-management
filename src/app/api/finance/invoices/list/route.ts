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

    const invoices = await prisma.invoice.findMany({
      where: {
        status: { in: ['PENDING', 'PARTIAL', 'OVERDUE'] as const },
        outstandingAmount: { gt: 0 },
      },
      select: {
        id: true,
        invoiceNumber: true,
        outstandingAmount: true,
        studentId: true,
      },
      orderBy: { invoiceNumber: 'asc' },
    })

    return NextResponse.json({ invoices })
  } catch (error) {
    console.error('Error fetching invoices list:', error)
    return NextResponse.json({ error: 'Failed to fetch invoices list' }, { status: 500 })
  }
}