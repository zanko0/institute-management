import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role as UserRole
    const canCreate = await hasPermission(userRole, 'attendance.record')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { classSessionId, records } = body

    if (!classSessionId || !records || !Array.isArray(records) || records.length === 0) {
      return NextResponse.json({ error: 'Missing required fields: classSessionId and records array' }, { status: 400 })
    }

    // Verify the class session exists
    const classSession = await prisma.classSession.findUnique({
      where: { id: classSessionId },
      include: { timetable: { include: { course: true } } },
    })

    if (!classSession) {
      return NextResponse.json({ error: 'Class session not found' }, { status: 404 })
    }

    // If teacher, verify they own this session
    if (userRole === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { userId: session.user.id } })
      if (teacher && classSession.timetable.teacherId !== teacher.id) {
        return NextResponse.json({ error: 'Not authorized for this session' }, { status: 403 })
      }
    }

    const results = []
    const errors = []

    for (const record of records) {
      const { studentId, status, notes } = record

      if (!studentId || !status) {
        errors.push({ studentId, error: 'Missing studentId or status' })
        continue
      }

      try {
        // Check if attendance already exists
        const existing = await prisma.attendance.findUnique({
          where: { studentId_classSessionId: { studentId, classSessionId } },
        })

        if (existing) {
          // Update existing
          const updated = await prisma.attendance.update({
            where: { id: existing.id },
            data: { status, notes: notes !== undefined ? notes : existing.notes },
            include: {
              student: { include: { user: { select: { firstName: true, lastName: true } } } },
              classSession: { include: { timetable: { include: { course: true } } } },
            },
          })
          results.push(updated)
        } else {
          // Create new
          const created = await prisma.attendance.create({
            data: {
              studentId,
              classSessionId,
              courseId: classSession.timetable.courseId,
              teacherId: classSession.timetable.teacherId,
              status,
              notes,
              markedById: session.user.id,
            },
            include: {
              student: { include: { user: { select: { firstName: true, lastName: true } } } },
              classSession: { include: { timetable: { include: { course: true } } } },
            },
          })
          results.push(created)
        }
      } catch (e) {
        errors.push({ studentId, error: e instanceof Error ? e.message : 'Failed to save' })
      }
    }

    return NextResponse.json({ records: results, errors, processed: records.length })
  } catch (error) {
    console.error('Error bulk creating attendance:', error)
    return NextResponse.json({ error: 'Failed to process bulk attendance' }, { status: 500 })
  }
}