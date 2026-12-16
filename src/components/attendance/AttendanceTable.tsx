'use client'

import { Fragment, useState, useEffect, useMemo } from 'react'
import {
  Search,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  User,
  Clock,
  CheckCircle,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { AttendanceForm } from './AttendanceForm'
import { AttendanceBulkModal } from './AttendanceBulkModal'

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

interface AttendanceTableProps {
  initialRecords: AttendanceRecord[]
  totalRecords: number
  page: number
  limit: number
  onPageChange: (page: number) => void
  onRefresh: () => void
  canCreate: boolean
  canUpdate: boolean
  canDelete: boolean
  userRole: string
}

const statusColors: Record<string, string> = {
  PRESENT: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  ABSENT: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  LATE: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  EXCUSED: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
}

export function AttendanceTable({
  initialRecords,
  totalRecords,
  page,
  limit,
  onPageChange,
  onRefresh,
  canCreate,
  canUpdate,
  canDelete,
}: AttendanceTableProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>(initialRecords)
  const [isLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  useEffect(() => {
    setRecords(initialRecords)
  }, [initialRecords])

  const filteredRecords = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return records.filter((record) => {
      const matchesSearch =
        q === '' ||
        record.student.firstName.toLowerCase().includes(q) ||
        record.student.lastName.toLowerCase().includes(q) ||
        record.student.studentId?.toLowerCase().includes(q) ||
        record.classSession.timetable.course.name.toLowerCase().includes(q) ||
        record.classSession.timetable.course.code.toLowerCase().includes(q)

      const matchesStatus = statusFilter === 'all' || record.status === statusFilter
      const matchesDate = dateFilter === '' || record.classSession.sessionDate.startsWith(dateFilter)
      const matchesCourse = courseFilter === 'all' || record.courseId === courseFilter

      return matchesSearch && matchesStatus && matchesDate && matchesCourse
    })
  }, [records, searchQuery, statusFilter, dateFilter, courseFilter])

  const courses = useMemo(() => {
    const unique = new Map<string, { id: string; name: string; code: string }>()
    records.forEach((r) => unique.set(r.courseId, r.course))
    return Array.from(unique.values())
  }, [records])

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/attendance/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete attendance record')
      }
      toast.success('Attendance record deleted successfully')
      onRefresh()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete attendance record')
    } finally {
      setDeletingId(null)
      setConfirmDeleteId(null)
    }
  }

  const handleEdit = (record: AttendanceRecord) => {
    setEditingRecord(record)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingRecord(null)
  }

  const handleFormSuccess = () => {
    handleFormClose()
    onRefresh()
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return 'Present'
      case 'ABSENT':
        return 'Absent'
      case 'LATE':
        return 'Late'
      case 'EXCUSED':
        return 'Excused'
      default:
        return status
    }
  }

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString()
  const totalPages = Math.ceil(totalRecords / limit) || 1

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      {/* Toolbar */}
      <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search students, courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input w-full sm:w-36"
            >
              <option value="all">All Status</option>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="LATE">Late</option>
              <option value="EXCUSED">Excused</option>
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input w-full sm:w-40 tabular-nums"
              aria-label="Filter by date"
            />
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="input w-full sm:w-48"
            >
              <option value="all">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canCreate && (
              <button
                onClick={() => setShowBulkModal(true)}
                className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Bulk Mark
              </button>
            )}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="px-3.5 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 transition-colors flex items-center gap-1.5"
            >
              <Clock className={cn('w-4 h-4', isLoading && 'animate-spin')} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3.5 pl-6 pr-3">Student</th>
              <th className="py-3.5 px-3">Course / Session</th>
              <th className="py-3.5 px-3">Date</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 px-3 hidden md:table-cell">Marked By</th>
              <th className="py-3.5 px-3 hidden lg:table-cell">Marked At</th>
              {(canUpdate || canDelete) && (
                <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
            {filteredRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={canUpdate || canDelete ? 7 : 6}
                  className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No attendance records found
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <Fragment key={record.id}>
                  <tr
                    className={cn(
                      'cursor-pointer hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors',
                      expandedRow === record.id && 'bg-sky-500/10'
                    )}
                    onClick={() => setExpandedRow(expandedRow === record.id ? null : record.id)}
                  >
                    <td className="py-3.5 pl-6 pr-3">
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                            {record.student.firstName} {record.student.lastName}
                          </p>
                          {record.student.studentId && (
                            <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {record.student.studentId}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {record.course.code} - {record.course.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {record.classSession.timetable.teacher.user.firstName}{' '}
                        {record.classSession.timetable.teacher.user.lastName}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-1.5 text-sm tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(record.classSession.sessionDate)}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={cn(
                          'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                          statusColors[record.status] || 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                        )}
                      >
                        {getStatusLabel(record.status)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell text-sm text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {record.markedBy.firstName} {record.markedBy.lastName}
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(record.markedAt).toLocaleString()}
                    </td>
                    {(canUpdate || canDelete) && (
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {canUpdate && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEdit(record)
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-500/10 transition-colors"
                              aria-label="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete &&
                            (confirmDeleteId === record.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDelete(record.id)
                                  }}
                                  className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setConfirmDeleteId(null)
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setConfirmDeleteId(record.id)
                                }}
                                disabled={deletingId === record.id}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                aria-label="Delete"
                              >
                                {deletingId === record.id ? (
                                  <Clock className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            ))}
                        </div>
                      </td>
                    )}
                  </tr>

                  {expandedRow === record.id && (
                    <tr>
                      <td
                        colSpan={canUpdate || canDelete ? 7 : 6}
                        className="px-6 py-4 bg-slate-50/70 dark:bg-white/[0.03]"
                      >
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Session Topic
                            </p>
                            <p className="mt-0.5 text-sm text-slate-900 dark:text-white">
                              {record.classSession.topic || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Student Email
                            </p>
                            <p className="mt-0.5 text-sm text-slate-900 dark:text-white">
                              {record.student.email}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Teacher
                            </p>
                            <p className="mt-0.5 text-sm text-slate-900 dark:text-white">
                              {record.teacher.user.firstName} {record.teacher.user.lastName}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Notes
                            </p>
                            <p className="mt-0.5 text-sm text-slate-900 dark:text-white">
                              {record.notes || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-3.5 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between">
        <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
          Showing {filteredRecords.length} of {totalRecords} records
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 transition-colors"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Forms & Modals */}
      {showForm && (
        <AttendanceForm
          mode={editingRecord ? 'edit' : 'create'}
          record={editingRecord || undefined}
          onClose={handleFormClose}
        />
      )}

      {showBulkModal && (
        <AttendanceBulkModal
          onClose={() => setShowBulkModal(false)}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  )
}