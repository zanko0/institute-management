'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { SemestersTable, type Semester, type AcademicYearOption } from '@/components/semesters/SemestersTable'
import { SemesterForm } from '@/components/semesters/SemesterForm'
import { toast } from 'sonner'

export default function SemestersPage() {
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchSemesters()
    fetchAcademicYears()
  }, [])

  const fetchSemesters = async () => {
    try {
      const res = await fetch('/api/semesters')
      if (!res.ok) {
        throw new Error('Failed to load semesters')
      }
      const data = await res.json()
      setSemesters(Array.isArray(data) ? data : (data.semesters ?? []))
    } catch (error) {
      console.error('Failed to fetch semesters:', error)
      toast.error('Failed to load semesters')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAcademicYears = async () => {
    try {
      const res = await fetch('/api/academic-years')
      if (res.ok) {
        const data = await res.json()
        setAcademicYears(Array.isArray(data) ? data : (data.academicYears ?? []))
      }
    } catch (error) {
      console.error('Failed to fetch academic years:', error)
    }
  }

  const handleSemesterCreated = () => {
    setShowCreateForm(false)
    fetchSemesters()
    toast.success('Semester created successfully')
  }

  const handleSemesterUpdated = () => {
    setEditingSemester(null)
    fetchSemesters()
    toast.success('Semester updated successfully')
  }

  const handleSemesterDeleted = async (semester: Semester) => {
    try {
      const res = await fetch(`/api/semesters/${semester.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete semester')
      }

      fetchSemesters()
      toast.success('Semester deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete semester')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Semesters</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage semesters within academic years
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Semester
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card rounded-2xl p-6 space-y-4 animate-pulse">
          <div className="h-6 w-40 rounded-lg bg-slate-200/70 dark:bg-white/10" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-200/50 dark:bg-white/5" />
            ))}
          </div>
        </div>
      ) : (
        <SemestersTable
          semesters={semesters}
          academicYears={academicYears}
          onEdit={(semester) => setEditingSemester(semester)}
          onDelete={handleSemesterDeleted}
        />
      )}

      {showCreateForm && (
        <SemesterForm
          mode="create"
          academicYears={academicYears}
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleSemesterCreated}
        />
      )}

      {editingSemester && (
        <SemesterForm
          mode="edit"
          semester={editingSemester}
          academicYears={academicYears}
          onClose={() => setEditingSemester(null)}
          onSuccess={handleSemesterUpdated}
        />
      )}
    </div>
  )
}