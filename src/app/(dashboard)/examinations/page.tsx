'use client'

import { useState, useEffect } from 'react'
import { ExaminationsTable, type Examination, type Option } from '@/components/examinations/ExaminationsTable'
import { ExaminationForm } from '@/components/examinations/ExaminationForm'
import { toast } from 'sonner'

export default function ExaminationsPage() {
  const [examinations, setExaminations] = useState<Examination[]>([])
  const [courses, setCourses] = useState<Option[]>([])
  const [academicYears, setAcademicYears] = useState<Option[]>([])
  const [semesters, setSemesters] = useState<Option[]>([])
  const [teachers, setTeachers] = useState<Option[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingExamination, setEditingExamination] = useState<Examination | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchExaminations()
    fetchOptions()
  }, [])

  const fetchExaminations = async () => {
    try {
      const res = await fetch('/api/examinations')
      if (res.ok) {
        const data = await res.json()
        setExaminations(data.examinations || [])
      }
    } catch (error) {
      console.error('Failed to fetch examinations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchOptions = async () => {
    try {
      const [coursesRes, academicYearsRes, semestersRes, teachersRes] = await Promise.all([
        fetch('/api/courses?active=true'),
        fetch('/api/academic-years?active=true'),
        fetch('/api/semesters?active=true'),
        fetch('/api/teachers?active=true'),
      ])

      if (coursesRes.ok) {
        const data = await coursesRes.json()
        setCourses(data.courses || [])
      }
      if (academicYearsRes.ok) {
        const data = await academicYearsRes.json()
        setAcademicYears(data.academicYears || [])
      }
      if (semestersRes.ok) {
        const data = await semestersRes.json()
        setSemesters(data.semesters || [])
      }
      if (teachersRes.ok) {
        const data = await teachersRes.json()
        setTeachers(data.teachers || [])
      }
    } catch (error) {
      console.error('Failed to fetch options:', error)
    }
  }

  const handleExaminationCreated = () => {
    setShowCreateForm(false)
    fetchExaminations()
    toast.success('Examination created successfully')
  }

  const handleExaminationUpdated = () => {
    setEditingExamination(null)
    fetchExaminations()
    toast.success('Examination updated successfully')
  }

  const handleExaminationDeleted = async (examination: Examination) => {
    try {
      const res = await fetch(`/api/examinations/${examination.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete examination')
      }

      fetchExaminations()
      toast.success('Examination deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete examination')
    }
  }

  const handleEditExamination = (examination: Examination) => {
    setEditingExamination(examination)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Examinations</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage exams and assessments
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Examination
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading examinations...</p>
        </div>
      ) : (
        <ExaminationsTable
          examinations={examinations}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          teachers={teachers}
          onEdit={handleEditExamination}
          onDelete={handleExaminationDeleted}
        />
      )}

      {showCreateForm && (
        <ExaminationForm
          mode="create"
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          teachers={teachers}
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleExaminationCreated}
        />
      )}

      {editingExamination && (
        <ExaminationForm
          mode="edit"
          examination={editingExamination}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          teachers={teachers}
          onClose={() => setEditingExamination(null)}
          onSuccess={handleExaminationUpdated}
        />
      )}
    </div>
  )
}