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
  onSuccess
}: EnrolmentFormProps) {
  const [loading, setLoading] = useState(false)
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
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/enrolments' : `/api/enrolments/${enrolment?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save enrolment')
      }

      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Add New Enrolment' : 'Edit Enrolment'}
          </h3>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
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
            <label htmlFor="studentId" className="label">
              Student <span className="text-red-500">*</span>
            </label>
            <select
              {...register('studentId')}
              id="studentId"
              className={cn('input', errors.studentId && 'border-red-500 focus:ring-red-500')}
            >
              <option value="">Select Student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.studentId ? `(${student.studentId})` : ''}
                </option>
              ))}
            </select>
            {errors.studentId && (
              <p className="mt-1 text-sm text-red-500">{errors.studentId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="courseId" className="label">
              Course <span className="text-red-500">*</span>
            </label>
            <select
              {...register('courseId')}
              id="courseId"
              className={cn('input', errors.courseId && 'border-red-500 focus:ring-red-500')}
            >
              <option value="">Select Course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name} {course.code ? `(${course.code})` : ''}
                </option>
              ))}
            </select>
            {errors.courseId && (
              <p className="mt-1 text-sm text-red-500">{errors.courseId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="academicYearId" className="label">
              Academic Year <span className="text-red-500">*</span>
            </label>
            <select
              {...register('academicYearId')}
              id="academicYearId"
              className={cn('input', errors.academicYearId && 'border-red-500 focus:ring-red-500')}
            >
              <option value="">Select Academic Year</option>
              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}
                </option>
              ))}
            </select>
            {errors.academicYearId && (
              <p className="mt-1 text-sm text-red-500">{errors.academicYearId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="semesterId" className="label">
              Semester <span className="text-red-500">*</span>
            </label>
            <select
              {...register('semesterId')}
              id="semesterId"
              className={cn('input', errors.semesterId && 'border-red-500 focus:ring-red-500')}
            >
              <option value="">Select Semester</option>
              {semesters.map((semester) => (
                <option key={semester.id} value={semester.id}>
                  {semester.name}
                </option>
              ))}
            </select>
            {errors.semesterId && (
              <p className="mt-1 text-sm text-red-500">{errors.semesterId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="programmeId" className="label">
              Programme <span className="text-red-500">*</span>
            </label>
            <select
              {...register('programmeId')}
              id="programmeId"
              className={cn('input', errors.programmeId && 'border-red-500 focus:ring-red-500')}
            >
              <option value="">Select Programme</option>
              {programmes.map((programme) => (
                <option key={programme.id} value={programme.id}>
                  {programme.name} {programme.code ? `(${programme.code})` : ''}
                </option>
              ))}
            </select>
            {errors.programmeId && (
              <p className="mt-1 text-sm text-red-500">{errors.programmeId.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="label">
              Status
            </label>
            <select
              {...register('status')}
              id="status"
              className={cn('input', errors.status && 'border-red-500 focus:ring-red-500')}
            >
              <option value="ACTIVE">Active</option>
              <option value="DROPPED">Dropped</option>
              <option value="COMPLETED">Completed</option>
              <option value="WITHDRAWN">Withdrawn</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-500">{errors.status.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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