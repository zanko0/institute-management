'use client'

import { useState, useEffect, useMemo } from 'react'
import { X, Save, Loader2, Check, Minus, User, Calendar, Filter, Plus, Download, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Student {
  id: string
  firstName: string
  lastName: string
  email: string
  studentId: string | null
}

interface ClassSession {
  id: string
  sessionDate: string
  topic: string | null
  timetable: {
    course: { id: string; name: string; code: string }
    teacher: { user: { firstName: string; lastName: string } }
  }
}

interface AttendanceBulkModalProps {
  onClose: () => void
  onSuccess: () => void
}

const statusOptions = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'LATE', label: 'Late' },
  { value: 'EXCUSED', label: 'Excused' },
]

export function AttendanceBulkModal({ onClose, onSuccess }: AttendanceBulkModalProps) {
  const [sessions, setSessions] = useState<ClassSession[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState('')
  const [attendanceData, setAttendanceData] = useState<Record<string, { status: string; notes: string }>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [currentStep, setCurrentStep] = useState<'select' | 'mark'>('select')

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/timetables/sessions/list')
      if (res.ok) {
        const data = await res.json()
        setSessions(data.sessions || [])
      }
    } catch (e) {
      console.error('Failed to fetch sessions:', e)
    }
  }

  const fetchStudentsForSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/attendance/students?classSessionId=${sessionId}`)
      if (res.ok) {
        const data = await res.json()
        setStudents(data.students || [])
        // Initialize attendance data with default PRESENT status
        const initialData: Record<string, { status: string; notes: string }> = {}
        data.students?.forEach((s: Student) => {
          initialData[s.id] = { status: 'PRESENT', notes: '' }
        })
        setAttendanceData(initialData)
      }
    } catch (e) {
      console.error('Failed to fetch students:', e)
    }
  }

  const handleSessionSelect = (sessionId: string) => {
    setSelectedSessionId(sessionId)
    setCurrentStep('mark')
    fetchStudentsForSession(sessionId)
  }

  const updateAttendance = (studentId: string, field: 'status' | 'notes', value: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: value }
    }))
  }

  const setAllStatus = (status: string) => {
    setAttendanceData(prev => {
      const newData = { ...prev }
      Object.keys(newData).forEach(key => {
        newData[key] = { ...newData[key], status }
      })
      return newData
    })
  }

  const handleSubmit = async () => {
    if (!selectedSessionId) return

    setIsSubmitting(true)
    setError(null)
    setSuccess(null)

    const records = Object.entries(attendanceData).map(([studentId, data]) => ({
      studentId,
      status: data.status,
      notes: data.notes || undefined,
    }))

    try {
      const res = await fetch('/api/attendance/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classSessionId: selectedSessionId, records }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save bulk attendance')
      }

      const result = await res.json()
      setSuccess(`Successfully processed ${result.processed} records (${result.records.length} saved, ${result.errors.length} errors)`)

      setTimeout(() => {
        onSuccess()
        onClose()
      }, 1500)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedSession = sessions.find(s => s.id === selectedSessionId)

  const statusCounts = useMemo(() => {
    const counts = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 }
    Object.values(attendanceData).forEach(d => counts[d.status as keyof typeof counts]++)
    return counts
  }, [attendanceData])

  if (currentStep === 'select') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Bulk Mark Attendance</h3>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <p className="text-gray-600 dark:text-gray-400">Select a class session to mark attendance for all enrolled students.</p>

            <div>
              <label className="label">Class Session <span className="text-red-500">*</span></label>
              <select
                value={selectedSessionId}
                onChange={e => handleSessionSelect(e.target.value)}
                className="input"
              >
                <option value="">Select a class session</option>
                {sessions.map(session => (
                  <option key={session.id} value={session.id}>
                    {session.timetable.course.code} - {session.timetable.course.name} - {new Date(session.sessionDate).toLocaleDateString()} {session.topic ? `(${session.topic})` : ''} - {session.timetable.teacher.user.firstName} {session.timetable.teacher.user.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <button onClick={() => { setCurrentStep('select'); setSelectedSessionId(''); setStudents([]); setAttendanceData({}) }} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <X className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Bulk Mark Attendance</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {selectedSession?.timetable.course.code} - {selectedSession?.timetable.course.name} - {new Date(selectedSession?.sessionDate || '').toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm">
              {success}
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400 self-center mr-2">Set all to:</span>
            {statusOptions.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAllStatus(opt.value)}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                  opt.value === 'PRESENT' && 'bg-green-100 text-green-800 hover:bg-green-200',
                  opt.value === 'ABSENT' && 'bg-red-100 text-red-800 hover:bg-red-200',
                  opt.value === 'LATE' && 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
                  opt.value === 'EXCUSED' && 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Summary Counts */}
          <div className="grid grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{statusCounts.PRESENT}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Present</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{statusCounts.ABSENT}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Absent</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{statusCounts.LATE}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Late</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statusCounts.EXCUSED}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Excused</p>
            </div>
          </div>

          {/* Students Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider w-32">
                    Student
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider w-48">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                      No students enrolled in this session
                    </td>
                  </tr>
                ) : (
                  students.map(student => (
                    <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <User className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {student.firstName} {student.lastName}
                            </p>
                            {student.studentId && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {student.studentId}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={attendanceData[student.id]?.status || 'PRESENT'}
                          onChange={e => updateAttendance(student.id, 'status', e.target.value)}
                          className={cn(
                            'input w-full',
                            attendanceData[student.id]?.status === 'PRESENT' && 'bg-green-50 dark:bg-green-900/20',
                            attendanceData[student.id]?.status === 'ABSENT' && 'bg-red-50 dark:bg-red-900/20',
                            attendanceData[student.id]?.status === 'LATE' && 'bg-yellow-50 dark:bg-yellow-900/20',
                            attendanceData[student.id]?.status === 'EXCUSED' && 'bg-blue-50 dark:bg-blue-900/20'
                          )}
                        >
                          {statusOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={attendanceData[student.id]?.notes || ''}
                          onChange={e => updateAttendance(student.id, 'notes', e.target.value)}
                          placeholder="Optional notes"
                          className="input"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => { setCurrentStep('select'); setSelectedSessionId(''); setStudents([]); setAttendanceData({}) }}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || students.length === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Attendance
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}