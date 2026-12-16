'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const courseSchema = z.object({
  name: z.string().min(1, 'Course name is required'),
  code: z.string().min(1, 'Course code is required'),
  description: z.string().optional(),
  credits: z.number().min(1, 'Credits must be at least 1').max(10, 'Credits cannot exceed 10'),
  departmentId: z.string().min(1, 'Department is required'),
  teacherId: z.string().optional(),
  academicTermId: z.string().min(1, 'Academic term is required'),
  schedule: z.string().optional(),
  classroom: z.string().optional(),
  maxStudents: z.number().min(1, 'Max students must be at least 1').max(500, 'Max students cannot exceed 500'),
  isActive: z.boolean(),
})

type CourseFormData = z.infer<typeof courseSchema>
type Step = 'details' | 'assignment'

interface Course {
  id: string
  courseId: string
  name: string
  code: string
  description: string | null
  credits: number
  departmentId: string
  teacherId: string | null
  academicTermId: string
  schedule: string | null
  classroom: string | null
  maxStudents: number
  isActive: boolean
}

interface Department {
  id: string
  name: string
  code: string
}

interface Teacher {
  id: string
  teacherId: string
  user: { firstName: string; lastName: string }
}

interface AcademicTerm {
  id: string
  name: string
  startDate: Date
  endDate: Date
}

interface CourseFormProps {
  mode: 'create' | 'edit'
  course?: Course | null
  onClose: () => void
  onSuccess?: () => void
}

export function CourseForm({ mode, course, onClose, onSuccess }: CourseFormProps) {
  const [step, setStep] = useState<Step>('details')
  const [departments, setDepartments] = useState<Department[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [academicTerms, setAcademicTerms] = useState<AcademicTerm[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      credits: 3,
      maxStudents: 30,
      isActive: true,
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, teacherRes, termRes] = await Promise.all([
          fetch('/api/departments/list'),
          fetch('/api/teachers/list'),
          fetch('/api/academic-terms/list'),
        ])

        if (deptRes.ok) {
          const data = await deptRes.json()
          setDepartments(Array.isArray(data) ? data : (data.departments ?? []))
        }
        if (teacherRes.ok) {
          const data = await teacherRes.json()
          setTeachers(Array.isArray(data) ? data : (data.teachers ?? []))
        }
        if (termRes.ok) {
          const data = await termRes.json()
          setAcademicTerms(Array.isArray(data) ? data : (data.academicTerms ?? []))
        }
      } catch (err) {
        console.error('Failed to fetch form data:', err)
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    if (mode === 'edit' && course) {
      reset({
        name: course.name || '',
        code: course.code || '',
        description: course.description || '',
        credits: course.credits ?? 3,
        departmentId: course.departmentId || '',
        teacherId: course.teacherId || '',
        academicTermId: course.academicTermId || '',
        schedule: course.schedule || '',
        classroom: course.classroom || '',
        maxStudents: course.maxStudents ?? 30,
        isActive: course.isActive ?? true,
      })
    }
  }, [course, mode, reset])

  const goToAssignment = async () => {
    const valid = await trigger(['name', 'code', 'credits', 'maxStudents'])
    if (valid) {
      setError(null)
      setStep('assignment')
    }
  }

  const onSubmit = async (data: CourseFormData) => {
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/courses' : `/api/courses/${course?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save course')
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
            {mode === 'create' ? 'Add New Course' : 'Edit Course'}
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

        {/* Step Tabs */}
        <div className="px-6 pt-4 pb-3 flex flex-wrap gap-2 border-b border-slate-200/70 dark:border-white/10">
          <button
            type="button"
            onClick={() => setStep('details')}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
              step === 'details'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            )}
          >
            1. Course Details
          </button>
          <button
            type="button"
            onClick={goToAssignment}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
              step === 'assignment'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            )}
          >
            2. Schedule & Assignment
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          {step === 'details' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="label">
                    Course Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    {...register('name')}
                    id="name"
                    type="text"
                    className={cn('input', errors.name && 'border-rose-500 focus:ring-rose-500/40')}
                    placeholder="Introduction to Computer Science"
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
                    placeholder="CS101"
                  />
                  {errors.code && (
                    <p className="mt-1 text-xs text-rose-500">{errors.code.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="credits" className="label">
                    Credits <span className="text-rose-500">*</span>
                  </label>
                  <input
                    {...register('credits', { valueAsNumber: true })}
                    id="credits"
                    type="number"
                    min={1}
                    max={10}
                    className={cn('input tabular-nums', errors.credits && 'border-rose-500 focus:ring-rose-500/40')}
                  />
                  {errors.credits && (
                    <p className="mt-1 text-xs text-rose-500">{errors.credits.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="maxStudents" className="label">
                    Max Students <span className="text-rose-500">*</span>
                  </label>
                  <input
                    {...register('maxStudents', { valueAsNumber: true })}
                    id="maxStudents"
                    type="number"
                    min={1}
                    max={500}
                    className={cn('input tabular-nums', errors.maxStudents && 'border-rose-500 focus:ring-rose-500/40')}
                  />
                  {errors.maxStudents && (
                    <p className="mt-1 text-xs text-rose-500">{errors.maxStudents.message}</p>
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
                  placeholder="Course description..."
                />
              </div>
            </div>
          )}

          {step === 'assignment' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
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
                  <label htmlFor="academicTermId" className="label">
                    Academic Term <span className="text-rose-500">*</span>
                  </label>
                  <select
                    {...register('academicTermId')}
                    id="academicTermId"
                    className={cn('input', errors.academicTermId && 'border-rose-500 focus:ring-rose-500/40')}
                  >
                    <option value="">Select Academic Term</option>
                    {academicTerms.map((term) => (
                      <option key={term.id} value={term.id}>
                        {term.name}
                      </option>
                    ))}
                  </select>
                  {errors.academicTermId && (
                    <p className="mt-1 text-xs text-rose-500">{errors.academicTermId.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="teacherId" className="label">Teacher (Optional)</label>
                <select {...register('teacherId')} id="teacherId" className="input">
                  <option value="">Unassigned</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.teacherId} - {teacher.user.firstName} {teacher.user.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="schedule" className="label">Schedule</label>
                  <input
                    {...register('schedule')}
                    id="schedule"
                    type="text"
                    className="input"
                    placeholder="Mon/Wed/Fri 10:00-11:00"
                  />
                </div>

                <div>
                  <label htmlFor="classroom" className="label">Classroom</label>
                  <input
                    {...register('classroom')}
                    id="classroom"
                    type="text"
                    className="input"
                    placeholder="Room 101, Building A"
                  />
                </div>
              </div>

              <label htmlFor="isActive" className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                <input
                  {...register('isActive')}
                  id="isActive"
                  type="checkbox"
                  className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
                />
                Active Course
              </label>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <button
              type="button"
              onClick={step === 'details' ? onClose : () => setStep('details')}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 disabled:opacity-50 transition-colors flex items-center gap-1"
            >
              {step === 'assignment' && <ChevronLeft className="w-4 h-4" />}
              {step === 'details' ? 'Cancel' : 'Back'}
            </button>

            {step === 'details' ? (
              <button
                type="button"
                onClick={goToAssignment}
                className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading || isSubmitting}
                className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {mode === 'create' ? 'Create Course' : 'Update Course'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}