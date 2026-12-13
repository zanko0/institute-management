'use client'

import { useState, useEffect } from 'react'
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
      if (res.ok) {
        const data = await res.json()
        setDepartments(data.departments || [])
      }
    } catch (error) {
      console.error('Failed to fetch departments:', error)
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

  const handleEditDepartment = (department: Department) => {
    setEditingDepartment(department)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Departments</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage academic departments and their heads
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Department
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading departments...</p>
        </div>
      ) : (
        <DepartmentsTable
          departments={departments}
          onEdit={handleEditDepartment}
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