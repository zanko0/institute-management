'use client'

import { useState } from 'react'
import { Search, Edit, Trash2, X, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Examination {
  id: string
  name: string
  courseId: string
  academicYearId: string
  semesterId: string
  examType: string
  examDate: string
  maxMarks: number
  durationMinutes: number
  teacherId: string
  instructions?: string
  status: string
  createdAt: string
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
  teacher: {
    id: string
    employeeId: string
    user: {
      firstName: string
      lastName: string
    }
  }
  _count: {
    results: number
  }
}

export interface Option {
  id: string
  name: string
  code?: string
  employeeId?: string
  academicYearId?: string
}

export interface ExaminationsTableProps {
  examinations: Examination[]
  courses: Option[]
  academicYears: Option[]
  semesters: Option[]
  teachers: Option[]
  onEdit: (examination: Examination) => void
  onDelete?: (examination: Examination) => void
}

const statusBadges: Record<string, string> = {
  DRAFT: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  PUBLISHED: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  ARCHIVED: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300',
}

const examTypeBadges: Record<string, string> = {
  MIDTERM: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300',
  FINAL: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300',
  QUIZ: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  ASSIGNMENT: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  PROJECT: 'border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300',
  PRACTICAL: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
}

export function ExaminationsTable({
  examinations,
  academicYears,
  semesters,
  onEdit,
  onDelete,
}: ExaminationsTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [examTypeFilter, setExamTypeFilter] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [deletingExamination, setDeletingExamination] = useState<Examination | null>(null)

  const q = search.toLowerCase()
  const filteredExaminations = examinations.filter((exam) => {
    const teacherName = exam.teacher?.user
      ? `${exam.teacher.user.firstName} ${exam.teacher.user.lastName}`
      : ''

    const matchesSearch =
      !q ||
      exam.name.toLowerCase().includes(q) ||
      (exam.course?.name || '').toLowerCase().includes(q) ||
      (exam.course?.code || '').toLowerCase().includes(q) ||
      teacherName.toLowerCase().includes(q)

    const matchesStatus = !statusFilter || exam.status === statusFilter
    const matchesExamType = !examTypeFilter || exam.examType === examTypeFilter
    const matchesAcademicYear = !academicYearFilter || exam.academicYearId === academicYearFilter
    const matchesSemester = !semesterFilter || exam.semesterId === semesterFilter

    return matchesSearch && matchesStatus && matchesExamType && matchesAcademicYear && matchesSemester
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Search examinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-[140px]"
          >
            <option value="">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <select
            value={examTypeFilter}
            onChange={(e) => setExamTypeFilter(e.target.value)}
            className="input w-[140px]"
          >
            <option value="">All Types</option>
            <option value="MIDTERM">Midterm</option>
            <option value="FINAL">Final</option>
            <option value="QUIZ">Quiz</option>
            <option value="ASSIGNMENT">Assignment</option>
            <option value="PROJECT">Project</option>
            <option value="PRACTICAL">Practical</option>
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
        {filteredExaminations.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No examinations found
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
                  <th>Exam Name</th>
                  <th>Course</th>
                  <th className="hidden md:table-cell">Academic Year</th>
                  <th className="hidden md:table-cell">Semester</th>
                  <th className="hidden lg:table-cell">Teacher</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th className="text-right">Marks</th>
                  <th className="text-right">Duration</th>
                  <th>Status</th>
                  <th className="text-right">Results</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {filteredExaminations.map((exam) => (
                  <tr
                    key={exam.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                  >
                    <td>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {exam.name}
                      </p>
                      {exam.instructions && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          {exam.instructions}
                        </p>
                      )}
                    </td>
                    <td>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {exam.course?.name || '—'}
                      </p>
                      {exam.course?.code && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {exam.course.code}
                        </p>
                      )}
                    </td>
                    <td className="hidden md:table-cell text-sm text-slate-700 dark:text-slate-300">
                      {exam.academicYear?.name || '—'}
                    </td>
                    <td className="hidden md:table-cell text-sm text-slate-700 dark:text-slate-300">
                      {exam.semester?.name || '—'}
                    </td>
                    <td className="hidden lg:table-cell">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {exam.teacher?.user
                          ? `${exam.teacher.user.firstName} ${exam.teacher.user.lastName}`
                          : '—'}
                      </p>
                      {exam.teacher?.employeeId && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {exam.teacher.employeeId}
                        </p>
                      )}
                    </td>
                    <td>
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                          examTypeBadges[exam.examType] ||
                            'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                        )}
                      >
                        {exam.examType}
                      </span>
                    </td>
                    <td className="text-sm tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {exam.examDate ? new Date(exam.examDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-900 dark:text-white">
                      {exam.maxMarks}
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {exam.durationMinutes} min
                    </td>
                    <td>
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                          statusBadges[exam.status] ||
                            'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                        )}
                      >
                        {exam.status}
                      </span>
                    </td>
                    <td className="text-sm text-right tabular-nums text-slate-900 dark:text-white">
                      {exam._count?.results ?? 0}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEdit(exam)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                          aria-label="Edit examination"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingExamination?.id === exam.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(exam)
                                    setDeletingExamination(null)
                                  }}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingExamination(null)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingExamination(exam)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                                aria-label="Delete examination"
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