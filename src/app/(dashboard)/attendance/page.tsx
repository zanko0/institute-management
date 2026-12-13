'use client'

import { useState, useEffect } from 'react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasPermission } from '@/lib/permissions'
import { AttendanceTable } from '@/components/attendance/AttendanceTable'
import { UserRole } from '@prisma/client'

interface AttendanceRecord {
  id: string
  studentId: string
  classSessionId: string
  courseId: string
  teacherId: string
  status: string
  notes: string | null
  markedAt: string
  markedById: string
  student: {
    id: string
    firstName: string
    lastName: string
    email: string
    studentId: string | null
  }
  classSession: {
    id: string
    sessionDate: string
    topic: string | null
    timetable: {
      course: { id: string; name: string; code: string }
      teacher: { user: { firstName: string; lastName: string } }
    }
  }
  course: { id: string; name: string; code: string }
  teacher: { user: { firstName: string; lastName: string } }
  markedBy: { id: string; firstName: string; lastName: string }
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [totalRecords, setTotalRecords] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(50)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [canCreate, setCanCreate] = useState(false)
  const [canUpdate, setCanUpdate] = useState(false)
  const [canDelete, setCanDelete] = useState(false)

  const fetchRecords = async (pageNum = 1) => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/attendance?page=${pageNum}&limit=${limit}`)
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to fetch attendance')
      }
      const data = await res.json()
      setRecords(data.records)
      setTotalRecords(data.pagination.total)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch attendance')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPermissions = async () => {
    try {
      const res = await fetch('/api/auth/session')
      if (res.ok) {
        const session = await res.json()
        if (session?.user?.role) {
          const role = session.user.role as UserRole
          setUserRole(role)
          const [createPerm, updatePerm, deletePerm] = await Promise.all([
            hasPermission(role, 'attendance.record'),
            hasPermission(role, 'attendance.update'),
            hasPermission(role, 'attendance.update'),
          ])
          setCanCreate(createPerm)
          setCanUpdate(updatePerm)
          setCanDelete(deletePerm)
        }
      }
    } catch (e) {
      console.error('Failed to fetch permissions:', e)
    }
  }

  useEffect(() => {
    fetchPermissions()
  }, [])

  useEffect(() => {
    fetchRecords(page)
  }, [page])

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handleRefresh = () => {
    fetchRecords(page)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and manage student attendance
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <AttendanceTable
        initialRecords={records}
        totalRecords={totalRecords}
        page={page}
        limit={limit}
        onPageChange={handlePageChange}
        onRefresh={handleRefresh}
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
        userRole={userRole || 'STUDENT'}
      />
    </div>
  )
}