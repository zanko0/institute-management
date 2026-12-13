import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function GET() {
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

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [totalRevenue, outstandingAmount, pendingCount, overdueCount, recentInvoices, recentPayments] = await Promise.all([
      // Total revenue (completed payments this month)
      prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          paymentDate: { gte: startOfMonth },
        },
        _sum: { amount: true },
      }),
      // Outstanding amount (pending invoices)
      prisma.invoice.aggregate({
        where: {
          status: { in: ['PENDING', 'PARTIAL', 'OVERDUE'] },
          outstandingAmount: { gt: 0 },
        },
        _sum: { outstandingAmount: true },
      }),
      // Pending payments count
      prisma.payment.count({
        where: { status: 'PENDING' },
      }),
      // Overdue invoices count
      prisma.invoice.count({
        where: {
          status: { in: ['OVERDUE'] },
          dueDate: { lt: now },
        },
      }),
      // Recent invoices (last 10)
      prisma.invoice.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
        },
      }),
      // Recent payments (last 10)
      prisma.payment.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          invoice: {
            include: { student: { include: { user: { select: { firstName: true, lastName: true } } } } },
          },
        },
      }),
    ])

    return NextResponse.json({
      totalRevenue: totalRevenue._sum.amount || 0,
      outstandingAmount: outstandingAmount._sum.outstandingAmount || 0,
      pendingCount,
      overdueCount,
      recentInvoices,
      recentPayments,
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 })
  }
}