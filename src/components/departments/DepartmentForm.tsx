'use client'

import { useState, useEffect } from 'react'
import { X, Loader2 } from 'lucide-react'

interface DepartmentFormProps {
  mode: 'create' | 'edit'
  department?: {
    id: string
    code: string
    name: string
    description: string | null
    isActive: boolean
    headId: string | null
  } | null
  onClose: () => void
  onSuccess?: () => void
}

export function DepartmentForm({ mode, department, onClose, onSuccess }: DepartmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [teachers, setTeachers] = useState<Array<{ id: string; user: { firstName: string; lastName: string } }>>([])

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    isActive: true,
    headId: '',
  })

  useEffect(() => {
    if (mode === 'edit' && department) {
      setFormData({
        code: department.code || '',
        name: department.name || '',
        description: department.description || '',
        isActive: department.isActive ?? true,
        headId: department.headId || '',
      })
    }
  }, [mode, department])

  useEffect(() => {
    fetch('/api/teachers/list')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setTeachers(Array.isArray(data) ? data : (data.teachers ?? []))
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const url = mode === 'create' ? '/api/departments' : `/api/departments/${department?.id}`
      const method = mode === 'create' ? 'POST' : 'PATCH'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save department')
      }

      onClose()
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-lg w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {mode === 'create' ? 'New Department' : 'Edit Department'}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-700 dark:text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="code" className="label">Code *</label>
              <input
                id="code"
                type="text"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                className="input font-mono uppercase"
                placeholder="CS"
                required
                maxLength={10}
                disabled={mode === 'edit'}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="name" className="label">Name *</label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="input"
                placeholder="Computer Science"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="input min-h-[96px] resize-y"
              placeholder="Department description..."
              rows={3}
            />
          </div>

          <div>
            <label htmlFor="headId" className="label">Department Head</label>
            <select
              id="headId"
              value={formData.headId}
              onChange={(e) => handleChange('headId', e.target.value)}
              className="input"
            >
              <option value="">Select a department head</option>
              {(Array.isArray(teachers) ? teachers : []).map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.user.firstName} {teacher.user.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <input
              id="isActive"
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => handleChange('isActive', e.target.checked)}
              className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              Active
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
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