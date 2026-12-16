'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  Building2,
  CheckCircle,
  X,
} from 'lucide-react'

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

  const filteredDepartments = departments.filter((dept) => {
    const q = searchQuery.toLowerCase()
    return dept.name.toLowerCase().includes(q) || dept.code.toLowerCase().includes(q)
  })

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            All Departments
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {filteredDepartments.length}
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search departments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-9"
          />
        </div>
      </div>

      {filteredDepartments.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <Building2 className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {searchQuery ? 'No matching departments' : 'No departments yet'}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="mt-3 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pl-6 pr-3 w-20">Code</th>
                <th className="py-3.5 px-3">Name</th>
                <th className="py-3.5 px-3">Head</th>
                <th className="py-3.5 px-3 hidden md:table-cell text-right">Programmes</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Teachers</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Students</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Courses</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Status</th>
                <th className="py-3.5 pl-3 pr-6 w-28 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filteredDepartments.map((dept) => (
                <tr
                  key={dept.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {dept.code}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {dept.name}
                    </p>
                    {dept.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
                        {dept.description}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {dept.head ? (
                      <span className="text-sm text-slate-900 dark:text-white">
                        {dept.head.user.firstName} {dept.head.user.lastName}
                      </span>
                    ) : (
                      <span className="text-sm text-slate-400 dark:text-slate-500">
                        Not assigned
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {dept._count?.programmes ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {dept._count?.teachers ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {dept._count?.students ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {dept._count?.courses ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell">
                    <span
                      className={cn(
                        'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                        dept.isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                      )}
                    >
                      {dept.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(dept)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="Edit department"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {onDelete &&
                        (deletingDepartment?.id === dept.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDelete(dept)
                                setDeletingDepartment(null)
                              }}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label="Confirm delete"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingDepartment(null)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                              aria-label="Cancel delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingDepartment(dept)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            aria-label="Delete department"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}