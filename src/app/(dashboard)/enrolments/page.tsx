'use client'

import { useState, useEffect } from 'react'
import { EnrolmentsTable, type Enrolment, type Option } from '@/components/enrolments/EnrolmentsTable'
import { EnrolmentForm } from '@/components/enrolments/EnrolmentForm'
import { toast } from 'sonner'

export default function EnrolmentsPage() {
  const [enrolments, setEnrolments] = useState<Enrolment[]>([])
  const [students, setStudents] = useState<Option[]>([])
  const [courses, setCourses] = useState<Option[]>([])
  const [academicYears, setAcademicYears] = useState<Option[]>([])
  const [semesters, setSemesters] = useState<Option[]>([])
  const [programmes, setProgrammes] = useState<Option[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingEnrolment, setEditingEnrolment] = useState<Enrolment | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchEnrolments()
    fetchOptions()
  }, [])

  const fetchEnrolments = async () => {
    try {
      const res = await fetch('/api/enrolments')
      if (!res.ok) throw new Error('Failed to load enrolments')
      const data = await res.json()
      setEnrolments(Array.isArray(data.enrolments) ? data.enrolments : [])
    } catch (error) {
      console.error('Failed to fetch enrolments:', error)
      toast.error('Failed to load enrolments')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchOptions = async () => {
    try {
      const [studentsRes, coursesRes, academicYearsRes, semestersRes, programmesRes] = await Promise.all([
        fetch('/api/students/list?status=ACTIVE'),
        fetch('/api/courses?active=true'),
        fetch('/api/academic-years?active=true'),
        fetch('/api/semesters?active=true'),
        fetch('/api/programmes?active=true'),
      ])

      if (studentsRes.ok) {
        const data = await studentsRes.json()
        setStudents(Array.isArray(data.students) ? data.students : [])
      }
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
      if (programmesRes.ok) {
        const data = await programmesRes.json()
        setProgrammes(Array.isArray(data.programmes) ? data.programmes : [])
      }
    } catch (error) {
      console.error('Failed to fetch options:', error)
    }
  }

  const handleEnrolmentCreated = () => {
    setShowCreateForm(false)
    fetchEnrolments()
    toast.success('Enrolment created successfully')
  }

  const handleEnrolmentUpdated = () => {
    setEditingEnrolment(null)
    fetchEnrolments()
    toast.success('Enrolment updated successfully')
  }

  const handleEnrolmentDeleted = async (enrolment: Enrolment) => {
    try {
      const res = await fetch(`/api/enrolments/${enrolment.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to delete enrolment')
      }

      fetchEnrolments()
      toast.success('Enrolment deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete enrolment')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Enrolments</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage student course enrolments
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 border border-cyan-500/40 rounded-lg transition-colors"
        >
          New Enrolment
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card p-6 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-slate-200/70 dark:bg-white/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <EnrolmentsTable
          enrolments={enrolments}
          students={students}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          programmes={programmes}
          onEdit={setEditingEnrolment}
          onDelete={handleEnrolmentDeleted}
        />
      )}

      {showCreateForm && (
        <EnrolmentForm
          mode="create"
          students={students}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          programmes={programmes}
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleEnrolmentCreated}
        />
      )}

      {editingEnrolment && (
        <EnrolmentForm
          mode="edit"
          enrolment={editingEnrolment}
          students={students}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          programmes={programmes}
          onClose={() => setEditingEnrolment(null)}
          onSuccess={handleEnrolmentUpdated}
        />
      )}
    </div>
  )
}