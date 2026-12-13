'use client'

import { useState, useEffect } from 'react'
import { TeachersTable, type Teacher } from '@/components/teachers/TeachersTable'
import { TeacherForm } from '@/components/teachers/TeacherForm'
import { toast } from 'sonner'

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchTeachers()
  }, [])

  const fetchTeachers = async () => {
    try {
      const res = await fetch('/api/teachers')
      if (res.ok) {
        const data = await res.json()
        setTeachers(data.teachers || [])
      }
    } catch (error) {
      console.error('Failed to fetch teachers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTeacherCreated = () => {
    setShowCreateForm(false)
    fetchTeachers()
    toast.success('Teacher created successfully')
  }

  const handleTeacherUpdated = () => {
    setEditingTeacher(null)
    fetchTeachers()
    toast.success('Teacher updated successfully')
  }

  const handleTeacherDeleted = async (teacher: Teacher) => {
    try {
      const res = await fetch(`/api/teachers/${teacher.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete teacher')
      }

      fetchTeachers()
      toast.success('Teacher deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete teacher')
    }
  }

  const handleEditTeacher = (teacher: Teacher) => {
    setEditingTeacher(teacher)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Teachers</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage teacher records and assignments
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Teacher
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading teachers...</p>
        </div>
      ) : (
        <TeachersTable
          teachers={teachers}
          onEdit={handleEditTeacher}
          onDelete={handleTeacherDeleted}
        />
      )}

      {showCreateForm && (
        <TeacherForm
          mode="create"
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleTeacherCreated}
        />
      )}

      {editingTeacher && (
        <TeacherForm
          mode="edit"
          teacher={editingTeacher}
          onClose={() => setEditingTeacher(null)}
          onSuccess={handleTeacherUpdated}
        />
      )}
    </div>
  )
}