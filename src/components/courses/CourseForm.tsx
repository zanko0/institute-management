'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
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
  const [departments, setDepartments] = useState<Department[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [academicTerms, setAcademicTerms] = useState<AcademicTerm[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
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
    fetchData()
  }, [])

  useEffect(() => {
    if (mode === 'edit' && course) {
      reset({
        name: course.name,
        code: course.code,
        description: course.description || '',
        credits: course.credits,
        departmentId: course.departmentId,
        teacherId: course.teacherId || '',
        academicTermId: course.academicTermId,
        schedule: course.schedule || '',
        classroom: course.classroom || '',
        maxStudents: course.maxStudents,
        isActive: course.isActive,
      })
    }
  }, [course, mode, reset])

  const fetchData = async () => {
    try {
      const [deptRes, teacherRes, termRes] = await Promise.all([
        fetch('/api/departments/list'),
        fetch('/api/teachers/list'),
        fetch('/api/academic-terms/list'),
      ])

      if (deptRes.ok) {
        const data = await deptRes.json()
        setDepartments(data.departments || [])
      }
      if (teacherRes.ok) {
        const data = await teacherRes.json()
        setTeachers(data.teachers || [])
      }
      if (termRes.ok) {
        const data = await termRes.json()
        setAcademicTerms(data.academicTerms || [])
      }
    } catch (err) {
      console.error('Failed to fetch form data:', err)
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'Add New Course' : 'Edit Course'}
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
                Course Name <span className="text-red-500">*</span>
              </label>
              <input
                {...register('name')}
                id="name"
                type="text"
                className={cn('input', errors.name && 'border-red-500 focus:ring-red-500')}
                placeholder="Introduction to Computer Science"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="code" className="label">
                Course Code <span className="text-red-500">*</span>
              </label>
              <input
                {...register('code')}
                id="code"
                type="text"
                className={cn('input', errors.code && 'border-red-500 focus:ring-red-500')}
                placeholder="CS101"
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
              placeholder="Course description..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="credits" className="label">
                Credits <span className="text-red-500">*</span>
              </label>
              <input
                {...register('credits')}
                id="credits"
                type="number"
                min="1"
                max="10"
                className={cn('input', errors.credits && 'border-red-500 focus:ring-red-500')}
              />
              {errors.credits && (
                <p className="mt-1 text-sm text-red-500">{errors.credits.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="maxStudents" className="label">
                Max Students <span className="text-red-500">*</span>
              </label>
              <input
                {...register('maxStudents')}
                id="maxStudents"
                type="number"
                min="1"
                max="500"
                className={cn('input', errors.maxStudents && 'border-red-500 focus:ring-red-500')}
              />
              {errors.maxStudents && (
                <p className="mt-1 text-sm text-red-500">{errors.maxStudents.message}</p>
              )}
            </div>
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
              <label htmlFor="academicTermId" className="label">
                Academic Term <span className="text-red-500">*</span>
              </label>
              <select
                {...register('academicTermId')}
                id="academicTermId"
                className={cn('input', errors.academicTermId && 'border-red-500 focus:ring-red-500')}
              >
                <option value="">Select Academic Term</option>
                {academicTerms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                  </option>
                ))}
              </select>
              {errors.academicTermId && (
                <p className="mt-1 text-sm text-red-500">{errors.academicTermId.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="teacherId" className="label">Teacher (Optional)</label>
            <select
              {...register('teacherId')}
              id="teacherId"
              className="input"
            >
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

          <div className="flex items-center gap-2">
            <input
              {...register('isActive')}
              id="isActive"
              type="checkbox"
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Active Course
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
              {mode === 'create' ? 'Create Course' : 'Update Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}