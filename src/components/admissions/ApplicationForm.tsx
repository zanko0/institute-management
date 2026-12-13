'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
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
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      gender: 'MALE',
      status: 'PENDING',
    },
  })

  const watchedDepartmentId = watch('desiredDepartmentId')

  useEffect(() => {
    fetchDepartments()
  }, [])

  useEffect(() => {
    fetchProgrammes()
  }, [])

  useEffect(() => {
    if (watchedDepartmentId) {
      setFilteredProgrammes(programmes.filter(p => p.departmentId === watchedDepartmentId))
    } else {
      setFilteredProgrammes([])
    }
    setValue('desiredProgrammeId', '')
  }, [watchedDepartmentId, programmes, setValue])

  useEffect(() => {
    if (mode === 'edit' && application) {
      reset({
        firstName: application.firstName,
        lastName: application.lastName,
        email: application.email,
        phone: application.phone || '',
        dateOfBirth: application.dateOfBirth.split('T')[0],
        gender: application.gender,
        address: application.address || '',
        previousEducation: application.previousEducation || '',
        desiredDepartmentId: application.desiredDepartmentId,
        desiredProgrammeId: application.desiredProgrammeId,
        status: application.status,
      })
    }
  }, [application, mode, reset])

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

  const fetchProgrammes = async () => {
    try {
      const response = await fetch('/api/programmes/list')
      if (response.ok) {
        const data = await response.json()
        setProgrammes(data.programmes || [])
      }
    } catch (err) {
      console.error('Failed to fetch programmes:', err)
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'New Application' : 'Edit Application'}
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
              placeholder="john.doe@example.com"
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
              <label htmlFor="dateOfBirth" className="label">
                Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                {...register('dateOfBirth')}
                id="dateOfBirth"
                type="date"
                className={cn('input', errors.dateOfBirth && 'border-red-500 focus:ring-red-500')}
              />
              {errors.dateOfBirth && (
                <p className="mt-1 text-sm text-red-500">{errors.dateOfBirth.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="gender" className="label">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                {...register('gender')}
                id="gender"
                className={cn('input', errors.gender && 'border-red-500 focus:ring-red-500')}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-sm text-red-500">{errors.gender.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="address" className="label">Address</label>
            <textarea
              {...register('address')}
              id="address"
              rows={2}
              className="input"
              placeholder="Street, City, State, ZIP"
            />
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="desiredDepartmentId" className="label">
                Desired Department <span className="text-red-500">*</span>
              </label>
              <select
                {...register('desiredDepartmentId')}
                id="desiredDepartmentId"
                className={cn('input', errors.desiredDepartmentId && 'border-red-500 focus:ring-red-500')}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
              {errors.desiredDepartmentId && (
                <p className="mt-1 text-sm text-red-500">{errors.desiredDepartmentId.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="desiredProgrammeId" className="label">
                Desired Programme <span className="text-red-500">*</span>
              </label>
              <select
                {...register('desiredProgrammeId')}
                id="desiredProgrammeId"
                disabled={!watchedDepartmentId}
                className={cn('input', errors.desiredProgrammeId && 'border-red-500 focus:ring-red-500', !watchedDepartmentId && 'opacity-50 cursor-not-allowed')}
              >
                <option value="">Select Programme</option>
                {filteredProgrammes.map((prog) => (
                  <option key={prog.id} value={prog.id}>
                    {prog.name} ({prog.code})
                  </option>
                ))}
              </select>
              {errors.desiredProgrammeId && (
                <p className="mt-1 text-sm text-red-500">{errors.desiredProgrammeId.message}</p>
              )}
              {!watchedDepartmentId && (
                <p className="mt-1 text-sm text-gray-500">Select a department first</p>
              )}
            </div>
          </div>

          {mode === 'edit' && (
            <div>
              <label htmlFor="status" className="label">Status</label>
              <select
                {...register('status')}
                id="status"
                className="input"
              >
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="REJECTED">Rejected</option>
                <option value="WAITLISTED">Waitlisted</option>
              </select>
            </div>
          )}

          {mode === 'edit' && (
            <div>
              <label htmlFor="reviewNotes" className="label">Review Notes</label>
              <textarea
                {...register('reviewNotes')}
                id="reviewNotes"
                rows={3}
                className="input"
                placeholder="Internal review notes..."
              />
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
              {mode === 'create' ? 'Submit Application' : 'Update Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}