'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save, Loader2, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoanFormProps {
  mode: 'create' | 'edit'
  loan?: {
    id: string
    copyId: string
    borrowerId: string
    dueDate: string
    status: string
    fineAmount: number
    notes: string | null
    copy: { id: string; copyNumber: string; condition: string; book: { id: string; title: string; isbn: string; availableCopies: number } }
    borrower: { id: string; firstName: string; lastName: string; email: string; studentId: string | null }
    returnedBy: { id: string; firstName: string; lastName: string } | null
  }
  onClose: () => void
}

const loanSchema = z.object({
  copyId: z.string().min(1, 'Book copy is required'),
  borrowerId: z.string().min(1, 'Borrower is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  status: z.string().min(1, 'Status is required'),
  fineAmount: z.number().min(0),
  notes: z.string().optional(),
}).strict()

type LoanFormData = z.infer<typeof loanSchema>

export function LoanForm({ mode, loan, onClose }: LoanFormProps) {
  const [copies, setCopies] = useState<Array<{ id: string; copyNumber: string; condition: string; book: { id: string; title: string; isbn: string; availableCopies: number } }>>([])
  const [borrowers, setBorrowers] = useState<Array<{ id: string; firstName: string; lastName: string; email: string; studentId: string | null }>>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoanFormData>({
    resolver: zodResolver(loanSchema),
    defaultValues: {
      copyId: '',
      borrowerId: '',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'ACTIVE',
      fineAmount: 0,
      notes: '',
    } as LoanFormData,
  })

  useEffect(() => {
    fetchCopies()
    fetchBorrowers()
  }, [])

  useEffect(() => {
    if (loan) {
      setValue('copyId', loan.copyId)
      setValue('borrowerId', loan.borrowerId)
      setValue('dueDate', loan.dueDate.split('T')[0])
      setValue('status', loan.status)
      setValue('fineAmount', loan.fineAmount)
      setValue('notes', loan.notes || '')
    }
  }, [loan, setValue])

  const fetchCopies = async () => {
    try {
      const res = await fetch('/api/library/copies/list')
      if (res.ok) {
        const data = await res.json()
        // Filter to only show available copies for new loans
        const filtered = mode === 'create'
          ? data.copies.filter((c: any) => c.status === 'AVAILABLE')
          : data.copies
        setCopies(filtered)
      }
    } catch (e) {
      console.error('Failed to fetch copies:', e)
    }
  }

  const fetchBorrowers = async () => {
    try {
      const res = await fetch('/api/users/list?role=STUDENT')
      if (res.ok) {
        const data = await res.json()
        setBorrowers(data.users || [])
      }
    } catch (e) {
      console.error('Failed to fetch borrowers:', e)
    }
  }

  const onSubmit = async (data: LoanFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const url = mode === 'edit' ? `/api/library/loans/${loan!.id}` : '/api/library/loans'
      const method = mode === 'edit' ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save loan')
      }

      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'RETURNED', label: 'Returned' },
    { value: 'OVERDUE', label: 'Overdue' },
    { value: 'LOST', label: 'Lost' },
  ]

  const selectedCopy = copies.find(c => c.id === watch('copyId'))
  const selectedBorrower = borrowers.find(b => b.id === watch('borrowerId'))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Create New Loan' : loan?.status === 'RETURNED' ? 'Reopen Loan' : 'Return Book'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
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
            <label className="label">Book Copy <span className="text-red-500">*</span></label>
            <select
              {...register('copyId')}
              className={cn('input', errors.copyId && 'border-red-500')}
              disabled={mode === 'edit'}
            >
              <option value="">Select book copy</option>
              {copies.map(copy => (
                <option key={copy.id} value={copy.id}>
                  {copy.book.title} (ISBN: {copy.book.isbn}) - Copy #{copy.copyNumber} ({copy.condition})
                </option>
              ))}
            </select>
            {errors.copyId && <p className="text-sm text-red-500 mt-1">{errors.copyId.message}</p>}
            {selectedCopy && mode === 'create' && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Available copies: {selectedCopy.book.availableCopies}</p>
            )}
          </div>

          <div>
            <label className="label">Borrower <span className="text-red-500">*</span></label>
            <select
              {...register('borrowerId')}
              className={cn('input', errors.borrowerId && 'border-red-500')}
              disabled={mode === 'edit'}
            >
              <option value="">Select borrower</option>
              {borrowers.map(borrower => (
                <option key={borrower.id} value={borrower.id}>
                  {borrower.firstName} {borrower.lastName} {borrower.studentId ? `(${borrower.studentId})` : ''}
                </option>
              ))}
            </select>
            {errors.borrowerId && <p className="text-sm text-red-500 mt-1">{errors.borrowerId.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Due Date <span className="text-red-500">*</span></label>
              <input
                {...register('dueDate')}
                type="date"
                className={cn('input', errors.dueDate && 'border-red-500')}
                min={new Date().toISOString().split('T')[0]}
              />
              {errors.dueDate && <p className="text-sm text-red-500 mt-1">{errors.dueDate.message}</p>}
            </div>

            <div>
              <label className="label">Status <span className="text-red-500">*</span></label>
              <select
                {...register('status')}
                className={cn('input', errors.status && 'border-red-500')}
              >
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.status && <p className="text-sm text-red-500 mt-1">{errors.status.message}</p>}
            </div>
          </div>

          {mode === 'edit' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Fine Amount</label>
                <input
                  {...register('fineAmount', { valueAsNumber: true })}
                  type="number"
                  className="input"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="label">Returned By</label>
                <input
                  type="text"
                  className="input bg-gray-100 dark:bg-gray-700"
                  value={loan?.returnedBy ? `${loan.returnedBy.firstName} ${loan.returnedBy.lastName}` : 'Not returned'}
                  readOnly
                />
              </div>
            </div>
          )}

          <div>
            <label className="label">Notes</label>
            <textarea
              {...register('notes')}
              rows={3}
              className="input"
              placeholder="Additional notes about this loan"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : mode === 'create' ? (
                <>
                  <Save className="w-4 h-4" />
                  Create Loan
                </>
              ) : loan?.status === 'RETURNED' ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  Reopen Loan
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  Return Book
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}