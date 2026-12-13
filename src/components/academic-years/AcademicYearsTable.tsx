'use client'

import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  Calendar,
  Eye,
  X,
  Plus,
  CheckCircle,
} from 'lucide-react'
import { AcademicYearForm } from './AcademicYearForm'

export interface AcademicYear {
  id: string
  name: string
  startDate: string
  endDate: string
  isCurrent: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    semesters: number
    courses: number
    enrolments: number
  }
}

export interface AcademicYearsTableProps {
  academicYears: AcademicYear[]
  onEdit: (academicYear: AcademicYear) => void
  onDelete?: (academicYear: AcademicYear) => void
}

export function AcademicYearsTable({ academicYears, onEdit, onDelete }: AcademicYearsTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [viewingYear, setViewingYear] = useState<AcademicYear | null>(null)
  const [deletingYear, setDeletingYear] = useState<AcademicYear | null>(null)

  const filteredYears = academicYears.filter(year => {
    const matchesSearch =
      year.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && year.isActive) ||
      (statusFilter === 'INACTIVE' && !year.isActive) ||
      (statusFilter === 'CURRENT' && year.isCurrent)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Academic Years</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search academic years..."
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
            <option value="CURRENT">Current</option>
          </select>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredYears.length === 0 ? (
          <div className="py-12 text-center">
            <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No academic years found' : 'No academic years yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th className="hidden md:table-cell">Start Date</th>
                  <th className="hidden md:table-cell">End Date</th>
                  <th className="hidden lg:table-cell">Current</th>
                  <th>Status</th>
                  <th className="hidden lg:table-cell">Semesters</th>
                  <th className="hidden lg:table-cell">Courses</th>
                  <th className="hidden lg:table-cell">Enrolments</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredYears.map((year) => (
                  <tr key={year.id}>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {year.name}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(year.startDate)}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(year.endDate)}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      {year.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          Current
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', {
                          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': year.isActive,
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !year.isActive,
                        })}
                      >
                        {year.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {year._count.semesters}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {year._count.courses}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {year._count.enrolments}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingYear(year)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View academic year"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(year)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit academic year"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingYear?.id === year.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(year)
                                    setDeletingYear(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingYear(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingYear(year)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete academic year"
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

      {viewingYear && (
        <AcademicYearProfileModal
          academicYear={viewingYear}
          onClose={() => setViewingYear(null)}
        />
      )}
    </div>
  )
}

function AcademicYearProfileModal({
  academicYear,
  onClose,
}: {
  academicYear: AcademicYear
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {academicYear.name}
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
              <p className="text-xl font-bold text-gray-900 dark:text-white">{academicYear.name}</p>
              <p className="text-gray-500 dark:text-gray-400">
                {formatDate(academicYear.startDate)} - {formatDate(academicYear.endDate)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {academicYear.isCurrent && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                  Current
                </span>
              )}
              <span
                className={cn('px-3 py-1 rounded-full text-sm font-medium', {
                  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': academicYear.isActive,
                  'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !academicYear.isActive,
                })}
              >
                {academicYear.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Start Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(academicYear.startDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">End Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(academicYear.endDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Current Year</p>
              <p className="font-medium text-gray-900 dark:text-white">{academicYear.isCurrent ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Semesters</p>
              <p className="font-medium text-gray-900 dark:text-white">{academicYear._count.semesters}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Courses</p>
              <p className="font-medium text-gray-900 dark:text-white">{academicYear._count.courses}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Enrolments</p>
              <p className="font-medium text-gray-900 dark:text-white">{academicYear._count.enrolments}</p>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Related Records</h4>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {academicYear._count.semesters} Semesters
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {academicYear._count.courses} Courses
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {academicYear._count.enrolments} Enrolments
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