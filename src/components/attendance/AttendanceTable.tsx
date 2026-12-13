'use client'

import { useState, useEffect, useMemo } from 'react'
import { Search, Filter, MoreHorizontal, Edit, Trash2, ChevronLeft, ChevronRight, Download, Plus, Calendar, User, Clock, CheckCircle, X } from 'lucide-react'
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
  PRESENT: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  ABSENT: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  LATE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  EXCUSED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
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
  userRole,
}: AttendanceTableProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>(initialRecords)
  const [isLoading, setIsLoading] = useState(false)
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
    return records.filter(record => {
      const matchesSearch =
        searchQuery === '' ||
        record.student.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.student.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.student.studentId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.classSession.timetable.course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.classSession.timetable.course.code.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus = statusFilter === 'all' || record.status === statusFilter

      const matchesDate = dateFilter === '' || record.classSession.sessionDate.startsWith(dateFilter)

      const matchesCourse = courseFilter === 'all' || record.courseId === courseFilter

      return matchesSearch && matchesStatus && matchesDate && matchesCourse
    })
  }, [records, searchQuery, statusFilter, dateFilter, courseFilter])

  const courses = useMemo(() => {
    const unique = new Map()
    records.forEach(r => unique.set(r.courseId, r.course))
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
      case 'PRESENT': return 'Present'
      case 'ABSENT': return 'Absent'
      case 'LATE': return 'Late'
      case 'EXCUSED': return 'Excused'
      default: return status
    }
  }

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString()

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search students, courses..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="input pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="input w-auto"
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
              onChange={e => setDateFilter(e.target.value)}
              className="input w-auto"
              placeholder="Filter by date"
            />
            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value)}
              className="input w-auto"
            >
              <option value="all">All Courses</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            {canCreate && (
              <button
                onClick={() => setShowBulkModal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Bulk Mark
              </button>
            )}
            <button onClick={onRefresh} disabled={isLoading} className="btn-secondary">
              <Clock className="w-4 h-4 mr-1 animate-spin" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Student
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Course / Session
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Marked By
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Marked At
              </th>
              {canUpdate || canDelete ? (
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={canUpdate || canDelete ? 7 : 6} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                  No attendance records found
                </td>
              </tr>
            ) : (
              filteredRecords.map(record => (
                <>
                  <tr
                    key={record.id}
                    className={cn('hover:bg-gray-50 dark:hover:bg-gray-700/50', expandedRow === record.id && 'bg-blue-50 dark:bg-blue-900/10')}
                    onClick={() => setExpandedRow(expandedRow === record.id ? null : record.id)}
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <User className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {record.student.firstName} {record.student.lastName}
                          </p>
                          {record.student.studentId && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {record.student.studentId}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {record.course.code} - {record.course.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {record.classSession.timetable.teacher.user.firstName} {record.classSession.timetable.teacher.user.lastName}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900 dark:text-white">{formatDate(record.classSession.sessionDate)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={cn('inline-flex px-2.5 py-1 rounded-full text-xs font-medium', statusColors[record.status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300')}>
                        {getStatusLabel(record.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-900 dark:text-white">
                      {record.markedBy.firstName} {record.markedBy.lastName}
                    </td>
                    <td className="px-4 py-4 text-gray-500 dark:text-gray-400">
                      {new Date(record.markedAt).toLocaleString()}
                    </td>
                    {(canUpdate || canDelete) && (
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {canUpdate && (
                            <button
                              onClick={e => { e.stopPropagation(); handleEdit(record) }}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete && (
                            <>
                              {confirmDeleteId === record.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={e => { e.stopPropagation(); handleDelete(record.id) }}
                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    aria-label="Confirm delete"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={e => { e.stopPropagation(); setConfirmDeleteId(null) }}
                                    className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    aria-label="Cancel delete"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={e => { e.stopPropagation(); setConfirmDeleteId(record.id) }}
                                  disabled={deletingId === record.id}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  title="Delete"
                                >
                                  {deletingId === record.id ? (
                                    <Clock className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-4 h-4" />
                                  )}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                  {expandedRow === record.id && (
                    <tr>
                      <td colSpan={canUpdate || canDelete ? 7 : 6} className="px-4 py-4 bg-gray-50 dark:bg-gray-700/50">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 p-4">
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Session Topic</p>
                            <p className="text-sm text-gray-900 dark:text-white">{record.classSession.topic || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Student Email</p>
                            <p className="text-sm text-gray-900 dark:text-white">{record.student.email}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Teacher</p>
                            <p className="text-sm text-gray-900 dark:text-white">
                              {record.teacher.user.firstName} {record.teacher.user.lastName}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Notes</p>
                            <p className="text-sm text-gray-900 dark:text-white">{record.notes || '—'}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredRecords.length} of {totalRecords} records
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="px-3 text-sm font-medium text-gray-900 dark:text-white">
            Page {page} of {Math.ceil(totalRecords / limit) || 1}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= Math.ceil(totalRecords / limit)}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
          >
            <ChevronRight className="w-5 h-5" />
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