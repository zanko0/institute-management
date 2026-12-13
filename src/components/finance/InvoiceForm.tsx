'use client'

import { useEffect } from 'react'
import { X, Save, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils'

const invoiceSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  feeCategoryId: z.string().min(1, 'Fee category is required'),
  academicYearId: z.string().min(1, 'Academic year is required'),
  semesterId: z.string().optional(),
  amountDue: z.number().min(0.01, 'Amount must be greater than 0'),
  discount: z.number().min(0),
  additionalCharges: z.number().min(0),
  dueDate: z.string().min(1, 'Due date is required'),
  description: z.string().optional(),
  status: z.enum(['PENDING', 'PARTIAL', 'COMPLETED', 'CANCELLED', 'OVERDUE']),
})

type InvoiceFormData = z.infer<typeof invoiceSchema>

interface InvoiceFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialData?: {
    id: string
    studentId: string
    feeCategoryId: string
    academicYearId: string
    semesterId: string | null
    amountDue: number
    discount: number
    additionalCharges: number
    dueDate: string
    description: string | null
    status: 'PENDING' | 'PARTIAL' | 'COMPLETED' | 'CANCELLED' | 'OVERDUE'
  } | null
  students?: { id: string; studentId: string; user: { firstName: string; lastName: string } }[]
  feeCategories?: { id: string; name: string; code: string }[]
  academicYears?: { id: string; name: string }[]
  semesters?: { id: string; name: string; academicYearId: string }[]
  isLoading?: boolean
}

export function InvoiceForm({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  students = [],
  feeCategories = [],
  academicYears = [],
  semesters = [],
  isLoading = false,
}: InvoiceFormProps) {
  const isEditing = !!initialData

  // Don't render if not open
  if (!isOpen) return null

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      studentId: '',
      feeCategoryId: '',
      academicYearId: '',
      semesterId: '',
      amountDue: 0,
      discount: 0,
      additionalCharges: 0,
      dueDate: '',
      description: '',
      status: 'PENDING' as const,
    },
  })

  const selectedAcademicYear = watch('academicYearId')
  const filteredSemesters = semesters.filter(s => s.academicYearId === selectedAcademicYear)

  useEffect(() => {
    if (initialData) {
      const dueDate = initialData.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : ''
      reset({
        studentId: initialData.studentId,
        feeCategoryId: initialData.feeCategoryId,
        academicYearId: initialData.academicYearId,
        semesterId: initialData.semesterId || '',
        amountDue: initialData.amountDue,
        discount: initialData.discount,
        additionalCharges: initialData.additionalCharges,
        dueDate,
        description: initialData.description || '',
        status: initialData.status,
      })
    } else {
      reset({
        studentId: '',
        feeCategoryId: '',
        academicYearId: '',
        semesterId: '',
        amountDue: 0,
        discount: 0,
        additionalCharges: 0,
        dueDate: '',
        description: '',
        status: 'PENDING' as const,
      })
    }
  }, [initialData, reset])

  const onSubmit = async (data: InvoiceFormData) => {
    try {
      const url = isEditing ? `/api/finance/invoices/${initialData!.id}` : '/api/finance/invoices'
      const method = isEditing ? 'PATCH' : 'POST'

      const payload = {
        ...data,
        semesterId: data.semesterId || null,
        discount: data.discount,
        additionalCharges: data.additionalCharges,
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save invoice')
      }

      onSuccess()
      onClose()
    } catch (e) {
      console.error('Failed to save invoice:', e)
      alert(e instanceof Error ? e.message : 'Failed to save invoice')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Invoice' : 'Create Invoice'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="studentId" className="label">
                Student <span className="text-red-500">*</span>
              </label>
              <select
                id="studentId"
                {...register('studentId')}
                className={cn('input', errors.studentId && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              >
                <option value="">Select student</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.studentId} - {s.user.firstName} {s.user.lastName}
                  </option>
                ))}
              </select>
              {errors.studentId && <p className="mt-1 text-sm text-red-500">{errors.studentId.message}</p>}
            </div>

            <div>
              <label htmlFor="feeCategoryId" className="label">
                Fee Category <span className="text-red-500">*</span>
              </label>
              <select
                id="feeCategoryId"
                {...register('feeCategoryId')}
                className={cn('input', errors.feeCategoryId && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              >
                <option value="">Select fee category</option>
                {feeCategories.map(fc => (
                  <option key={fc.id} value={fc.id}>
                    {fc.name} ({fc.code})
                  </option>
                ))}
              </select>
              {errors.feeCategoryId && <p className="mt-1 text-sm text-red-500">{errors.feeCategoryId.message}</p>}
            </div>

            <div>
              <label htmlFor="academicYearId" className="label">
                Academic Year <span className="text-red-500">*</span>
              </label>
              <select
                id="academicYearId"
                {...register('academicYearId')}
                className={cn('input', errors.academicYearId && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              >
                <option value="">Select academic year</option>
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.name}</option>
                ))}
              </select>
              {errors.academicYearId && <p className="mt-1 text-sm text-red-500">{errors.academicYearId.message}</p>}
            </div>

            <div>
              <label htmlFor="semesterId" className="label">Semester</label>
              <select
                id="semesterId"
                {...register('semesterId')}
                className={cn('input', errors.semesterId && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading || filteredSemesters.length === 0}
              >
                <option value="">Select semester</option>
                {filteredSemesters.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {filteredSemesters.length === 0 && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Select academic year first</p>
              )}
            </div>

            <div>
              <label htmlFor="amountDue" className="label">
                Amount Due <span className="text-red-500">*</span>
              </label>
              <input
                id="amountDue"
                type="number"
                step="0.01"
                min="0.01"
                {...register('amountDue')}
                className={cn('input', errors.amountDue && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              />
              {errors.amountDue && <p className="mt-1 text-sm text-red-500">{errors.amountDue.message}</p>}
            </div>

            <div>
              <label htmlFor="discount" className="label">Discount</label>
              <input
                id="discount"
                type="number"
                step="0.01"
                min="0"
                {...register('discount')}
                className={cn('input', errors.discount && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              />
              {errors.discount && <p className="mt-1 text-sm text-red-500">{errors.discount.message}</p>}
            </div>

            <div>
              <label htmlFor="additionalCharges" className="label">Additional Charges</label>
              <input
                id="additionalCharges"
                type="number"
                step="0.01"
                min="0"
                {...register('additionalCharges')}
                className={cn('input', errors.additionalCharges && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              />
              {errors.additionalCharges && <p className="mt-1 text-sm text-red-500">{errors.additionalCharges.message}</p>}
            </div>

            <div>
              <label htmlFor="dueDate" className="label">
                Due Date <span className="text-red-500">*</span>
              </label>
              <input
                id="dueDate"
                type="date"
                {...register('dueDate')}
                className={cn('input', errors.dueDate && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading}
              />
              {errors.dueDate && <p className="mt-1 text-sm text-red-500">{errors.dueDate.message}</p>}
            </div>

            <div>
              <label htmlFor="status" className="label">Status</label>
              <select
                id="status"
                {...register('status')}
                className={cn('input', errors.status && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
                disabled={isSubmitting || isLoading || !isEditing}
              >
                <option value="PENDING">Pending</option>
                <option value="PARTIAL">Partial</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="OVERDUE">Overdue</option>
              </select>
              {!isEditing && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">New invoices start as Pending</p>}
            </div>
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