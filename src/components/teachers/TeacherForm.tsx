'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const teacherSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  employeeId: z.string().min(1, 'Employee ID is required'),
  departmentId: z.string().min(1, 'Department is required'),
  specialization: z.string().optional(),
  qualifications: z.string().optional(),
  hireDate: z.string().min(1, 'Hire date is required'),
  employmentStatus: z.string().min(1, 'Employment status is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
})

type TeacherFormData = z.infer<typeof teacherSchema>

interface Teacher {
  id: string
  teacherId: string
  employeeId: string
  userId: string
  departmentId: string
  specialization: string | null
  qualifications: string | null
  hireDate: string | Date
  employmentStatus: string
  user: {
    firstName: string
    lastName: string
    email: string
    phone: string | null
  }
}

interface Department {
  id: string
  name: string
  code: string
}

interface TeacherFormProps {
  mode: 'create' | 'edit'
  teacher?: Teacher | null
  onClose: () => void
  onSuccess?: () => void
}

export function TeacherForm({ mode, teacher, onClose, onSuccess }: TeacherFormProps) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      employmentStatus: 'ACTIVE',
      hireDate: new Date().toISOString().split('T')[0],
    },
  })

  useEffect(() => {
    fetchDepartments()
  }, [])

  useEffect(() => {
    if (mode === 'edit' && teacher) {
      reset({
        firstName: teacher.user.firstName,
        lastName: teacher.user.lastName,
        email: teacher.user.email,
        phone: teacher.user.phone || '',
        employeeId: teacher.employeeId,
        departmentId: teacher.departmentId,
        specialization: teacher.specialization || '',
        qualifications: teacher.qualifications || '',
        hireDate: new Date(teacher.hireDate).toISOString().split('T')[0],
        employmentStatus: teacher.employmentStatus,
        password: '',
      })
    }
  }, [teacher, mode, reset])

  const fetchDepartments = async () => {
    try {
      const response = await fetch('/api/departments/list')
      if (response.ok) {
        const data = await response.json()
        setDepartments(data.departments || [])
      }
    } catch (err) {
      console.error('Failed to fetch departments:', err)
    }
  }

  const onSubmit = async (data: TeacherFormData) => {
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/teachers' : `/api/teachers/${teacher?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save teacher')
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
            {mode === 'create' ? 'Add New Teacher' : 'Edit Teacher'}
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
              <label htmlFor="firstName" className="label">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                {...register('firstName')}
                id="firstName"
                type="text"
                className={cn('input', errors.firstName && 'border-red-500 focus:ring-red-500')}
                placeholder="John"
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-500">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="lastName" className="label">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                {...register('lastName')}
                id="lastName"
                type="text"
                className={cn('input', errors.lastName && 'border-red-500 focus:ring-red-500')}
                placeholder="Doe"
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-500">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="label">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              {...register('email')}
              id="email"
              type="email"
              className={cn('input', errors.email && 'border-red-500 focus:ring-red-500')}
              placeholder="john.doe@institute.edu"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="label">Phone</label>
            <input
              {...register('phone')}
              id="phone"
              type="tel"
              className="input"
              placeholder="+1 (555) 123-4567"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="employeeId" className="label">
                Employee ID <span className="text-red-500">*</span>
              </label>
              <input
                {...register('employeeId')}
                id="employeeId"
                type="text"
                className={cn('input', errors.employeeId && 'border-red-500 focus:ring-red-500')}
                placeholder="EMP-001"
              />
              {errors.employeeId && (
                <p className="mt-1 text-sm text-red-500">{errors.employeeId.message}</p>
              )}
            </div>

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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="specialization" className="label">Specialization</label>
              <input
                {...register('specialization')}
                id="specialization"
                type="text"
                className="input"
                placeholder="Computer Science, Mathematics, etc."
              />
            </div>

            <div>
              <label htmlFor="hireDate" className="label">
                Hire Date <span className="text-red-500">*</span>
              </label>
              <input
                {...register('hireDate')}
                id="hireDate"
                type="date"
                className={cn('input', errors.hireDate && 'border-red-500 focus:ring-red-500')}
              />
              {errors.hireDate && (
                <p className="mt-1 text-sm text-red-500">{errors.hireDate.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="qualifications" className="label">Qualifications</label>
              <textarea
                {...register('qualifications')}
                id="qualifications"
                rows={3}
                className="input"
                placeholder="PhD, MSc, Certifications, etc."
              />
            </div>
          </div>

          <div>
            <label htmlFor="employmentStatus" className="label">
              Employment Status <span className="text-red-500">*</span>
            </label>
            <select
              {...register('employmentStatus')}
              id="employmentStatus"
              className={cn('input', errors.employmentStatus && 'border-red-500 focus:ring-red-500')}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="TERMINATED">Terminated</option>
            </select>
          </div>

          {mode === 'create' && (
            <div>
              <label htmlFor="password" className="label">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                {...register('password')}
                id="password"
                type="password"
                className={cn('input', errors.password && 'border-red-500 focus:ring-red-500')}
                placeholder="Minimum 8 characters"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>
          )}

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
              {mode === 'create' ? 'Create Teacher' : 'Update Teacher'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}