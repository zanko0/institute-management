'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save, Loader2, User, Calendar, Filter, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AttendanceFormProps {
  mode: 'create' | 'edit'
  record?: {
    id: string
    studentId: string
    classSessionId: string
    courseId: string
    teacherId: string
    status: string
    notes: string | null
    student: { id: string; firstName: string; lastName: string; email: string; studentId: string | null }
    classSession: { id: string; sessionDate: string; topic: string | null; timetable: { course: { id: string; name: string; code: string }; teacher: { user: { firstName: string; lastName: string } } } }
    course: { id: string; name: string; code: string }
    teacher: { user: { firstName: string; lastName: string } }
  }
  onClose: () => void
}

const attendanceSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  classSessionId: z.string().min(1, 'Class session is required'),
  status: z.string().min(1, 'Status is required'),
  notes: z.string().optional(),
}).strict()

type AttendanceFormData = z.infer<typeof attendanceSchema>

export function AttendanceForm({ mode, record, onClose }: AttendanceFormProps) {
  const [students, setStudents] = useState<Array<{ id: string; firstName: string; lastName: string; email: string; studentId: string | null }>>([])
  const [classSessions, setClassSessions] = useState<Array<{ id: string; sessionDate: string; topic: string | null; timetable: { course: { id: string; name: string; code: string }; teacher: { user: { firstName: string; lastName: string } } } }>>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      studentId: '',
      classSessionId: '',
      status: 'PRESENT',
      notes: '',
    } as AttendanceFormData,
  })

  useEffect(() => {
    fetchStudents()
    fetchClassSessions()
  }, [])

  useEffect(() => {
    if (record) {
      setValue('studentId', record.studentId)
      setValue('classSessionId', record.classSessionId)
      setValue('status', record.status)
      setValue('notes', record.notes || '')
    }
  }, [record, setValue])

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/users/list?role=STUDENT')
      if (res.ok) {
        const data = await res.json()
        setStudents(data.users || [])
      }
    } catch (e) {
      console.error('Failed to fetch students:', e)
    }
  }

  const fetchClassSessions = async () => {
    try {
      const res = await fetch('/api/timetables/sessions/list')
      if (res.ok) {
        const data = await res.json()
        setClassSessions(data.sessions || [])
      }
    } catch (e) {
      console.error('Failed to fetch class sessions:', e)
    }
  }

  const onSubmit = async (data: AttendanceFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const url = mode === 'edit' ? `/api/attendance/${record!.id}` : '/api/attendance'
      const method = mode === 'edit' ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save attendance')
      }

      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusOptions = [
    { value: 'PRESENT', label: 'Present' },
    { value: 'ABSENT', label: 'Absent' },
    { value: 'LATE', label: 'Late' },
    { value: 'EXCUSED', label: 'Excused' },
  ]

  const selectedStudent = students.find(s => s.id === watch('studentId'))
  const selectedSession = classSessions.find(s => s.id === watch('classSessionId'))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Mark Attendance' : 'Edit Attendance'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="label">Student <span className="text-red-500">*</span></label>
            <select
              {...register('studentId')}
              className={cn('input', errors.studentId && 'border-red-500')}
              disabled={mode === 'edit'}
            >
              <option value="">Select student</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.firstName} {student.lastName} {student.studentId ? `(${student.studentId})` : ''}
                </option>
              ))}
            </select>
            {errors.studentId && <p className="text-sm text-red-500 mt-1">{errors.studentId.message}</p>}
          </div>

          <div>
            <label className="label">Class Session <span className="text-red-500">*</span></label>
            <select
              {...register('classSessionId')}
              className={cn('input', errors.classSessionId && 'border-red-500')}
              disabled={mode === 'edit'}
            >
              <option value="">Select class session</option>
              {classSessions.map(session => (
                <option key={session.id} value={session.id}>
                  {session.timetable.course.code} - {session.timetable.course.name} - {new Date(session.sessionDate).toLocaleDateString()} {session.topic ? `(${session.topic})` : ''}
                </option>
              ))}
            </select>
            {errors.classSessionId && <p className="text-sm text-red-500 mt-1">{errors.classSessionId.message}</p>}
          </div>

          <div>
            <label className="label">Status <span className="text-red-500">*</span></label>
            <select
              {...register('status')}
              className={cn('input', errors.status && 'border-red-500')}
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.status && <p className="text-sm text-red-500 mt-1">{errors.status.message}</p>}
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea
              {...register('notes')}
              rows={3}
              className="input"
              placeholder="Additional notes"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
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
                  {mode === 'create' ? 'Mark Attendance' : 'Save Changes'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}