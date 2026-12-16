'use client'

import { useState } from 'react'
import { Search, Edit, Trash2, X, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Enrolment {
  id: string
  studentId: string
  courseId: string
  academicYearId: string
  semesterId: string
  programmeId: string
  status: string
  enrolledAt: string
  student: {
    id: string
    studentId: string
    user: {
      firstName: string
      lastName: string
    }
  }
  course: {
    id: string
    name: string
    code: string
  }
  academicYear: {
    id: string
    name: string
  }
  semester: {
    id: string
    name: string
  }
  programme: {
    id: string
    name: string
    code: string
  }
}

export interface Option {
  id: string
  name: string
  studentId?: string
  code?: string
}

export interface EnrolmentsTableProps {
  enrolments: Enrolment[]
  students: Option[]
  courses: Option[]
  academicYears: Option[]
  semesters: Option[]
  programmes: Option[]
  onEdit: (enrolment: Enrolment) => void
  onDelete?: (enrolment: Enrolment) => void
}

const statusBadges: Record<string, string> = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  DROPPED: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  COMPLETED: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  WITHDRAWN: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300',
}

export function EnrolmentsTable({
  enrolments,
  academicYears,
  semesters,
  onEdit,
  onDelete,
}: EnrolmentsTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [deletingEnrolment, setDeletingEnrolment] = useState<Enrolment | null>(null)

  const q = search.toLowerCase()
  const filteredEnrolments = enrolments.filter((enrolment) => {
    const studentName = enrolment.student?.user
      ? `${enrolment.student.user.firstName} ${enrolment.student.user.lastName}`
      : ''

    const matchesSearch =
      !q ||
      studentName.toLowerCase().includes(q) ||
      (enrolment.student?.studentId || '').toLowerCase().includes(q) ||
      (enrolment.course?.name || '').toLowerCase().includes(q) ||
      (enrolment.course?.code || '').toLowerCase().includes(q) ||
      (enrolment.programme?.name || '').toLowerCase().includes(q)

    const matchesStatus = !statusFilter || enrolment.status === statusFilter
    const matchesAcademicYear = !academicYearFilter || enrolment.academicYearId === academicYearFilter
    const matchesSemester = !semesterFilter || enrolment.semesterId === semesterFilter

    return matchesSearch && matchesStatus && matchesAcademicYear && matchesSemester
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Search enrolments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-[150px]"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="DROPPED">Dropped</option>
            <option value="COMPLETED">Completed</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
          <select
            value={academicYearFilter}
            onChange={(e) => setAcademicYearFilter(e.target.value)}
            className="input w-[170px]"
          >
            <option value="">All Years</option>
            {academicYears.map((year) => (
              <option key={year.id} value={year.id}>
                {year.name}
              </option>
            ))}
          </select>
          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="input w-[170px]"
          >
            <option value="">All Semesters</option>
            {semesters.map((semester) => (
              <option key={semester.id} value={semester.id}>
                {semester.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {filteredEnrolments.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No enrolments found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th className="hidden md:table-cell">Academic Year</th>
                  <th className="hidden md:table-cell">Semester</th>
                  <th className="hidden lg:table-cell">Programme</th>
                  <th>Status</th>
                  <th>Enrolled</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {filteredEnrolments.map((enrolment) => (
                  <tr
                    key={enrolment.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {enrolment.student?.user
                          ? `${enrolment.student.user.firstName} ${enrolment.student.user.lastName}`
                          : '—'}
                      </p>
                      {enrolment.student?.studentId && (
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {enrolment.student.studentId}
                        </p>
                      )}
                    </td>
                    <td>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {enrolment.course?.name || '—'}
                      </p>
                      {enrolment.course?.code && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {enrolment.course.code}
                        </p>
                      )}
                    </td>
                    <td className="hidden md:table-cell text-sm text-slate-700 dark:text-slate-300">
                      {enrolment.academicYear?.name || '—'}
                    </td>
                    <td className="hidden md:table-cell text-sm text-slate-700 dark:text-slate-300">
                      {enrolment.semester?.name || '—'}
                    </td>
                    <td className="hidden lg:table-cell text-sm text-slate-700 dark:text-slate-300">
                      {enrolment.programme?.name || '—'}
                      {enrolment.programme?.code && (
                        <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                          ({enrolment.programme.code})
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                          statusBadges[enrolment.status] ||
                            'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                        )}
                      >
                        {enrolment.status}
                      </span>
                    </td>
                    <td className="text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {enrolment.enrolledAt
                        ? new Date(enrolment.enrolledAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEdit(enrolment)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                          aria-label="Edit enrolment"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingEnrolment?.id === enrolment.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(enrolment)
                                    setDeletingEnrolment(null)
                                  }}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingEnrolment(null)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingEnrolment(enrolment)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                                aria-label="Delete enrolment"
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
    </div>
  )
}