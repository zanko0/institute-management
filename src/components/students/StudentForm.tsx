'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import { type Student } from './StudentsTable'

interface StudentFormProps {
  mode: 'create' | 'edit'
  student?: Student | null
  onClose: () => void
  onSuccess?: () => void
}

type Step = 'basic' | 'academic' | 'contacts'

const STEPS: { id: Step; label: string }[] = [
  { id: 'basic', label: '1. Basic Info' },
  { id: 'academic', label: '2. Academic' },
  { id: 'contacts', label: '3. Contacts' },
]

const toDateInputValue = (value?: string | Date | null) => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]
}

export function StudentForm({ mode, student, onClose, onSuccess }: StudentFormProps) {
  const [step, setStep] = useState<Step>('basic')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [departments, setDepartments] = useState<Array<{ id: string; name: string; code: string }>>([])
  const [programmes, setProgrammes] = useState<Array<{ id: string; name: string; code: string }>>([])

  const [formData, setFormData] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    admissionDate: new Date().toISOString().split('T')[0],
    dateOfBirth: '',
    gender: 'Male',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    departmentId: '',
    programmeId: '',
    currentYear: 1,
    currentSemester: 1,
    status: 'ACTIVE',
  })

  useEffect(() => {
    fetch('/api/departments/list')
      .then((res) => res.json())
      .then((data) => setDepartments(Array.isArray(data) ? data : (data.departments ?? [])))
      .catch(() => {})

    fetch('/api/programmes/list')
      .then((res) => res.json())
      .then((data) => setProgrammes(Array.isArray(data) ? data : (data.programmes ?? [])))
      .catch(() => {})

    if (mode === 'edit' && student) {
      setFormData({
        studentId: student.studentId || '',
        firstName: student.user?.firstName || '',
        lastName: student.user?.lastName || '',
        email: student.user?.email || '',
        phone: student.user?.phone || '',
        password: '',
        admissionDate: toDateInputValue(student.admissionDate),
        dateOfBirth: toDateInputValue(student.dateOfBirth),
        gender: student.gender || 'Male',
        address: student.address || '',
        emergencyContact: student.emergencyContact || '',
        emergencyPhone: student.emergencyPhone || '',
        guardianName: student.guardianName || '',
        guardianPhone: student.guardianPhone || '',
        guardianEmail: student.guardianEmail || '',
        departmentId: student.departmentId || '',
        programmeId: student.programmeId || '',
        currentYear: student.currentYear ?? 1,
        currentSemester: student.currentSemester ?? 1,
        status: student.status || 'ACTIVE',
      })
    }
  }, [mode, student])

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const validateStep = (target: Step): string | null => {
    if (target === 'basic') {
      if (!formData.studentId.trim() || !formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
        return 'Student ID, first name, last name, and email are required.'
      }
      if (mode === 'create' && formData.password.length < 8) {
        return 'Password must be at least 8 characters.'
      }
      if (!formData.dateOfBirth || !formData.address.trim()) {
        return 'Date of birth and address are required.'
      }
    }
    if (target === 'academic') {
      if (!formData.departmentId || !formData.programmeId || !formData.admissionDate) {
        return 'Department, programme, and admission date are required.'
      }
    }
    if (target === 'contacts') {
      if (!formData.emergencyContact.trim() || !formData.emergencyPhone.trim()) {
        return 'Emergency contact name and phone are required.'
      }
    }
    return null
  }
