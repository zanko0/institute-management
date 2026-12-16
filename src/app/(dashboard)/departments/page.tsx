'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { DepartmentsTable, type Department } from '@/components/departments/DepartmentsTable'
import { DepartmentForm } from '@/components/departments/DepartmentForm'
import { toast } from 'sonner'

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    try {
      const res = await fetch('/api/departments')
      if (!res.ok) {
        throw new Error('Failed to load departments')
      }
      const data = await res.json()
      setDepartments(Array.isArray(data) ? data : (data.departments ?? []))
    } catch (error) {
      console.error('Failed to fetch departments:', error)
      toast.error('Failed to load departments')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDepartmentCreated = () => {
    setShowCreateForm(false)
    fetchDepartments()
    toast.success('Department created successfully')
  }

  const handleDepartmentUpdated = () => {
    setEditingDepartment(null)
    fetchDepartments()
    toast.success('Department updated successfully')
  }

  const handleDepartmentDeleted = async (department: Department) => {
    try {
      const res = await fetch(`/api/departments/${department.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete department')
      }

      fetchDepartments()
      toast.success('Department deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete department')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Departments</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage academic departments and their heads
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Department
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
        <DepartmentsTable
          departments={departments}
          onEdit={(department) => setEditingDepartment(department)}
          onDelete={handleDepartmentDeleted}
        />
      )}

      {showCreateForm && (
        <DepartmentForm
          mode="create"
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleDepartmentCreated}
        />
      )}

      {editingDepartment && (
        <DepartmentForm
          mode="edit"
          department={editingDepartment}
          onClose={() => setEditingDepartment(null)}
          onSuccess={handleDepartmentUpdated}
        />
      )}
    </div>
  )
}