'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

const examTypeOptions = ['MIDTERM', 'FINAL', 'QUIZ', 'ASSIGNMENT', 'PROJECT', 'PRACTICAL'] as const
const statusOptions = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

const examSchema = z.object({
  name: z.string().min(1, 'Examination name is required'),
  courseId: z.string().min(1, 'Course is required'),
  academicYearId: z.string().min(1, 'Academic year is required'),
  semesterId: z.string().min(1, 'Semester is required'),
  examType: z.enum(examTypeOptions),
  examDate: z.string().min(1, 'Exam date is required'),
  maxMarks: z.coerce.number().min(1, 'Max marks must be at least 1'),
  durationMinutes: z.coerce.number().min(1, 'Duration must be at least 1 minute'),
  teacherId: z.string().min(1, 'Teacher is required'),
  instructions: z.string().optional(),
  status: z.enum(statusOptions).default('DRAFT'),
})

type ExamFormData = z.infer<typeof examSchema>

interface Option {
  id: string
  name: string
  code?: string
  employeeId?: string
  academicYearId?: string
}

interface ExaminationFormProps {
  mode: 'create' | 'edit'
  examination?: {
    id: string
    name: string
    courseId: string
    academicYearId: string
    semesterId: string
    examType: string
    examDate: string
    maxMarks: number
    durationMinutes: number
    teacherId: string
    instructions?: string
    status: string
  }
  courses: Option[]
  academicYears: Option[]
  semesters: Option[]
  teachers: Option[]
  onClose: () => void
  onSuccess: () => void
}

export function ExaminationForm({
  mode,
  examination,
  courses,
  academicYears,
  semesters,
  teachers,
  onClose,
  onSuccess,
}: ExaminationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filteredSemesters, setFilteredSemesters] = useState<Option[]>(semesters)

  const form = useForm<ExamFormData>({
    resolver: zodResolver(examSchema) as any,
    defaultValues: {
      name: '',
      courseId: '',
      academicYearId: '',
      semesterId: '',
      examType: 'MIDTERM',
      examDate: '',
      maxMarks: 100,
      durationMinutes: 60,
      teacherId: '',
      instructions: '',
      status: 'DRAFT',
    },
  })

  // Filter semesters based on selected academic year
  useEffect(() => {
    const academicYearId = form.watch('academicYearId')
    if (academicYearId) {
      setFilteredSemesters(semesters.filter(s => s.academicYearId === academicYearId))
    } else {
      setFilteredSemesters(semesters)
    }
    form.setValue('semesterId', '')
  }, [form, semesters])

  // Set default values when editing
  useEffect(() => {
    if (mode === 'edit' && examination) {
      form.reset({
        name: examination.name,
        courseId: examination.courseId,
        academicYearId: examination.academicYearId,
        semesterId: examination.semesterId,
        examType: examination.examType as any,
        examDate: examination.examDate.split('T')[0],
        maxMarks: examination.maxMarks,
        durationMinutes: examination.durationMinutes,
        teacherId: examination.teacherId,
        instructions: examination.instructions || '',
        status: examination.status as any,
      })
    }
  }, [mode, examination, form])

  const onSubmit = async (data: ExamFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/examinations' : `/api/examinations/${examination?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save examination')
      }

      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Create Examination' : 'Edit Examination'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit as any)} className="p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Examination Name *
              </label>
              <input
                {...form.register('name')}
                id="name"
                type="text"
                placeholder="e.g., Midterm Exam - Computer Science"
                className={cn(
                  'w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500',
                  form.formState.errors.name && 'border-red-500 focus:ring-red-500'
                )}
              />
              {form.formState.errors.name && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="examType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Exam Type *
              </label>
              <select
                {...form.register('examType')}
                id="examType"
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {examTypeOptions.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="courseId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Course *
              </label>
              <select
                {...form.register('courseId')}
                id="courseId"
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name} {course.code && `(${course.code})`}
                  </option>
                ))}
              </select>
              {form.formState.errors.courseId && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.courseId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="teacherId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Teacher/Examiner *
              </label>
              <select
                {...form.register('teacherId')}
                id="teacherId"
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Teacher</option>
                {teachers.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name} {teacher.employeeId && `(${teacher.employeeId})`}
                  </option>
                ))}
              </select>
              {form.formState.errors.teacherId && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.teacherId.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="academicYearId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Academic Year *
              </label>
              <select
                {...form.register('academicYearId')}
                id="academicYearId"
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Academic Year</option>
                {academicYears.map(year => (
                  <option key={year.id} value={year.id}>{year.name}</option>
                ))}
              </select>
              {form.formState.errors.academicYearId && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.academicYearId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="semesterId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Semester *
              </label>
              <select
                {...form.register('semesterId')}
                id="semesterId"
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select Semester</option>
                {filteredSemesters.map(semester => (
                  <option key={semester.id} value={semester.id}>{semester.name}</option>
                ))}
              </select>
              {form.formState.errors.semesterId && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.semesterId.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="examDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Exam Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...form.register('examDate')}
                  id="examDate"
                  type="date"
                  className={cn(
                    'w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500',
                    form.formState.errors.examDate && 'border-red-500 focus:ring-red-500'
                  )}
                />
              </div>
              {form.formState.errors.examDate && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.examDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="maxMarks" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Marks *
              </label>
              <input
                {...form.register('maxMarks')}
                id="maxMarks"
                type="number"
                min="1"
                className={cn(
                  'w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500',
                  form.formState.errors.maxMarks && 'border-red-500 focus:ring-red-500'
                )}
              />
              {form.formState.errors.maxMarks && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.maxMarks.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="durationMinutes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Duration (Minutes) *
              </label>
              <input
                {...form.register('durationMinutes')}
                id="durationMinutes"
                type="number"
                min="1"
                className={cn(
                  'w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500',
                  form.formState.errors.durationMinutes && 'border-red-500 focus:ring-red-500'
                )}
              />
              {form.formState.errors.durationMinutes && (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.durationMinutes.message}</p>
              )}
            </div>
          </div>

          {mode === 'edit' && (
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                {...form.register('status')}
                id="status"
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Instructions
            </label>
            <textarea
              {...form.register('instructions')}
              id="instructions"
              rows={3}
              placeholder="Any special instructions for the examination..."
              className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {mode === 'create' ? 'Create' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}