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
  CheckCircle,
} from 'lucide-react'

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

  const filteredYears = academicYears.filter((year) => {
    const matchesSearch = year.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && year.isActive) ||
      (statusFilter === 'INACTIVE' && !year.isActive) ||
      (statusFilter === 'CURRENT' && year.isCurrent)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            All Academic Years
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {filteredYears.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search academic years..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-9"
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

      {filteredYears.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <Calendar className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {searchQuery || statusFilter !== 'ALL'
              ? 'No matching academic years'
              : 'No academic years yet'}
          </p>
          {(searchQuery || statusFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('ALL')
              }}
              className="mt-3 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pl-6 pr-3">Name</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Start Date</th>
                <th className="py-3.5 px-3 hidden md:table-cell">End Date</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Current</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Semesters</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Courses</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Enrolments</th>
                <th className="py-3.5 pl-3 pr-6 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filteredYears.map((year) => (
                <tr
                  key={year.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3 text-sm font-medium tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {year.name}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatDate(year.startDate)}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatDate(year.endDate)}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell">
                    {year.isCurrent && (
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-500/15 text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        Current
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={cn(
                        'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                        year.isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                      )}
                    >
                      {year.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {year._count?.semesters ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {year._count?.courses ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {year._count?.enrolments ?? 0}
                  </td>
                  <td className="py-3.5 pl-3 pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingYear(year)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="View academic year"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(year)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="Edit academic year"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {onDelete &&
                        (deletingYear?.id === year.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDelete(year)
                                setDeletingYear(null)
                              }}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label="Confirm delete"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingYear(null)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                              aria-label="Cancel delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingYear(year)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            aria-label="Delete academic year"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {academicYear.name}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {academicYear.name}
              </p>
              <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
                {formatDate(academicYear.startDate)} – {formatDate(academicYear.endDate)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {academicYear.isCurrent && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-sky-500/15 text-sky-700 dark:text-sky-400">
                  Current
                </span>
              )}
              <span
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
                  academicYear.isActive
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                )}
              >
                {academicYear.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-200/70 dark:border-white/10 pt-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Start Date
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {formatDate(academicYear.startDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                End Date
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {formatDate(academicYear.endDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Current Year
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {academicYear.isCurrent ? 'Yes' : 'No'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Semesters
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {academicYear._count?.semesters ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Courses
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {academicYear._count?.courses ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Enrolments
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {academicYear._count?.enrolments ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200/70 dark:border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-white/10 border border-slate-300 dark:border-white/15 rounded-xl hover:bg-slate-200/80 dark:hover:bg-white/15 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}