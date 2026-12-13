'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save, Loader2, User, Tag, Book } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BookFormProps {
  mode: 'create' | 'edit'
  book?: {
    id: string
    title: string
    isbn: string
    author: string | null
    category: string | null
    publisher: string | null
    publicationYear: number | null
    edition: string | null
    totalCopies: number
    availableCopies: number
    shelfLocation: string | null
    description: string | null
    status: string
  }
  onClose: () => void
}

const bookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  isbn: z.string().min(1, 'ISBN is required'),
  author: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  publisher: z.string().optional(),
  publicationYear: z.number().nullable().optional(),
  edition: z.string().optional(),
  totalCopies: z.number().min(1, 'At least 1 copy required'),
  availableCopies: z.number().min(0, 'Available copies cannot be negative'),
  shelfLocation: z.string().optional(),
  description: z.string().optional(),
  status: z.string().min(1, 'Status is required'),
}).strict()

type BookFormData = z.infer<typeof bookSchema>

export function BookForm({ mode, book, onClose }: BookFormProps) {
  const [categories, setCategories] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookFormData>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: '',
      isbn: '',
      author: '',
      category: '',
      publisher: '',
      publicationYear: null,
      edition: '',
      totalCopies: 1,
      availableCopies: 1,
      shelfLocation: '',
      description: '',
      status: 'AVAILABLE',
    } as BookFormData,
  })

  const watchedTotalCopies = watch('totalCopies')
  const watchedAvailableCopies = watch('availableCopies')

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    if (book) {
      setValue('title', book.title)
      setValue('isbn', book.isbn)
      setValue('author', book.author || '')
      setValue('category', book.category || '')
      setValue('publisher', book.publisher || '')
      setValue('publicationYear', book.publicationYear)
      setValue('edition', book.edition || '')
      setValue('totalCopies', book.totalCopies)
      setValue('availableCopies', book.availableCopies)
      setValue('shelfLocation', book.shelfLocation || '')
      setValue('description', book.description || '')
      setValue('status', book.status)
    }
  }, [book, setValue])

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/library/categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data.categories?.map((c: { name: string }) => c.name) || [])
      }
    } catch (e) {
      console.error('Failed to fetch categories:', e)
    }
  }

  const onSubmit = async (data: BookFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const url = mode === 'edit' ? `/api/library/books/${book!.id}` : '/api/library/books'
      const method = mode === 'edit' ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save book')
      }

      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusOptions = [
    { value: 'AVAILABLE', label: 'Available' },
    { value: 'BORROWED', label: 'Borrowed' },
    { value: 'RESERVED', label: 'Reserved' },
    { value: 'LOST', label: 'Lost' },
    { value: 'DAMAGED', label: 'Damaged' },
    { value: 'ARCHIVED', label: 'Archived' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Add New Book' : 'Edit Book'}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Title <span className="text-red-500">*</span></label>
              <input
                {...register('title')}
                className={cn('input', errors.title && 'border-red-500')}
                placeholder="Book title"
              />
              {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="label">ISBN <span className="text-red-500">*</span></label>
              <input
                {...register('isbn')}
                className={cn('input', errors.isbn && 'border-red-500')}
                placeholder="ISBN-10 or ISBN-13"
              />
              {errors.isbn && <p className="text-sm text-red-500 mt-1">{errors.isbn.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Author <span className="text-red-500">*</span></label>
              <input
                {...register('author')}
                className={cn('input', errors.author && 'border-red-500')}
                placeholder="Author name"
              />
              {errors.author && <p className="text-sm text-red-500 mt-1">{errors.author.message}</p>}
            </div>

            <div>
              <label className="label">Category <span className="text-red-500">*</span></label>
              <select
                {...register('category')}
                className={cn('input', errors.category && 'border-red-500')}
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <p className="text-sm text-red-500 mt-1">{errors.category.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Publisher</label>
              <input
                {...register('publisher')}
                className="input"
                placeholder="Publisher name"
              />
            </div>

            <div>
              <label className="label">Publication Year</label>
              <input
                {...register('publicationYear', { valueAsNumber: true })}
                type="number"
                className="input"
                placeholder="e.g., 2023"
                min={1000}
                max={new Date().getFullYear() + 1}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Edition</label>
              <input
                {...register('edition')}
                className="input"
                placeholder="e.g., 1st, 2nd, Revised"
              />
            </div>

            <div>
              <label className="label">Shelf Location</label>
              <input
                {...register('shelfLocation')}
                className="input"
                placeholder="e.g., Shelf A-3, Floor 2"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Total Copies <span className="text-red-500">*</span></label>
              <input
                {...register('totalCopies', { valueAsNumber: true })}
                type="number"
                className={cn('input', errors.totalCopies && 'border-red-500')}
                min={1}
              />
              {errors.totalCopies && <p className="text-sm text-red-500 mt-1">{errors.totalCopies.message}</p>}
            </div>

            <div>
              <label className="label">Available Copies <span className="text-red-500">*</span></label>
              <input
                {...register('availableCopies', { valueAsNumber: true })}
                type="number"
                className={cn('input', errors.availableCopies && 'border-red-500')}
                min={0}
                max={watchedTotalCopies || 999}
              />
              {errors.availableCopies && <p className="text-sm text-red-500 mt-1">{errors.availableCopies.message}</p>}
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

          <div>
            <label className="label">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              className="input"
              placeholder="Book description, summary, or notes"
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
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {mode === 'create' ? 'Create Book' : 'Save Changes'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}