'use client'

import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  Eye,
  X,
  BookOpen,
  CheckCircle,
} from 'lucide-react'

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

export function SemestersTable({
  semesters,
  academicYears,
  onEdit,
  onDelete,
}: SemestersTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [academicYearFilter, setAcademicYearFilter] = useState<string>('ALL')
  const [viewingSemester, setViewingSemester] = useState<Semester | null>(null)
  const [deletingSemester, setDeletingSemester] = useState<Semester | null>(null)

  const filteredSemesters = semesters.filter((semester) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      semester.name.toLowerCase().includes(q) ||
      (semester.academicYearName || '').toLowerCase().includes(q)

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && semester.isActive) ||
      (statusFilter === 'INACTIVE' && !semester.isActive) ||
      (statusFilter === 'CURRENT' && semester.isCurrent)

    const matchesAcademicYear =
      academicYearFilter === 'ALL' || semester.academicYearId === academicYearFilter

    return matchesSearch && matchesStatus && matchesAcademicYear
  })

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">All Semesters</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {filteredSemesters.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search semesters..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-full sm:w-36"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="CURRENT">Current</option>
          </select>
          <select
            value={academicYearFilter}
            onChange={(e) => setAcademicYearFilter(e.target.value)}
            className="input w-full sm:w-44"
          >
            <option value="ALL">All Academic Years</option>
            {(Array.isArray(academicYears) ? academicYears : []).map((year) => (
              <option key={year.id} value={year.id}>
                {year.name} {year.isCurrent && '(Current)'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredSemesters.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <BookOpen className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {searchQuery || statusFilter !== 'ALL' || academicYearFilter !== 'ALL'
              ? 'No matching semesters'
              : 'No semesters yet'}
          </p>
          {(searchQuery || statusFilter !== 'ALL' || academicYearFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('ALL')
                setAcademicYearFilter('ALL')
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
                <th className="py-3.5 px-3 hidden md:table-cell">Academic Year</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Start Date</th>
                <th className="py-3.5 px-3 hidden md:table-cell">End Date</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Reg. Deadline</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Current</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Courses</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Enrolments</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Exams</th>
                <th className="py-3.5 pl-3 pr-6 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filteredSemesters.map((semester) => (
                <tr
                  key={semester.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3 text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {semester.name}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {semester.academicYearName}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatDate(semester.startDate)}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatDate(semester.endDate)}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {semester.registrationDeadline ? formatDate(semester.registrationDeadline) : '—'}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell">
                    {semester.isCurrent && (
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-500/15 text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        Current
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={cn(
                        'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                        semester.isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                      )}
                    >
                      {semester.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {semester._count?.courses ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {semester._count?.enrolments ?? 0}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {semester._count?.examinations ?? 0}
                  </td>
                  <td className="py-3.5 pl-3 pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingSemester(semester)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="View semester"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(semester)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="Edit semester"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {onDelete &&
                        (deletingSemester?.id === semester.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDelete(semester)
                                setDeletingSemester(null)
                              }}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label="Confirm delete"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingSemester(null)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                              aria-label="Cancel delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingSemester(semester)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            aria-label="Delete semester"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {semester.name}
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
              <p className="text-xl font-bold text-slate-900 dark:text-white">{semester.name}</p>
              <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
                {semester.academicYearName} · {formatDate(semester.startDate)} – {formatDate(semester.endDate)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {semester.isCurrent && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-sky-500/15 text-sky-700 dark:text-sky-400">
                  Current
                </span>
              )}
              <span
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
                  semester.isActive
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                )}
              >
                {semester.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-200/70 dark:border-white/10 pt-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Start Date
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {formatDate(semester.startDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                End Date
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {formatDate(semester.endDate)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Registration Deadline
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {semester.registrationDeadline ? formatDate(semester.registrationDeadline) : 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Current Semester
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {semester.isCurrent ? 'Yes' : 'No'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Courses
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {semester._count?.courses ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Enrolments
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {semester._count?.enrolments ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Examinations
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {semester._count?.examinations ?? 0}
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