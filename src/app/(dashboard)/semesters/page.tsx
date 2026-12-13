'use client'

import { useState, useEffect } from 'react'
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
      if (res.ok) {
        const data = await res.json()
        setSemesters(data.semesters || [])
      }
    } catch (error) {
      console.error('Failed to fetch semesters:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAcademicYears = async () => {
    try {
      const res = await fetch('/api/academic-years')
      if (res.ok) {
        const data = await res.json()
        setAcademicYears(data.academicYears || [])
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

  const handleEditSemester = (semester: Semester) => {
    setEditingSemester(semester)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Semesters</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage semesters within academic years
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Semester
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading semesters...</p>
        </div>
      ) : (
        <SemestersTable
          semesters={semesters}
          academicYears={academicYears}
          onEdit={handleEditSemester}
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