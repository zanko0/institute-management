'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const academicYearSchema = z
  .object({
    name: z.string().min(1, 'Academic year name is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    isCurrent: z.boolean(),
    isActive: z.boolean(),
  })
  .refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  })

type AcademicYearFormData = z.infer<typeof academicYearSchema>

interface AcademicYear {
  id: string
  name: string
  startDate: string | Date
  endDate: string | Date
  isCurrent: boolean
  isActive: boolean
}

interface AcademicYearFormProps {
  mode: 'create' | 'edit'
  academicYear?: AcademicYear | null
  onClose: () => void
  onSuccess?: () => void
}

const toDateInputValue = (value?: string | Date | null) => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]
}

export function AcademicYearForm({ mode, academicYear, onClose, onSuccess }: AcademicYearFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AcademicYearFormData>({
    resolver: zodResolver(academicYearSchema),
    defaultValues: {
      isCurrent: false,
      isActive: true,
    },
  })

  useEffect(() => {
    if (mode === 'edit' && academicYear) {
      reset({
        name: academicYear.name || '',
        startDate: toDateInputValue(academicYear.startDate),
        endDate: toDateInputValue(academicYear.endDate),
        isCurrent: academicYear.isCurrent ?? false,
        isActive: academicYear.isActive ?? true,
      })
    }
  }, [academicYear, mode, reset])

  const onSubmit = async (data: AcademicYearFormData) => {
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/academic-years' : `/api/academic-years/${academicYear?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save academic year')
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
            {mode === 'create' ? 'Add New Academic Year' : 'Edit Academic Year'}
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
              Academic Year Name <span className="text-rose-500">*</span>
            </label>
            <input
              {...register('name')}
              id="name"
              type="text"
              className={cn('input tabular-nums', errors.name && 'border-rose-500 focus:ring-rose-500/40')}
              placeholder="2025-2026"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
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

          <div className="space-y-2.5 pt-1">
            <label htmlFor="isCurrent" className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                {...register('isCurrent')}
                id="isCurrent"
                type="checkbox"
                className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
              />
              Set as Current Academic Year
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
              {mode === 'create' ? 'Create Academic Year' : 'Update Academic Year'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}