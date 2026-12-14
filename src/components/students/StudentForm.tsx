'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { X, Loader2 } from 'lucide-react'
import { type Student } from './StudentsTable'

interface StudentFormProps {
  mode: 'create' | 'edit'
  student?: Student | null
  onClose: () => void
  onSuccess?: () => void
}

export function StudentForm({ mode, student, onClose, onSuccess }: StudentFormProps) {
  const router = useRouter()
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
  const toDateInputValue = (value?: string | Date | null) => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]
  }
  useEffect(() => {
    fetch('/api/departments/list')
      .then(res => res.json())
      .then(data => setDepartments(Array.isArray(data) ? data : (data.departments ?? [])))
      .catch(() => {})

    fetch('/api/programmes/list')
      .then(res => res.json())
      .then(data => setProgrammes(Array.isArray(data) ? data : (data.programmes ?? [])))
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {mode === 'create' ? 'New Student' : 'Edit Student'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="studentId" className="label">Student ID *</label>
              <input
                id="studentId"
                type="text"
                value={formData.studentId}
                onChange={(e) => handleChange('studentId', e.target.value.toUpperCase())}
                className="input"
                placeholder="STU2025001"
                required
                disabled={mode === 'edit'}
              />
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
                required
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
                required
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
                required
              />
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone</label>
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="input"
                placeholder="+1-555-0123"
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
                  placeholder="••••••••"
                  required
                  minLength={8}
                />
                <p className="helper-text">Minimum 8 characters</p>
              </div>
            )}

            <div>
              <label htmlFor="admissionDate" className="label">Admission Date *</label>
              <input
                id="admissionDate"
                type="date"
                value={formData.admissionDate}
                onChange={(e) => handleChange('admissionDate', e.target.value)}
                className="input"
                required
              />
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="label">Date of Birth *</label>
              <input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                className="input"
                required
              />
            </div>

            <div>
              <label htmlFor="gender" className="label">Gender *</label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => handleChange('gender', e.target.value)}
                className="input"
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="label">Address *</label>
              <textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="input min-h-[80px] resize-y"
                placeholder="123 University Ave, City, State 12345"
                required
                rows={2}
              />
            </div>

            <div>
              <label htmlFor="emergencyContact" className="label">Emergency Contact Name *</label>
              <input
                id="emergencyContact"
                type="text"
                value={formData.emergencyContact}
                onChange={(e) => handleChange('emergencyContact', e.target.value)}
                className="input"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label htmlFor="emergencyPhone" className="label">Emergency Phone *</label>
              <input
                id="emergencyPhone"
                type="tel"
                value={formData.emergencyPhone}
                onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                className="input"
                placeholder="+1-555-0101"
                required
              />
            </div>

            <div>
              <label htmlFor="guardianName" className="label">Guardian Name</label>
              <input
                id="guardianName"
                type="text"
                value={formData.guardianName}
                onChange={(e) => handleChange('guardianName', e.target.value)}
                className="input"
                placeholder="Guardian Name"
              />
            </div>

            <div>
              <label htmlFor="guardianPhone" className="label">Guardian Phone</label>
              <input
                id="guardianPhone"
                type="tel"
                value={formData.guardianPhone}
                onChange={(e) => handleChange('guardianPhone', e.target.value)}
                className="input"
                placeholder="+1-555-0102"
              />
            </div>

            <div>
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

            <div>
              <label htmlFor="departmentId" className="label">Department *</label>
              <select
                id="departmentId"
                value={formData.departmentId}
                onChange={(e) => handleChange('departmentId', e.target.value)}
                className="input"
                required
              >
                <option value="">Select department</option>
                {(Array.isArray(departments) ? departments : []).map(dept => (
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
                required
              >
                <option value="">Select programme</option>
                {(Array.isArray(programmes) ? programmes : []).map(prog => (
                  <option key={prog.id} value={prog.id}>
                    {prog.name} ({prog.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="currentYear" className="label">Current Year *</label>
              <input
                id="currentYear"
                type="number"
                value={formData.currentYear}
                onChange={(e) => handleChange('currentYear', parseInt(e.target.value) || 1)}
                className="input"
                min={1}
                max={6}
                required
              />
            </div>

            <div>
              <label htmlFor="currentSemester" className="label">Current Semester *</label>
              <input
                id="currentSemester"
                type="number"
                value={formData.currentSemester}
                onChange={(e) => handleChange('currentSemester', parseInt(e.target.value) || 1)}
                className="input"
                min={1}
                max={12}
                required
              />
            </div>

            <div>
              <label htmlFor="status" className="label">Status *</label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="input"
                required
              >
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="GRADUATED">Graduated</option>
                <option value="WITHDRAWN">Withdrawn</option>
                <option value="TRANSFERRED">Transferred</option>
              </select>
            </div>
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
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'create' ? 'Create' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}