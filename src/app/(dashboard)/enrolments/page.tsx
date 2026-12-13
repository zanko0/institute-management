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
      if (res.ok) {
        const data = await res.json()
        setEnrolments(data.enrolments || [])
      }
    } catch (error) {
      console.error('Failed to fetch enrolments:', error)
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
        setStudents(data.students || [])
      }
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
      if (programmesRes.ok) {
        const data = await programmesRes.json()
        setProgrammes(data.programmes || [])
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
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete enrolment')
      }

      fetchEnrolments()
      toast.success('Enrolment deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete enrolment')
    }
  }

  const handleEditEnrolment = (enrolment: Enrolment) => {
    setEditingEnrolment(enrolment)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Enrolments</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage student course enrolments
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Enrolment
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading enrolments...</p>
        </div>
      ) : (
        <EnrolmentsTable
          enrolments={enrolments}
          students={students}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          programmes={programmes}
          onEdit={handleEditEnrolment}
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