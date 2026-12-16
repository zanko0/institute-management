'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { AcademicYearsTable, type AcademicYear } from '@/components/academic-years/AcademicYearsTable'
import { AcademicYearForm } from '@/components/academic-years/AcademicYearForm'
import { toast } from 'sonner'

export default function AcademicYearsPage() {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchAcademicYears()
  }, [])

  const fetchAcademicYears = async () => {
    try {
      const res = await fetch('/api/academic-years')
      if (!res.ok) {
        throw new Error('Failed to load academic years')
      }
      const data = await res.json()
      setAcademicYears(Array.isArray(data) ? data : (data.academicYears ?? []))
    } catch (error) {
      console.error('Failed to fetch academic years:', error)
      toast.error('Failed to load academic years')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAcademicYearCreated = () => {
    setShowCreateForm(false)
    fetchAcademicYears()
    toast.success('Academic year created successfully')
  }

  const handleAcademicYearUpdated = () => {
    setEditingYear(null)
    fetchAcademicYears()
    toast.success('Academic year updated successfully')
  }

  const handleAcademicYearDeleted = async (academicYear: AcademicYear) => {
    try {
      const res = await fetch(`/api/academic-years/${academicYear.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete academic year')
      }

      fetchAcademicYears()
      toast.success('Academic year deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete academic year')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Academic Years</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage academic years and semesters
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Academic Year
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card rounded-2xl p-6 space-y-4 animate-pulse">
          <div className="h-6 w-44 rounded-lg bg-slate-200/70 dark:bg-white/10" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-200/50 dark:bg-white/5" />
            ))}
          </div>
        </div>
      ) : (
        <AcademicYearsTable
          academicYears={academicYears}
          onEdit={(academicYear) => setEditingYear(academicYear)}
          onDelete={handleAcademicYearDeleted}
        />
      )}

      {showCreateForm && (
        <AcademicYearForm
          mode="create"
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleAcademicYearCreated}
        />
      )}

      {editingYear && (
        <AcademicYearForm
          mode="edit"
          academicYear={editingYear}
          onClose={() => setEditingYear(null)}
          onSuccess={handleAcademicYearUpdated}
        />
      )}
    </div>
  )
}