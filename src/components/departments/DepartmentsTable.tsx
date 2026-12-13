'use client'

import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import {
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  CheckCircle,
  X,
} from 'lucide-react'
import { DepartmentForm } from './DepartmentForm'

export interface Department {
  id: string
  code: string
  name: string
  description: string | null
  isActive: boolean
  createdAt: Date
  headId: string | null
  head: {
    user: { firstName: string; lastName: string }
  } | null
  _count: {
    programmes: number
    teachers: number
    students: number
    courses: number
  }
}

export interface DepartmentsTableProps {
  departments: Department[]
  onEdit: (department: Department) => void
  onDelete?: (department: Department) => void
}

export function DepartmentsTable({ departments, onEdit, onDelete }: DepartmentsTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [deletingDepartment, setDeletingDepartment] = useState<Department | null>(null)

  const filteredDepartments = departments.filter(
    dept =>
      dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.code.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Departments</h2>
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search departments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="card-body p-0">
        {filteredDepartments.length === 0 ? (
          <div className="py-12 text-center">
            <Building2 className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery ? 'No departments found' : 'No departments yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-12">Code</th>
                  <th>Name</th>
                  <th>Head</th>
                  <th className="hidden md:table-cell">Programmes</th>
                  <th className="hidden lg:table-cell">Teachers</th>
                  <th className="hidden lg:table-cell">Students</th>
                  <th className="hidden lg:table-cell">Courses</th>
                  <th className="hidden md:table-cell">Status</th>
                  <th className="w-40">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dept) => (
                  <tr key={dept.id}>
                    <td className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                      {dept.code}
                    </td>
                    <td>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {dept.name}
                        </p>
                        {dept.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                            {dept.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td>
                      {dept.head ? (
                        <span className="text-sm text-gray-900 dark:text-white">
                          {dept.head.user.firstName} {dept.head.user.lastName}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400 dark:text-gray-500">Not assigned</span>
                      )}
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {dept._count.programmes}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {dept._count.teachers}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {dept._count.students}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {dept._count.courses}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-xs font-medium',
                          dept.isActive
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        )}
                      >
                        {dept.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEdit(dept)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit department"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingDepartment?.id === dept.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(dept)
                                    setDeletingDepartment(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingDepartment(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingDepartment(dept)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete department"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deletingDepartment && !onDelete && (
        <DeleteConfirmModal
          department={deletingDepartment}
          onClose={() => setDeletingDepartment(null)}
        />
      )}
    </div>
  )
}

function DeleteConfirmModal({
  department,
  onClose,
}: {
  department: Department
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Delete Department
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Are you sure you want to delete <strong>{department.name}</strong> ({department.code})?
          This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              // TODO: Implement delete
              onClose()
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}