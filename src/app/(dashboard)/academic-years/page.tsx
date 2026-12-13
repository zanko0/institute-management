'use client'

import { useState, useEffect } from 'react'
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
      if (res.ok) {
        const data = await res.json()
        setAcademicYears(data.academicYears || [])
      }
    } catch (error) {
      console.error('Failed to fetch academic years:', error)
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

  const handleEditAcademicYear = (academicYear: AcademicYear) => {
    setEditingYear(academicYear)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Academic Years</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage academic years and semesters
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Academic Year
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading academic years...</p>
        </div>
      ) : (
        <AcademicYearsTable
          academicYears={academicYears}
          onEdit={handleEditAcademicYear}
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