'use client'

import { useState, useEffect } from 'react'
import { StudentsTable, type Student } from '@/components/students/StudentsTable'
import { StudentForm } from '@/components/students/StudentForm'
import { toast } from 'sonner'

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students/list')
      if (res.ok) {
        const data = await res.json()
        setStudents(data.students || [])
      }
    } catch (error) {
      console.error('Failed to fetch students:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStudentCreated = () => {
    setShowCreateForm(false)
    fetchStudents()
    toast.success('Student created successfully')
  }

  const handleStudentUpdated = () => {
    setEditingStudent(null)
    fetchStudents()
    toast.success('Student updated successfully')
  }

  const handleStudentDeleted = async (student: Student) => {
    try {
      const res = await fetch(`/api/students/${student.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete student')
      }

      fetchStudents()
      toast.success('Student deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete student')
    }
  }

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Students</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage student records and profiles
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Student
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading students...</p>
        </div>
      ) : (
        <StudentsTable
          students={students}
          onEdit={handleEditStudent}
          onDelete={handleStudentDeleted}
        />
      )}

      {showCreateForm && (
        <StudentForm
          mode="create"
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleStudentCreated}
        />
      )}

      {editingStudent && (
        <StudentForm
          mode="edit"
          student={editingStudent}
          onClose={() => setEditingStudent(null)}
          onSuccess={handleStudentUpdated}
        />
      )}
    </div>
  )
}