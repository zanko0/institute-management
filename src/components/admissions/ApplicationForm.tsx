'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const applicationSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  address: z.string().optional(),
  previousEducation: z.string().optional(),
  desiredDepartmentId: z.string().min(1, 'Department is required'),
  desiredProgrammeId: z.string().min(1, 'Programme is required'),
  status: z.string().optional(),
  reviewNotes: z.string().optional(),
})

type ApplicationFormData = z.infer<typeof applicationSchema>
type Step = 'applicant' | 'academic'

interface Application {
  id: string
  applicationNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  dateOfBirth: string
  gender: string
  address: string | null
  previousEducation: string | null
  status: string
  desiredDepartmentId: string
  desiredProgrammeId: string
}

interface Department {
  id: string
  name: string
  code: string
}

interface Programme {
  id: string
  name: string
  code: string
  departmentId: string
}

interface ApplicationFormProps {
  mode: 'create' | 'edit'
  application?: Application | null
  onClose: () => void
  onSuccess?: () => void
}

export function ApplicationForm({ mode, application, onClose, onSuccess }: ApplicationFormProps) {
  const [step, setStep] = useState<Step>('applicant')
  const [departments, setDepartments] = useState<Department[]>([])
  const [programmes, setProgrammes] = useState<Programme[]>([])
  const [filteredProgrammes, setFilteredProgrammes] = useState<Programme[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      gender: 'MALE',
      status: 'PENDING',
    },
  })

  const watchedDepartmentId = watch('desiredDepartmentId')
  const watchedProgrammeId = watch('desiredProgrammeId')

  useEffect(() => {
    fetch('/api/departments/list')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setDepartments(Array.isArray(data) ? data : (data.departments ?? []))
      })
      .catch((err) => console.error('Failed to fetch departments:', err))

    fetch('/api/programmes/list')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setProgrammes(Array.isArray(data) ? data : (data.programmes ?? []))
      })
      .catch((err) => console.error('Failed to fetch programmes:', err))
  }, [])

  useEffect(() => {
    if (watchedDepartmentId) {
      const next = programmes.filter((p) => p.departmentId === watchedDepartmentId)
      setFilteredProgrammes(next)
      if (programmes.length > 0 && watchedProgrammeId && !next.some((p) => p.id === watchedProgrammeId)) {
        setValue('desiredProgrammeId', '')
      }
    } else {
      setFilteredProgrammes([])
    }
  }, [watchedDepartmentId, watchedProgrammeId, programmes, setValue])

  useEffect(() => {
    if (mode === 'edit' && application) {
      reset({
        firstName: application.firstName || '',
        lastName: application.lastName || '',
        email: application.email || '',
        phone: application.phone || '',
        dateOfBirth: application.dateOfBirth ? application.dateOfBirth.split('T')[0] : '',
        gender: application.gender || 'MALE',
        address: application.address || '',
        previousEducation: application.previousEducation || '',
        desiredDepartmentId: application.desiredDepartmentId || '',
        desiredProgrammeId: application.desiredProgrammeId || '',
        status: application.status || 'PENDING',
      })
    }
  }, [application, mode, reset])

  const goToAcademic = async () => {
    const valid = await trigger(['firstName', 'lastName', 'email', 'dateOfBirth', 'gender'])
    if (valid) {
      setError(null)
      setStep('academic')
    }
  }

  const onSubmit = async (data: ApplicationFormData) => {
    setLoading(true)
    setError(null)

    try {
      const url = mode === 'create' ? '/api/applications' : `/api/applications/${application?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save application')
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
            {mode === 'create' ? 'New Application' : 'Edit Application'}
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
            onClick={() => setStep('applicant')}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
              step === 'applicant'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            )}
          >
            1. Applicant
          </button>
          <button
            type="button"
            onClick={goToAcademic}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
              step === 'academic'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            )}
          >
            2. Academic & Review
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          {step === 'applicant' && (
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
                  placeholder="john.doe@example.com"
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

              <div>
                <label htmlFor="dateOfBirth" className="label">
                  Date of Birth <span className="text-rose-500">*</span>
                </label>
                <input
                  {...register('dateOfBirth')}
                  id="dateOfBirth"
                  type="date"
                  className={cn('input tabular-nums', errors.dateOfBirth && 'border-rose-500 focus:ring-rose-500/40')}
                />
                {errors.dateOfBirth && (
                  <p className="mt-1 text-xs text-rose-500">{errors.dateOfBirth.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="gender" className="label">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('gender')}
                  id="gender"
                  className={cn('input', errors.gender && 'border-rose-500 focus:ring-rose-500/40')}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.gender && (
                  <p className="mt-1 text-xs text-rose-500">{errors.gender.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="address" className="label">Address</label>
                <input
                  {...register('address')}
                  id="address"
                  type="text"
                  className="input"
                  placeholder="Street, City, State, ZIP"
                />
              </div>
            </div>
          )}

          {step === 'academic' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="desiredDepartmentId" className="label">
                    Desired Department <span className="text-rose-500">*</span>
                  </label>
                  <select
                    {...register('desiredDepartmentId')}
                    id="desiredDepartmentId"
                    className={cn('input', errors.desiredDepartmentId && 'border-rose-500 focus:ring-rose-500/40')}
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                  {errors.desiredDepartmentId && (
                    <p className="mt-1 text-xs text-rose-500">{errors.desiredDepartmentId.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="desiredProgrammeId" className="label">
                    Desired Programme <span className="text-rose-500">*</span>
                  </label>
                  <select
                    {...register('desiredProgrammeId')}
                    id="desiredProgrammeId"
                    disabled={!watchedDepartmentId}
                    className={cn(
                      'input',
                      errors.desiredProgrammeId && 'border-rose-500 focus:ring-rose-500/40',
                      !watchedDepartmentId && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    <option value="">Select Programme</option>
                    {filteredProgrammes.map((prog) => (
                      <option key={prog.id} value={prog.id}>
                        {prog.name} ({prog.code})
                      </option>
                    ))}
                  </select>
                  {errors.desiredProgrammeId && (
                    <p className="mt-1 text-xs text-rose-500">{errors.desiredProgrammeId.message}</p>
                  )}
                  {!watchedDepartmentId && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Select a department first
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="previousEducation" className="label">Previous Education</label>
                <textarea
                  {...register('previousEducation')}
                  id="previousEducation"
                  rows={3}
                  className="input"
                  placeholder="High school diploma, previous degrees, certifications, etc."
                />
              </div>

              {mode === 'edit' && (
                <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
                  <div>
                    <label htmlFor="status" className="label">Status</label>
                    <select {...register('status')} id="status" className="input">
                      <option value="PENDING">Pending</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="ACCEPTED">Accepted</option>
                      <option value="REJECTED">Rejected</option>
                      <option value="WAITLISTED">Waitlisted</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reviewNotes" className="label">Review Notes</label>
                    <input
                      {...register('reviewNotes')}
                      id="reviewNotes"
                      type="text"
                      className="input"
                      placeholder="Internal review notes..."
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <button
              type="button"
              onClick={step === 'applicant' ? onClose : () => setStep('applicant')}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 disabled:opacity-50 transition-colors flex items-center gap-1"
            >
              {step === 'academic' && <ChevronLeft className="w-4 h-4" />}
              {step === 'applicant' ? 'Cancel' : 'Back'}
            </button>

            {step === 'applicant' ? (
              <button
                type="button"
                onClick={goToAcademic}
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
                {mode === 'create' ? 'Submit Application' : 'Update Application'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}