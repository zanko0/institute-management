'use client'

import { useEffect } from 'react'
import { X, Save, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils'

const paymentSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  invoiceId: z.string().optional(),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'CARD', 'ONLINE', 'OTHER']),
  transactionRef: z.string().optional(),
  paymentDate: z.string().min(1, 'Payment date is required'),
  notes: z.string().optional(),
})

type PaymentFormData = z.infer<typeof paymentSchema>

interface PaymentFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialData?: {
    id: string
    studentId: string
    invoiceId: string | null
    amount: number
    paymentMethod: 'CASH' | 'BANK_TRANSFER' | 'CARD' | 'ONLINE' | 'OTHER'
    transactionRef: string | null
    paymentDate: string
    notes: string | null
  } | null
  students?: { id: string; studentId: string; user: { firstName: string; lastName: string } }[]
  invoices?: { id: string; invoiceNumber: string; outstandingAmount: number; studentId: string }[]
  isLoading?: boolean
}

export function PaymentForm({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  students = [],
  invoices = [],
  isLoading = false,
}: PaymentFormProps) {
  const isEditing = !!initialData

  // Don't render if not open
  if (!isOpen) return null

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      studentId: '',
      invoiceId: '',
      amount: 0,
      paymentMethod: 'CASH',
      transactionRef: '',
      paymentDate: new Date().toISOString().split('T')[0],
      notes: '',
    },
  })

  const selectedStudent = watch('studentId')
  const filteredInvoices = invoices.filter(i => i.studentId === selectedStudent && i.outstandingAmount > 0)

  useEffect(() => {
    if (initialData) {
      const paymentDate = initialData.paymentDate ? new Date(initialData.paymentDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      reset({
        studentId: initialData.studentId,
        invoiceId: initialData.invoiceId || '',
        amount: initialData.amount,
        paymentMethod: initialData.paymentMethod as 'CASH' | 'BANK_TRANSFER' | 'CARD' | 'ONLINE' | 'OTHER',
        transactionRef: initialData.transactionRef || '',
        paymentDate,
        notes: initialData.notes || '',
      })
    } else {
      reset({
        studentId: '',
        invoiceId: '',
        amount: 0,
        paymentMethod: 'CASH',
        transactionRef: '',
        paymentDate: new Date().toISOString().split('T')[0],
        notes: '',
      })
    }
  }, [initialData, reset])

  const onSubmit = async (data: PaymentFormData) => {
    try {
      const url = isEditing ? `/api/finance/payments/${initialData!.id}` : '/api/finance/payments'
      const method = isEditing ? 'PATCH' : 'POST'

      const payload = {
        ...data,
        invoiceId: data.invoiceId || null,
        transactionRef: data.transactionRef || null,
        paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString() : new Date().toISOString(),
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save payment')
      }

      onSuccess()
      onClose()
    } catch (e) {
      console.error('Failed to save payment:', e)
      alert(e instanceof Error ? e.message : 'Failed to save payment')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Payment' : 'Record Payment'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label htmlFor="studentId" className="label">
              Student <span className="text-red-500">*</span>
            </label>
            <select
              id="studentId"
              {...register('studentId')}
              className={cn('input', errors.studentId && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading || isEditing}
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
            <label htmlFor="invoiceId" className="label">Invoice (Optional)</label>
            <select
              id="invoiceId"
              {...register('invoiceId')}
              className={cn('input', errors.invoiceId && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading || filteredInvoices.length === 0}
            >
              <option value="">No invoice (general payment)</option>
              {filteredInvoices.map(inv => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} - Outstanding: ${inv.outstandingAmount.toFixed(2)}
                </option>
              ))}
            </select>
            {filteredInvoices.length === 0 && !isEditing && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Select a student with outstanding invoices first</p>
            )}
            {isEditing && initialData?.invoiceId && !filteredInvoices.some(i => i.id === initialData.invoiceId) && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Invoice is linked but not shown in dropdown</p>
            )}
          </div>

          <div>
            <label htmlFor="amount" className="label">
              Amount <span className="text-red-500">*</span>
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              {...register('amount')}
              className={cn('input', errors.amount && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
            />
            {errors.amount && <p className="mt-1 text-sm text-red-500">{errors.amount.message}</p>}
          </div>

          <div>
            <label htmlFor="paymentMethod" className="label">
              Payment Method <span className="text-red-500">*</span>
            </label>
            <select
              id="paymentMethod"
              {...register('paymentMethod')}
              className={cn('input', errors.paymentMethod && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
            >
              <option value="CASH">Cash</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CARD">Card</option>
              <option value="ONLINE">Online</option>
              <option value="OTHER">Other</option>
            </select>
            {errors.paymentMethod && <p className="mt-1 text-sm text-red-500">{errors.paymentMethod.message}</p>}
          </div>

          <div>
            <label htmlFor="transactionRef" className="label">Transaction Reference</label>
            <input
              id="transactionRef"
              type="text"
              {...register('transactionRef')}
              className={cn('input', errors.transactionRef && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
              placeholder="Transaction ID, check number, etc."
            />
            {errors.transactionRef && <p className="mt-1 text-sm text-red-500">{errors.transactionRef.message}</p>}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Optional reference for tracking</p>
          </div>

          <div>
            <label htmlFor="paymentDate" className="label">
              Payment Date <span className="text-red-500">*</span>
            </label>
            <input
              id="paymentDate"
              type="date"
              {...register('paymentDate')}
              className={cn('input', errors.paymentDate && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
            />
            {errors.paymentDate && <p className="mt-1 text-sm text-red-500">{errors.paymentDate.message}</p>}
          </div>

          <div>
            <label htmlFor="notes" className="label">Notes</label>
            <textarea
              id="notes"
              {...register('notes')}
              rows={3}
              className={cn('input', errors.notes && 'border-red-500 focus:border-red-500 focus:ring-red-500')}
              disabled={isSubmitting || isLoading}
            />
            {errors.notes && <p className="mt-1 text-sm text-red-500">{errors.notes.message}</p>}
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
                  {isEditing ? 'Update' : 'Record'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}