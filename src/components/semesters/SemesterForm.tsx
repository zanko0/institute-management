'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const semesterSchema = z
  .object({
    name: z.string().min(1, 'Semester name is required'),
    academicYearId: z.string().min(1, 'Academic year is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    registrationDeadline: z.string().optional(),
    isCurrent: z.boolean(),
    isActive: z.boolean(),
  })
  .refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  })

type SemesterFormData = z.infer<typeof semesterSchema>

interface Semester {
  id: string
  name: string
  academicYearId: string
  startDate: string | Date
  endDate: string | Date
  registrationDeadline: string | Date | null
  isCurrent: boolean
  isActive: boolean
}

interface AcademicYearOption {
  id: string
  name: string
  isCurrent: boolean
}

interface SemesterFormProps {
  mode: 'create' | 'edit'
  semester?: Semester | null
  academicYears: AcademicYearOption[]
  onClose: () => void
  onSuccess?: () => void
}

const toDateInputValue = (value?: string | Date | null) => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]
}

export function SemesterForm({ mode, semester, academicYears, onClose, onSuccess }: SemesterFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SemesterFormData>({
    resolver: zodResolver(semesterSchema),
    defaultValues: {
      isCurrent: false,
      isActive: true,
    },
  })

  useEffect(() => {
    if (mode === 'edit' && semester) {
      reset({
        name: semester.name || '',
        academicYearId: semester.academicYearId || '',
        startDate: toDateInputValue(semester.startDate),
        endDate: toDateInputValue(semester.endDate),
        registrationDeadline: toDateInputValue(semester.registrationDeadline),
        isCurrent: semester.isCurrent ?? false,
        isActive: semester.isActive ?? true,
      })
    }
  }, [semester, mode, reset])

  const onSubmit = async (data: SemesterFormData) => {
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/semesters' : `/api/semesters/${semester?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save semester')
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 w-full max-w-md max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'Add New Semester' : 'Edit Semester'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="label">
              Semester Name <span className="text-rose-500">*</span>
            </label>
            <input
              {...register('name')}
              id="name"
              type="text"
              className={cn('input', errors.name && 'border-rose-500 focus:ring-rose-500/40')}
              placeholder="Fall 2025"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="academicYearId" className="label">
              Academic Year <span className="text-rose-500">*</span>
            </label>
            <select
              {...register('academicYearId')}
              id="academicYearId"
              className={cn('input', errors.academicYearId && 'border-rose-500 focus:ring-rose-500/40')}
            >
              <option value="">Select Academic Year</option>
              {(Array.isArray(academicYears) ? academicYears : []).map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name} {year.isCurrent && '(Current)'}
                </option>
              ))}
            </select>
            {errors.academicYearId && (
              <p className="mt-1 text-xs text-rose-500">{errors.academicYearId.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="startDate" className="label">
                Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                {...register('startDate')}
                id="startDate"
                type="date"
                className={cn('input tabular-nums', errors.startDate && 'border-rose-500 focus:ring-rose-500/40')}
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-rose-500">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="endDate" className="label">
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                {...register('endDate')}
                id="endDate"
                type="date"
                className={cn('input tabular-nums', errors.endDate && 'border-rose-500 focus:ring-rose-500/40')}
              />
              {errors.endDate && (
                <p className="mt-1 text-xs text-rose-500">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="registrationDeadline" className="label">
              Registration Deadline
            </label>
            <input
              {...register('registrationDeadline')}
              id="registrationDeadline"
              type="date"
              className={cn('input tabular-nums', errors.registrationDeadline && 'border-rose-500 focus:ring-rose-500/40')}
            />
            {errors.registrationDeadline && (
              <p className="mt-1 text-xs text-rose-500">{errors.registrationDeadline.message}</p>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            <label htmlFor="isCurrent" className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                {...register('isCurrent')}
                id="isCurrent"
                type="checkbox"
                className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
              />
              Set as Current Semester
            </label>

            <label htmlFor="isActive" className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                {...register('isActive')}
                id="isActive"
                type="checkbox"
                className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
              />
              Active
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isSubmitting}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'create' ? 'Create Semester' : 'Update Semester'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}