'use client'

import { useState } from 'react'
import { Search, Edit, Trash2, Eye, X, CheckCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExaminationForm } from './ExaminationForm'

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

export function ExaminationsTable({
  examinations,
  courses,
  academicYears,
  semesters,
  teachers,
  onEdit,
  onDelete,
}: ExaminationsTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [examTypeFilter, setExamTypeFilter] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [viewExamination, setViewExamination] = useState<Examination | null>(null)
  const [deletingExamination, setDeletingExamination] = useState<Examination | null>(null)
  const [editExamination, setEditExamination] = useState<Examination | null>(null)

  const filteredExaminations = examinations.filter((exam) => {
    const matchesSearch =
      exam.name.toLowerCase().includes(search.toLowerCase()) ||
      exam.course.name.toLowerCase().includes(search.toLowerCase()) ||
      exam.course.code.toLowerCase().includes(search.toLowerCase()) ||
      `${exam.teacher.user.firstName} ${exam.teacher.user.lastName}`.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = !statusFilter || exam.status === statusFilter
    const matchesExamType = !examTypeFilter || exam.examType === examTypeFilter
    const matchesAcademicYear = !academicYearFilter || exam.academicYearId === academicYearFilter
    const matchesSemester = !semesterFilter || exam.semesterId === semesterFilter

    return matchesSearch && matchesStatus && matchesExamType && matchesAcademicYear && matchesSemester
  })

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      DRAFT: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      PUBLISHED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      ARCHIVED: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    }
    return variants[status] || 'bg-gray-100 text-gray-800'
  }

  const getExamTypeBadge = (type: string) => {
    const variants: Record<string, string> = {
      MIDTERM: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      FINAL: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      QUIZ: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      ASSIGNMENT: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      PROJECT: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
      PRACTICAL: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
    }
    return variants[type] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search examinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-[140px] px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <select
            value={examTypeFilter}
            onChange={(e) => setExamTypeFilter(e.target.value)}
            className="w-[140px] px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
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
            className="w-[180px] px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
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
            className="w-[180px] px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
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

      <div className="card">
        <div className="card-body p-0">
          {filteredExaminations.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No examinations found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                    <th className="w-12 px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Exam Name</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Course</th>
                    <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Academic Year</th>
                    <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Semester</th>
                    <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Teacher</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Marks</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Duration</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Results</th>
                    <th className="w-32 px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExaminations.map((exam) => (
                    <tr key={exam.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3 font-medium">
                        <div>
                          <p>{exam.name}</p>
                          {exam.instructions && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                              {exam.instructions}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{exam.course.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {exam.course.code}
                          </p>
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-4 py-3">{exam.academicYear.name}</td>
                      <td className="hidden md:table-cell px-4 py-3">{exam.semester.name}</td>
                      <td className="hidden lg:table-cell px-4 py-3">
                        <div>
                          <p className="font-medium">
                            {`${exam.teacher.user.firstName} ${exam.teacher.user.lastName}`}
                          </p>
                          {exam.teacher.employeeId && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {exam.teacher.employeeId}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                            getExamTypeBadge(exam.examType)
                          )}
                        >
                          {exam.examType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {new Date(exam.examDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                        {exam.maxMarks}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                        {exam.durationMinutes} min
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                            getStatusBadge(exam.status)
                          )}
                        >
                          {exam.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                        {exam._count.results}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setViewExamination(exam)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            aria-label="View examination"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditExamination(exam)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            aria-label="Edit examination"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {onDelete && (
                            <>
                              {deletingExamination?.id === exam.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      onDelete(exam)
                                      setDeletingExamination(null)
                                    }}
                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    aria-label="Confirm delete"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeletingExamination(null)}
                                    className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    aria-label="Cancel delete"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeletingExamination(exam)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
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

      {viewExamination && (
        <ExaminationForm
          mode="edit"
          examination={viewExamination}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          teachers={teachers}
          onClose={() => setViewExamination(null)}
          onSuccess={() => window.location.reload()}
        />
      )}

      {editExamination && (
        <ExaminationForm
          mode="edit"
          examination={editExamination}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          teachers={teachers}
          onClose={() => setEditExamination(null)}
          onSuccess={() => window.location.reload()}
        />
      )}
    </div>
  )
}