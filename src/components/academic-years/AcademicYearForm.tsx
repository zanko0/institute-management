'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const academicYearSchema = z.object({
  name: z.string().min(1, 'Academic year name is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  isCurrent: z.boolean(),
  isActive: z.boolean(),
})

type AcademicYearFormData = z.infer<typeof academicYearSchema>

interface AcademicYear {
  id: string
  name: string
  startDate: string
  endDate: string
  isCurrent: boolean
  isActive: boolean
}

interface AcademicYearFormProps {
  mode: 'create' | 'edit'
  academicYear?: AcademicYear | null
  onClose: () => void
  onSuccess?: () => void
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
        name: academicYear.name,
        startDate: academicYear.startDate.split('T')[0],
        endDate: academicYear.endDate.split('T')[0],
        isCurrent: academicYear.isCurrent,
        isActive: academicYear.isActive,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Add New Academic Year' : 'Edit Academic Year'}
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
            <label htmlFor="name" className="label">
              Academic Year Name <span className="text-red-500">*</span>
            </label>
            <input
              {...register('name')}
              id="name"
              type="text"
              className={cn('input', errors.name && 'border-red-500 focus:ring-red-500')}
              placeholder="2024-2025"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="startDate" className="label">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                {...register('startDate')}
                id="startDate"
                type="date"
                className={cn('input', errors.startDate && 'border-red-500 focus:ring-red-500')}
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-500">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="endDate" className="label">
                End Date <span className="text-red-500">*</span>
              </label>
              <input
                {...register('endDate')}
                id="endDate"
                type="date"
                className={cn('input', errors.endDate && 'border-red-500 focus:ring-red-500')}
              />
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-500">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('isCurrent')}
              id="isCurrent"
              type="checkbox"
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isCurrent" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Set as Current Academic Year
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('isActive')}
              id="isActive"
              type="checkbox"
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Active
            </label>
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
              {mode === 'create' ? 'Create Academic Year' : 'Update Academic Year'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}