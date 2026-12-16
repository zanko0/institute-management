'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const enrolmentSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  courseId: z.string().min(1, 'Course is required'),
  academicYearId: z.string().min(1, 'Academic year is required'),
  semesterId: z.string().min(1, 'Semester is required'),
  programmeId: z.string().min(1, 'Programme is required'),
  status: z.string().min(1, 'Status is required'),
})

type EnrolmentFormData = z.infer<typeof enrolmentSchema>

interface Enrolment {
  id: string
  studentId: string
  courseId: string
  academicYearId: string
  semesterId: string
  programmeId: string
  status: string
}

interface Option {
  id: string
  name: string
  studentId?: string
  code?: string
}

interface EnrolmentFormProps {
  mode: 'create' | 'edit'
  enrolment?: Enrolment | null
  students: Option[]
  courses: Option[]
  academicYears: Option[]
  semesters: Option[]
  programmes: Option[]
  onClose: () => void
  onSuccess?: () => void
}

export function EnrolmentForm({
  mode,
  enrolment,
  students,
  courses,
  academicYears,
  semesters,
  programmes,
  onClose,
  onSuccess,
}: EnrolmentFormProps) {
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnrolmentFormData>({
    resolver: zodResolver(enrolmentSchema),
    defaultValues: {
      status: 'ACTIVE',
    },
  })

  useEffect(() => {
    if (mode === 'edit' && enrolment) {
      reset({
        studentId: enrolment.studentId,
        courseId: enrolment.courseId,
        academicYearId: enrolment.academicYearId,
        semesterId: enrolment.semesterId,
        programmeId: enrolment.programmeId,
        status: enrolment.status,
      })
    }
  }, [enrolment, mode, reset])

  const onSubmit = async (data: EnrolmentFormData) => {
    setError(null)

    try {
      const url = mode === 'create' ? '/api/enrolments' : `/api/enrolments/${enrolment?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save enrolment')
      }

      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-surface border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'Add New Enrolment' : 'Edit Enrolment'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="studentId" className="label">
              Student <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('studentId')}
              id="studentId"
              className={cn('input', errors.studentId && 'border-rose-500 focus:ring-rose-500')}
            >
              <option value="">Select Student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.studentId ? `(${student.studentId})` : ''}
                </option>
              ))}
            </select>
            {errors.studentId && (
              <p className="mt-1 text-xs text-rose-500">{errors.studentId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="courseId" className="label">
              Course <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('courseId')}
              id="courseId"
              className={cn('input', errors.courseId && 'border-rose-500 focus:ring-rose-500')}
            >
              <option value="">Select Course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name} {course.code ? `(${course.code})` : ''}
                </option>
              ))}
            </select>
            {errors.courseId && (
              <p className="mt-1 text-xs text-rose-500">{errors.courseId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="academicYearId" className="label">
              Academic Year <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('academicYearId')}
              id="academicYearId"
              className={cn('input', errors.academicYearId && 'border-rose-500 focus:ring-rose-500')}
            >
              <option value="">Select Academic Year</option>
              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}
                </option>
              ))}
            </select>
            {errors.academicYearId && (
              <p className="mt-1 text-xs text-rose-500">{errors.academicYearId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="semesterId" className="label">
              Semester <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('semesterId')}
              id="semesterId"
              className={cn('input', errors.semesterId && 'border-rose-500 focus:ring-rose-500')}
            >
              <option value="">Select Semester</option>
              {semesters.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {semester.name}
                </option>
              ))}
            </select>
            {errors.semesterId && (
              <p className="mt-1 text-xs text-rose-500">{errors.semesterId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="programmeId" className="label">
              Programme <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('programmeId')}
              id="programmeId"
              className={cn('input', errors.programmeId && 'border-rose-500 focus:ring-rose-500')}
            >
              <option value="">Select Programme</option>
              {programmes.map((programme) => (
                <option key={programme.id} value={programme.id}>
                  {programme.name} {programme.code ? `(${programme.code})` : ''}
                </option>
              ))}
            </select>
            {errors.programmeId && (
              <p className="mt-1 text-xs text-rose-500">{errors.programmeId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="label">
              Status
            </label>
            <select
              {...register('status')}
              id="status"
              className={cn('input', errors.status && 'border-rose-500 focus:ring-rose-500')}
            >
              <option value="ACTIVE">Active</option>
              <option value="DROPPED">Dropped</option>
              <option value="COMPLETED">Completed</option>
              <option value="WITHDRAWN">Withdrawn</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-xs text-rose-500">{errors.status.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/15 rounded-lg hover:bg-slate-50 dark:hover:bg-white/10 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 border border-cyan-500/40 rounded-lg disabled:opacity-50 transition-colors"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'create' ? 'Create Enrolment' : 'Update Enrolment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}