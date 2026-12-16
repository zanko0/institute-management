'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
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
type Step = 'account' | 'employment'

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

const toDateInputValue = (value?: string | Date | null) => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]
}

export function TeacherForm({ mode, teacher, onClose, onSuccess }: TeacherFormProps) {
  const [step, setStep] = useState<Step>('account')
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<TeacherFormData>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      employmentStatus: 'ACTIVE',
      hireDate: new Date().toISOString().split('T')[0],
      password: '',
    },
  })

  const watchedPassword = watch('password')

  useEffect(() => {
    fetch('/api/departments/list')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDepartments(Array.isArray(data) ? data : (data.departments ?? []))
      })
      .catch((err) => console.error('Failed to fetch departments:', err))
  }, [])

  useEffect(() => {
    if (mode === 'edit' && teacher) {
      reset({
        firstName: teacher.user?.firstName || '',
        lastName: teacher.user?.lastName || '',
        email: teacher.user?.email || '',
        phone: teacher.user?.phone || '',
        employeeId: teacher.employeeId || '',
        departmentId: teacher.departmentId || '',
        specialization: teacher.specialization || '',
        qualifications: teacher.qualifications || '',
        hireDate: toDateInputValue(teacher.hireDate),
        employmentStatus: teacher.employmentStatus || 'ACTIVE',
        password: '',
      })
    }
  }, [teacher, mode, reset])

  const goToEmployment = async () => {
    const valid = await trigger(['firstName', 'lastName', 'email', 'password'])
    if (!valid) return
    if (mode === 'create' && (!watchedPassword || watchedPassword.length < 8)) {
      setError('Password must be at least 8 characters.')
      return
    }
    setError(null)
    setStep('employment')
  }

  const onSubmit = async (data: TeacherFormData) => {
    if (mode === 'create' && (!data.password || data.password.length < 8)) {
      setStep('account')
      setError('Password must be at least 8 characters.')
      return
    }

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'Add New Teacher' : 'Edit Teacher'}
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
            onClick={() => {
              setError(null)
              setStep('account')
            }}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
              step === 'account'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            )}
          >
            1. Account
          </button>
          <button
            type="button"
            onClick={goToEmployment}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
              step === 'employment'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            )}
          >
            2. Employment
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          {step === 'account' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="label">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('firstName')}
                  id="firstName"
                  type="text"
                  className={cn('input', errors.firstName && 'border-rose-500 focus:ring-rose-500/40')}
                  placeholder="John"
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-rose-500">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="label">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('lastName')}
                  id="lastName"
                  type="text"
                  className={cn('input', errors.lastName && 'border-rose-500 focus:ring-rose-500/40')}
                  placeholder="Doe"
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-rose-500">{errors.lastName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="label">
                  Email <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  className={cn('input', errors.email && 'border-rose-500 focus:ring-rose-500/40')}
                  placeholder="john.doe@institute.edu"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="label">Phone</label>
                <input
                  {...register('phone')}
                  id="phone"
                  type="tel"
                  className="input tabular-nums"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              {mode === 'create' && (
                <div className="sm:col-span-2">
                  <label htmlFor="password" className="label">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <input
                    {...register('password')}
                    id="password"
                    type="password"
                    className={cn('input', errors.password && 'border-rose-500 focus:ring-rose-500/40')}
                    placeholder="Minimum 8 characters"
                  />
                  {errors.password && (
                    <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 'employment' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="employeeId" className="label">
                  Employee ID <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('employeeId')}
                  id="employeeId"
                  type="text"
                  className={cn('input font-mono tabular-nums', errors.employeeId && 'border-rose-500 focus:ring-rose-500/40')}
                  placeholder="EMP-001"
                />
                {errors.employeeId && (
                  <p className="mt-1 text-xs text-rose-500">{errors.employeeId.message}</p>
                )}
              </div>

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
                <label htmlFor="hireDate" className="label">
                  Hire Date <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('hireDate')}
                  id="hireDate"
                  type="date"
                  className={cn('input tabular-nums', errors.hireDate && 'border-rose-500 focus:ring-rose-500/40')}
                />
                {errors.hireDate && (
                  <p className="mt-1 text-xs text-rose-500">{errors.hireDate.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="employmentStatus" className="label">
                  Employment Status <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('employmentStatus')}
                  id="employmentStatus"
                  className={cn('input', errors.employmentStatus && 'border-rose-500 focus:ring-rose-500/40')}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="ON_LEAVE">On Leave</option>
                  <option value="TERMINATED">Terminated</option>
                </select>
                {errors.employmentStatus && (
                  <p className="mt-1 text-xs text-rose-500">{errors.employmentStatus.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="specialization" className="label">Specialization</label>
                <input
                  {...register('specialization')}
                  id="specialization"
                  type="text"
                  className="input"
                  placeholder="Computer Science, Mathematics, etc."
                />
              </div>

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
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <button
              type="button"
              onClick={step === 'account' ? onClose : () => setStep('account')}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 disabled:opacity-50 transition-colors flex items-center gap-1"
            >
              {step === 'employment' && <ChevronLeft className="w-4 h-4" />}
              {step === 'account' ? 'Cancel' : 'Back'}
            </button>

            {step === 'account' ? (
              <button
                type="button"
                onClick={goToEmployment}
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
                {mode === 'create' ? 'Create Teacher' : 'Update Teacher'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}