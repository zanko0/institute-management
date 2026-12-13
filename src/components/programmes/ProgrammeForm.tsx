'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const programmeSchema = z.object({
  name: z.string().min(1, 'Programme name is required'),
  code: z.string().min(1, 'Programme code is required'),
  description: z.string().optional(),
  departmentId: z.string().min(1, 'Department is required'),
  durationYears: z.number().min(1, 'Duration must be at least 1 year').max(10, 'Duration cannot exceed 10 years'),
  totalCredits: z.number().min(1, 'Total credits must be at least 1').max(500, 'Total credits cannot exceed 500'),
  isActive: z.boolean(),
})

type ProgrammeFormData = z.infer<typeof programmeSchema>

interface Programme {
  id: string
  code: string
  name: string
  description: string | null
  departmentId: string
  durationYears: number
  totalCredits: number
  isActive: boolean
}

interface Department {
  id: string
  name: string
  code: string
}

interface ProgrammeFormProps {
  mode: 'create' | 'edit'
  programme?: Programme | null
  onClose: () => void
  onSuccess?: () => void
}

export function ProgrammeForm({ mode, programme, onClose, onSuccess }: ProgrammeFormProps) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProgrammeFormData>({
    resolver: zodResolver(programmeSchema),
    defaultValues: {
      durationYears: 4,
      totalCredits: 120,
      isActive: true,
    },
  })

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (mode === 'edit' && programme) {
      reset({
        name: programme.name,
        code: programme.code,
        description: programme.description || '',
        departmentId: programme.departmentId,
        durationYears: programme.durationYears,
        totalCredits: programme.totalCredits,
        isActive: programme.isActive,
      })
    }
  }, [programme, mode, reset])

  const fetchData = async () => {
    try {
      const deptRes = await fetch('/api/departments/list')
      if (deptRes.ok) {
        const data = await deptRes.json()
        setDepartments(data.departments || [])
      }
    } catch (err) {
      console.error('Failed to fetch form data:', err)
    }
  }

  const onSubmit = async (data: ProgrammeFormData) => {
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/programmes' : `/api/programmes/${programme?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save programme')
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
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Add New Programme' : 'Edit Programme'}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">
                Programme Name <span className="text-red-500">*</span>
              </label>
              <input
                {...register('name')}
                id="name"
                type="text"
                className={cn('input', errors.name && 'border-red-500 focus:ring-red-500')}
                placeholder="Bachelor of Computer Science"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="code" className="label">
                Programme Code <span className="text-red-500">*</span>
              </label>
              <input
                {...register('code')}
                id="code"
                type="text"
                className={cn('input', errors.code && 'border-red-500 focus:ring-red-500')}
                placeholder="BCS"
              />
              {errors.code && (
                <p className="mt-1 text-sm text-red-500">{errors.code.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea
              {...register('description')}
              id="description"
              rows={3}
              className="input"
              placeholder="Programme description..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="departmentId" className="label">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                {...register('departmentId')}
                id="departmentId"
                className={cn('input', errors.departmentId && 'border-red-500 focus:ring-red-500')}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
              {errors.departmentId && (
                <p className="mt-1 text-sm text-red-500">{errors.departmentId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="durationYears" className="label">
                Duration (Years) <span className="text-red-500">*</span>
              </label>
              <input
                {...register('durationYears')}
                id="durationYears"
                type="number"
                min="1"
                max="10"
                className={cn('input', errors.durationYears && 'border-red-500 focus:ring-red-500')}
              />
              {errors.durationYears && (
                <p className="mt-1 text-sm text-red-500">{errors.durationYears.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="totalCredits" className="label">
              Total Credits <span className="text-red-500">*</span>
            </label>
            <input
              {...register('totalCredits')}
              id="totalCredits"
              type="number"
              min="1"
              max="500"
              className={cn('input', errors.totalCredits && 'border-red-500 focus:ring-red-500')}
            />
            {errors.totalCredits && (
              <p className="mt-1 text-sm text-red-500">{errors.totalCredits.message}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              {...register('isActive')}
              id="isActive"
              type="checkbox"
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Active Programme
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
              {mode === 'create' ? 'Create Programme' : 'Update Programme'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}