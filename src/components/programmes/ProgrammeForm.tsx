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
    fetch('/api/departments/list')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDepartments(Array.isArray(data) ? data : (data.departments ?? []))
      })
      .catch((err) => console.error('Failed to fetch form data:', err))
  }, [])

  useEffect(() => {
    if (mode === 'edit' && programme) {
      reset({
        name: programme.name || '',
        code: programme.code || '',
        description: programme.description || '',
        departmentId: programme.departmentId || '',
        durationYears: programme.durationYears ?? 4,
        totalCredits: programme.totalCredits ?? 120,
        isActive: programme.isActive ?? true,
      })
    }
  }, [programme, mode, reset])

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'Add New Programme' : 'Edit Programme'}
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="label">
                Programme Name <span className="text-rose-500">*</span>
              </label>
              <input
                {...register('name')}
                id="name"
                type="text"
                className={cn('input', errors.name && 'border-rose-500 focus:ring-rose-500/40')}
                placeholder="Bachelor of Computer Science"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="code" className="label">
                Code <span className="text-rose-500">*</span>
              </label>
              <input
                {...register('code')}
                id="code"
                type="text"
                className={cn('input font-mono uppercase', errors.code && 'border-rose-500 focus:ring-rose-500/40')}
                placeholder="BCS"
              />
              {errors.code && (
                <p className="mt-1 text-xs text-rose-500">{errors.code.message}</p>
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label htmlFor="departmentId" className="label">
                Department <span className="text-rose-500">*</span>
              </label>
              <select
                {...register('departmentId')}
                id="departmentId"
                className={cn('input', errors.departmentId && 'border-rose-500 focus:ring-rose-500/40')}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
              {errors.departmentId && (
                <p className="mt-1 text-xs text-rose-500">{errors.departmentId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="durationYears" className="label">
                Duration (Years) <span className="text-rose-500">*</span>
              </label>
              <input
                {...register('durationYears', { valueAsNumber: true })}
                id="durationYears"
                type="number"
                min={1}
                max={10}
                className={cn('input tabular-nums', errors.durationYears && 'border-rose-500 focus:ring-rose-500/40')}
              />
              {errors.durationYears && (
                <p className="mt-1 text-xs text-rose-500">{errors.durationYears.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="totalCredits" className="label">
                Total Credits <span className="text-rose-500">*</span>
              </label>
              <input
                {...register('totalCredits', { valueAsNumber: true })}
                id="totalCredits"
                type="number"
                min={1}
                max={500}
                className={cn('input tabular-nums', errors.totalCredits && 'border-rose-500 focus:ring-rose-500/40')}
              />
              {errors.totalCredits && (
                <p className="mt-1 text-xs text-rose-500">{errors.totalCredits.message}</p>
              )}
            </div>
          </div>

          <label htmlFor="isActive" className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              {...register('isActive')}
              id="isActive"
              type="checkbox"
              className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
            />
            Active Programme
          </label>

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
              {mode === 'create' ? 'Create Programme' : 'Update Programme'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}