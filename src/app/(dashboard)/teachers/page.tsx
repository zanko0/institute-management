'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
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
      if (!res.ok) {
        throw new Error('Failed to load teachers')
      }
      const data = await res.json()
      setTeachers(Array.isArray(data) ? data : (data.teachers ?? []))
    } catch (error) {
      console.error('Failed to fetch teachers:', error)
      toast.error('Failed to load teachers')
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Teachers</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage teacher records and assignments
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Teacher
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card rounded-2xl p-6 space-y-4 animate-pulse">
          <div className="h-6 w-40 rounded-lg bg-slate-200/70 dark:bg-white/10" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-200/50 dark:bg-white/5" />
            ))}
          </div>
        </div>
      ) : (
        <TeachersTable
          teachers={teachers}
          onEdit={(teacher) => setEditingTeacher(teacher)}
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