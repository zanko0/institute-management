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
      if (!res.ok) throw new Error('Failed to load examinations')
      const data = await res.json()
      setExaminations(Array.isArray(data.examinations) ? data.examinations : [])
    } catch (error) {
      console.error('Failed to fetch examinations:', error)
      toast.error('Failed to load examinations')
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
        setCourses(Array.isArray(data.courses) ? data.courses : [])
      }
      if (academicYearsRes.ok) {
        const data = await academicYearsRes.json()
        setAcademicYears(Array.isArray(data.academicYears) ? data.academicYears : [])
      }
      if (semestersRes.ok) {
        const data = await semestersRes.json()
        setSemesters(Array.isArray(data.semesters) ? data.semesters : [])
      }
      if (teachersRes.ok) {
        const data = await teachersRes.json()
        setTeachers(Array.isArray(data.teachers) ? data.teachers : [])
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
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to delete examination')
      }

      fetchExaminations()
      toast.success('Examination deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete examination')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Examinations</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage exams and assessments
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 border border-cyan-500/40 rounded-lg transition-colors"
        >
          New Examination
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card p-6 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-slate-200/70 dark:bg-white/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <ExaminationsTable
          examinations={examinations}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          teachers={teachers}
          onEdit={setEditingExamination}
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