const isTabUnlocked = (target: Step) => {
    if (target === 'basic') return true
    if (target === 'academic') return validateStep('basic') === null
    return validateStep('basic') === null && validateStep('academic') === null
  }

  const handleStepClick = (target: Step) => {
    if (target === 'academic' && validateStep('basic')) {
      setStep('basic')
      setError(validateStep('basic')!)
      return
    }
    if (target === 'contacts') {
      const basicErr = validateStep('basic')
      if (basicErr) {
        setStep('basic')
        setError(basicErr)
        return
      }
      const academicErr = validateStep('academic')
      if (academicErr) {
        setStep('academic')
        setError(academicErr)
        return
      }
    }
    setError('')
    setStep(target)
  }
  const goNext = () => {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setError('')
    setStep(step === 'basic' ? 'academic' : 'contacts')
  }

  const goBack = () => {
    setError('')
    setStep(step === 'contacts' ? 'academic' : 'basic')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    for (const s of ['basic', 'academic', 'contacts'] as Step[]) {
      const err = validateStep(s)
      if (err) {
        setStep(s)
        setError(err)
        return
      }
    }

    setError('')
    setIsSubmitting(true)

    try {
      const url = mode === 'create' ? '/api/students' : `/api/students/${student?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save student')
      }

      onClose()
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-xl w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'New Student' : 'Edit Student'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Tabs */}
        {/* Step Tabs */}
        <div className="px-6 pt-4 pb-3 flex flex-wrap gap-2 border-b border-slate-200/70 dark:border-white/10">
          {STEPS.map((s) => {
            const unlocked = isTabUnlocked(s.id)
            const active = step === s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStepClick(s.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors',
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : unlocked
                      ? 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
                      : 'border-slate-200/70 dark:border-white/10 text-slate-400 dark:text-slate-500 opacity-60 cursor-not-allowed'
                )}
              >
                {s.label}
              </button>
            )
          })}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          {step === 'basic' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="studentId" className="label">Student ID *</label>
                <input
                  id="studentId"
                  type="text"
                  value={formData.studentId}
                  onChange={(e) => handleChange('studentId', e.target.value.toUpperCase())}
                  className="input font-mono tabular-nums"
                  placeholder="STU2025001"
                  disabled={mode === 'edit'}
                />
              </div>

              <div>
                <label htmlFor="gender" className="label">Gender *</label>
                <select
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="input"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label htmlFor="firstName" className="label">First Name *</label>
                <input
                  id="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  className="input"
                  placeholder="John"
                />
              </div>

              <div>
                <label htmlFor="lastName" className="label">Last Name *</label>
                <input
                  id="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  className="input"
                  placeholder="Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="label">Email *</label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="input"
                  placeholder="john.doe@email.com"
                />
              </div>

              <div>
                <label htmlFor="phone" className="label">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="input tabular-nums"
                  placeholder="+1-555-0123"
                />
              </div>

              <div>
                <label htmlFor="dateOfBirth" className="label">Date of Birth *</label>
                <input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className="input tabular-nums"
                />
              </div>

              {mode === 'create' && (
                <div>
                  <label htmlFor="password" className="label">Password *</label>
                  <input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    className="input"
                    placeholder="Min 8 characters"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label htmlFor="address" className="label">Address *</label>
                <input
                  id="address"
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="input"
                  placeholder="123 University Ave, City"
                />
              </div>
            </div>
          )}

          {step === 'academic' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="departmentId" className="label">Department *</label>
                <select
                  id="departmentId"
                  value={formData.departmentId}
                  onChange={(e) => handleChange('departmentId', e.target.value)}
                  className="input"
                >
                  <option value="">Select department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="programmeId" className="label">Programme *</label>
                <select
                  id="programmeId"
                  value={formData.programmeId}
                  onChange={(e) => handleChange('programmeId', e.target.value)}
                  className="input"
                >
                  <option value="">Select programme</option>
                  {programmes.map((prog) => (
                    <option key={prog.id} value={prog.id}>
                      {prog.name} ({prog.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admissionDate" className="label">Admission Date *</label>
                <input
                  id="admissionDate"
                  type="date"
                  value={formData.admissionDate}
                  onChange={(e) => handleChange('admissionDate', e.target.value)}
                  className="input tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="status" className="label">Status *</label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="input"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="GRADUATED">Graduated</option>
                  <option value="WITHDRAWN">Withdrawn</option>
                  <option value="TRANSFERRED">Transferred</option>
                </select>
              </div>

              <div>
                <label htmlFor="currentYear" className="label">Current Year *</label>
                <input
                  id="currentYear"
                  type="number"
                  value={formData.currentYear}
                  onChange={(e) => handleChange('currentYear', parseInt(e.target.value) || 1)}
                  className="input tabular-nums"
                  min={1}
                  max={6}
                />
              </div>

              <div>
                <label htmlFor="currentSemester" className="label">Current Semester *</label>
                <input
                  id="currentSemester"
                  type="number"
                  value={formData.currentSemester}
                  onChange={(e) => handleChange('currentSemester', parseInt(e.target.value) || 1)}
                  className="input tabular-nums"
                  min={1}
                  max={12}
                />
              </div>
            </div>
          )}

          {step === 'contacts' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="emergencyContact" className="label">Emergency Contact *</label>
                  <input
                    id="emergencyContact"
                    type="text"
                    value={formData.emergencyContact}
                    onChange={(e) => handleChange('emergencyContact', e.target.value)}
                    className="input"
                    placeholder="Contact name"
                  />
                </div>
                <div>
                  <label htmlFor="emergencyPhone" className="label">Emergency Phone *</label>
                  <input
                    id="emergencyPhone"
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                    className="input tabular-nums"
                    placeholder="+1-555-0101"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200/70 dark:border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Guardian (Optional)
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="guardianName" className="label">Guardian Name</label>
                    <input
                      id="guardianName"
                      type="text"
                      value={formData.guardianName}
                      onChange={(e) => handleChange('guardianName', e.target.value)}
                      className="input"
                      placeholder="Guardian name"
                    />
                  </div>
                  <div>
                    <label htmlFor="guardianPhone" className="label">Guardian Phone</label>
                    <input
                      id="guardianPhone"
                      type="tel"
                      value={formData.guardianPhone}
                      onChange={(e) => handleChange('guardianPhone', e.target.value)}
                      className="input tabular-nums"
                      placeholder="+1-555-0102"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="guardianEmail" className="label">Guardian Email</label>
                    <input
                      id="guardianEmail"
                      type="email"
                      value={formData.guardianEmail}
                      onChange={(e) => handleChange('guardianEmail', e.target.value)}
                      className="input"
                      placeholder="guardian@email.com"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <button
              type="button"
              onClick={step === 'basic' ? onClose : goBack}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 transition-colors flex items-center gap-1"
            >
              {step !== 'basic' && <ChevronLeft className="w-4 h-4" />}
              {step === 'basic' ? 'Cancel' : 'Back'}
            </button>

            <div className="flex items-center gap-2">
              {step !== 'contacts' ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {mode === 'create' ? 'Create Student' : 'Save Changes'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}