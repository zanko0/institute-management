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
  BookOpen,
  CheckCircle,
} from 'lucide-react'
import { SemesterForm } from './SemesterForm'

export interface Semester {
  id: string
  name: string
  academicYearId: string
  academicYearName: string
  startDate: string
  endDate: string
  registrationDeadline: string | null
  isCurrent: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    courses: number
    enrolments: number
    examinations: number
  }
}

export interface AcademicYearOption {
  id: string
  name: string
  isCurrent: boolean
}

export interface SemestersTableProps {
  semesters: Semester[]
  academicYears: AcademicYearOption[]
  onEdit: (semester: Semester) => void
  onDelete?: (semester: Semester) => void
}

export function SemestersTable({ semesters, academicYears, onEdit, onDelete }: SemestersTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [academicYearFilter, setAcademicYearFilter] = useState<string>('ALL')
  const [viewingSemester, setViewingSemester] = useState<Semester | null>(null)
  const [deletingSemester, setDeletingSemester] = useState<Semester | null>(null)

  const filteredSemesters = semesters.filter(semester => {
    const matchesSearch =
      semester.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      semester.academicYearName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && semester.isActive) ||
      (statusFilter === 'INACTIVE' && !semester.isActive) ||
      (statusFilter === 'CURRENT' && semester.isCurrent)

    const matchesAcademicYear = academicYearFilter === 'ALL' ||
      semester.academicYearId === academicYearFilter

    return matchesSearch && matchesStatus && matchesAcademicYear
  })

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Semesters</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search semesters..."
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
          <select
            value={academicYearFilter}
            onChange={(e) => setAcademicYearFilter(e.target.value)}
            className="input w-full sm:w-48"
          >
            <option value="ALL">All Academic Years</option>
            {academicYears.map((year) => (
              <option key={year.id} value={year.id}>
                {year.name} {year.isCurrent && '(Current)'}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredSemesters.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' || academicYearFilter !== 'ALL' ? 'No semesters found' : 'No semesters yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th className="hidden md:table-cell">Academic Year</th>
                  <th className="hidden md:table-cell">Start Date</th>
                  <th className="hidden md:table-cell">End Date</th>
                  <th className="hidden lg:table-cell">Registration Deadline</th>
                  <th className="hidden lg:table-cell">Current</th>
                  <th>Status</th>
                  <th className="hidden lg:table-cell">Courses</th>
                  <th className="hidden lg:table-cell">Enrolments</th>
                  <th className="hidden lg:table-cell">Exams</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSemesters.map((semester) => (
                  <tr key={semester.id}>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {semester.name}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {semester.academicYearName}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(semester.startDate)}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(semester.endDate)}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {semester.registrationDeadline ? formatDate(semester.registrationDeadline) : '—'}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      {semester.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          Current
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', {
                          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': semester.isActive,
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !semester.isActive,
                        })}
                      >
                        {semester.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {semester._count.courses}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {semester._count.enrolments}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {semester._count.examinations}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingSemester(semester)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View semester"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(semester)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit semester"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingSemester?.id === semester.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(semester)
                                    setDeletingSemester(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingSemester(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingSemester(semester)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete semester"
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

      {viewingSemester && (
        <SemesterProfileModal
          semester={viewingSemester}
          onClose={() => setViewingSemester(null)}
        />
      )}
    </div>
  )
}

function SemesterProfileModal({
  semester,
  onClose,
}: {
  semester: Semester
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {semester.name}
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
              <p className="text-xl font-bold text-gray-900 dark:text-white">{semester.name}</p>
              <p className="text-gray-500 dark:text-gray-400">
                {semester.academicYearName} · {formatDate(semester.startDate)} - {formatDate(semester.endDate)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {semester.isCurrent && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                  Current
                </span>
              )}
              <span
                className={cn('px-3 py-1 rounded-full text-sm font-medium', {
                  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': semester.isActive,
                  'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !semester.isActive,
                })}
              >
                {semester.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Start Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(semester.startDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">End Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(semester.endDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Registration Deadline</p>
              <p className="font-medium text-gray-900 dark:text-white">{semester.registrationDeadline ? formatDate(semester.registrationDeadline) : 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Current Semester</p>
              <p className="font-medium text-gray-900 dark:text-white">{semester.isCurrent ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Courses</p>
              <p className="font-medium text-gray-900 dark:text-white">{semester._count.courses}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Enrolments</p>
              <p className="font-medium text-gray-900 dark:text-white">{semester._count.enrolments}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Examinations</p>
              <p className="font-medium text-gray-900 dark:text-white">{semester._count.examinations}</p>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Related Records</h4>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {semester._count.courses} Courses
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {semester._count.enrolments} Enrolments
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {semester._count.examinations} Examinations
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