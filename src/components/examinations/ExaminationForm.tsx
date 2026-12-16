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

  const selectedAcademicYearId = form.watch('academicYearId')
  const filteredSemesters = selectedAcademicYearId
    ? semesters.filter((s) => !s.academicYearId || s.academicYearId === selectedAcademicYearId)
    : semesters

  useEffect(() => {
    if (mode === 'edit' && examination) {
      form.reset({
        name: examination.name,
        courseId: examination.courseId,
        academicYearId: examination.academicYearId,
        semesterId: examination.semesterId,
        examType: examination.examType as any,
        examDate: examination.examDate ? examination.examDate.split('T')[0] : '',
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

      const result = await response.json().catch(() => ({}))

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

  const academicYearField = form.register('academicYearId')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-surface border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 glass-surface border-b border-slate-200/80 dark:border-white/10 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'Create Examination' : 'Edit Examination'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit as any)} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Examination Name *
              </label>
              <input
                {...form.register('name')}
                id="name"
                type="text"
                placeholder="e.g., Midterm Exam - Computer Science"
                className={cn('input', form.formState.errors.name && 'border-rose-500 focus:ring-rose-500')}
              />
              {form.formState.errors.name && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="examType" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Exam Type *
              </label>
              <select {...form.register('examType')} id="examType" className="input">
                {examTypeOptions.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="courseId" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course *
              </label>
              <select
                {...form.register('courseId')}
                id="courseId"
                className={cn('input', form.formState.errors.courseId && 'border-rose-500')}
              >
                <option value="">Select Course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} {course.code && `(${course.code})`}
                  </option>
                ))}
              </select>
              {form.formState.errors.courseId && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.courseId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="teacherId" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Teacher / Examiner *
              </label>
              <select
                {...form.register('teacherId')}
                id="teacherId"
                className={cn('input', form.formState.errors.teacherId && 'border-rose-500')}
              >
                <option value="">Select Teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name} {teacher.employeeId && `(${teacher.employeeId})`}
                  </option>
                ))}
              </select>
              {form.formState.errors.teacherId && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.teacherId.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="academicYearId" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Academic Year *
              </label>
              <select
                {...academicYearField}
                id="academicYearId"
                onChange={(e) => {
                  academicYearField.onChange(e)
                  form.setValue('semesterId', '')
                }}
                className={cn('input', form.formState.errors.academicYearId && 'border-rose-500')}
              >
                <option value="">Select Academic Year</option>
                {academicYears.map((year) => (
                  <option key={year.id} value={year.id}>{year.name}</option>
                ))}
              </select>
              {form.formState.errors.academicYearId && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.academicYearId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="semesterId" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Semester *
              </label>
              <select
                {...form.register('semesterId')}
                id="semesterId"
                className={cn('input', form.formState.errors.semesterId && 'border-rose-500')}
              >
                <option value="">Select Semester</option>
                {filteredSemesters.map((semester) => (
                  <option key={semester.id} value={semester.id}>{semester.name}</option>
                ))}
              </select>
              {form.formState.errors.semesterId && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.semesterId.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="examDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Exam Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  {...form.register('examDate')}
                  id="examDate"
                  type="date"
                  className={cn('input pl-10', form.formState.errors.examDate && 'border-rose-500')}
                />
              </div>
              {form.formState.errors.examDate && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.examDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="maxMarks" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Max Marks *
              </label>
              <input
                {...form.register('maxMarks')}
                id="maxMarks"
                type="number"
                min="1"
                className={cn('input tabular-nums', form.formState.errors.maxMarks && 'border-rose-500')}
              />
              {form.formState.errors.maxMarks && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.maxMarks.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="durationMinutes" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Duration (Minutes) *
              </label>
              <input
                {...form.register('durationMinutes')}
                id="durationMinutes"
                type="number"
                min="1"
                className={cn('input tabular-nums', form.formState.errors.durationMinutes && 'border-rose-500')}
              />
              {form.formState.errors.durationMinutes && (
                <p className="mt-1 text-xs text-rose-500">{form.formState.errors.durationMinutes.message}</p>
              )}
            </div>
          </div>

          {mode === 'edit' && (
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Status
              </label>
              <select {...form.register('status')} id="status" className="input">
                {statusOptions.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="instructions" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Instructions
            </label>
            <textarea
              {...form.register('instructions')}
              id="instructions"
              rows={3}
              placeholder="Any special instructions for the examination..."
              className="input"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/15 rounded-lg hover:bg-slate-50 dark:hover:bg-white/10 disabled:opacity-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 border border-cyan-500/40 rounded-lg disabled:opacity-50 transition-colors"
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