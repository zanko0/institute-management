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
    const isActive = searchParams.get('isActive')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === 'true'
    }

    const [categories, total] = await Promise.all([
      prisma.feeCategory.findMany({
        where,
        include: {
          _count: { select: { invoices: true } },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      prisma.feeCategory.count({ where }),
    ])

    return NextResponse.json({
      categories,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Error fetching fee categories:', error)
    return NextResponse.json({ error: 'Failed to fetch fee categories' }, { status: 500 })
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
    const { name, code, description, isRecurring } = body

    if (!name || !code) {
      return NextResponse.json({ error: 'Name and code are required' }, { status: 400 })
    }

    const existing = await prisma.feeCategory.findUnique({ where: { code } })
    if (existing) {
      return NextResponse.json({ error: 'Fee category with this code already exists' }, { status: 409 })
    }

    const category = await prisma.feeCategory.create({
      data: { name, code, description, isRecurring },
    })

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    console.error('Error creating fee category:', error)
    return NextResponse.json({ error: 'Failed to create fee category' }, { status: 500 })
  }
}