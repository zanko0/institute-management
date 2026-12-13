'use client'

import { useState } from 'react'
import { cn, formatDate, getInitials } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  GraduationCap,
  Eye,
  X,
  Users,
  Clock,
  Calendar,
  Plus,
  CheckCircle,
} from 'lucide-react'
import { ProgrammeForm } from './ProgrammeForm'

export interface Programme {
  id: string
  code: string
  name: string
  description: string | null
  departmentId: string
  durationYears: number
  totalCredits: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  department: { name: string; code: string }
  _count: {
    students: number
    courses: number
    enrolments: number
  }
}

export interface ProgrammesTableProps {
  programmes: Programme[]
  onEdit: (programme: Programme) => void
  onDelete?: (programme: Programme) => void
}

export function ProgrammesTable({ programmes, onEdit, onDelete }: ProgrammesTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [viewingProgramme, setViewingProgramme] = useState<Programme | null>(null)
  const [deletingProgramme, setDeletingProgramme] = useState<Programme | null>(null)

  const filteredProgrammes = programmes.filter(programme => {
    const matchesSearch =
      programme.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      programme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      programme.department.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && programme.isActive) ||
      (statusFilter === 'INACTIVE' && !programme.isActive)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Programmes</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search programmes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-full sm:w-40"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredProgrammes.length === 0 ? (
          <div className="py-12 text-center">
            <GraduationCap className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No programmes found' : 'No programmes yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th className="hidden md:table-cell">Department</th>
                  <th className="hidden lg:table-cell">Duration</th>
                  <th className="hidden lg:table-cell">Total Credits</th>
                  <th className="hidden md:table-cell">Students</th>
                  <th className="hidden lg:table-cell">Courses</th>
                  <th className="hidden lg:table-cell">Status</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProgrammes.map((programme) => (
                  <tr key={programme.id}>
                    <td className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                      {programme.code}
                    </td>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {programme.name}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {programme.department.name} ({programme.department.code})
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {programme.durationYears} years
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {programme.totalCredits}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {programme._count.students}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {programme._count.courses}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', {
                          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': programme.isActive,
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !programme.isActive,
                        })}
                      >
                        {programme.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingProgramme(programme)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View programme"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(programme)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit programme"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingProgramme?.id === programme.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(programme)
                                    setDeletingProgramme(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingProgramme(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingProgramme(programme)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete programme"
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

      {viewingProgramme && (
        <ProgrammeProfileModal
          programme={viewingProgramme}
          onClose={() => setViewingProgramme(null)}
        />
      )}
    </div>
  )
}

function ProgrammeProfileModal({
  programme,
  onClose,
}: {
  programme: Programme
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {programme.name} ({programme.code})
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{programme.name}</p>
              <p className="text-gray-500 dark:text-gray-400">{programme.code} • {programme.department.name}</p>
            </div>
            <span
              className={cn('px-3 py-1 rounded-full text-sm font-medium', {
                'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': programme.isActive,
                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !programme.isActive,
              })}
            >
              {programme.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Department</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {programme.department.name} ({programme.department.code})
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Duration</p>
              <p className="font-medium text-gray-900 dark:text-white">{programme.durationYears} years</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Credits</p>
              <p className="font-medium text-gray-900 dark:text-white">{programme.totalCredits}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Students Enrolled</p>
              <p className="font-medium text-gray-900 dark:text-white">{programme._count.students}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Courses</p>
              <p className="font-medium text-gray-900 dark:text-white">{programme._count.courses}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Enrollments</p>
              <p className="font-medium text-gray-900 dark:text-white">{programme._count.enrolments}</p>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
              <p className="font-medium text-gray-900 dark:text-white">{programme.description || 'No description provided'}</p>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Related Records</h4>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {programme._count.students} Students
              </span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-4 h-4" />
                {programme._count.courses} Courses
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {programme._count.enrolments} Enrollments
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}