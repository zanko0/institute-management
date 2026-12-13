'use client'

import { useEffect } from 'react'
import { X, Save, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils'

const feeCategorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  code: z.string().min(2, 'Code must be at least 2 characters').max(20, 'Code must be at most 20 characters'),
  description: z.string().optional(),
  isRecurring: z.boolean(),
  isActive: z.boolean(),
}).strict()

type FeeCategoryFormData = z.infer<typeof feeCategorySchema>

interface FeeCategoryFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialData?: {
    id: string
    name: string
    code: string
    description: string | null
    isRecurring: boolean
    isActive: boolean
  } | null
  isLoading?: boolean
}

export function FeeCategoryForm({ isOpen, onClose, onSuccess, initialData, isLoading = false }: FeeCategoryFormProps) {
  const isEditing = !!initialData

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeeCategoryFormData>({
    resolver: zodResolver(feeCategorySchema),
    defaultValues: {
      name: '',
      code: '',
      description: '',
      isRecurring: false,
      isActive: true,
    },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        code: initialData.code,
        description: initialData.description || '',
        isRecurring: initialData.isRecurring,
        isActive: initialData.isActive,
      })
    } else {
      reset({
        name: '',
        code: '',
        description: '',
        isRecurring: false,
        isActive: true,
      })
    }
  }, [initialData, reset])

  // Don't render if not open
  if (!isOpen) return null

  const onSubmit = async (data: FeeCategoryFormData) => {
    try {
      const url = isEditing ? `/api/finance/categories/${initialData!.id}` : '/api/finance/categories'
      const method = isEditing ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save fee category')
      }

      onSuccess()
      onClose()
    } catch (e) {
      console.error('Failed to save fee category:', e)
      alert(e instanceof Error ? e.message : 'Failed to save fee category')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Fee Category' : 'Create Fee Category'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label htmlFor="name" className="label">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              {...register('name')}
              className={cn('input', errors.name && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="code" className="label">
              Code <span className="text-red-500">*</span>
            </label>
            <input
              id="code"
              type="text"
              {...register('code')}
              className={cn('input', errors.code && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
              maxLength={20}
            />
            {errors.code && <p className="mt-1 text-sm text-red-500">{errors.code.message}</p>}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Unique identifier (e.g., TUITION, EXAM, LIBRARY)</p>
          </div>

          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea
              id="description"
              {...register('description')}
              rows={3}
              className={cn('input', errors.description && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
            />
            {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="isRecurring"
              type="checkbox"
              {...register('isRecurring')}
              className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              disabled={isSubmitting || isLoading}
            />
            <label htmlFor="isRecurring" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              Recurring fee (automatically applied each term)
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="isActive"
              type="checkbox"
              {...register('isActive')}
              className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              disabled={isSubmitting || isLoading}
            />
            <label htmlFor="isActive" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              Active
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting || isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoading}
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
                  {isEditing ? 'Update' : 'Create'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}