'use client'

import { useState } from 'react'
import { Search, Edit, Trash2, Eye, X, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EnrolmentForm } from './EnrolmentForm'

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

export function EnrolmentsTable({
  enrolments,
  students,
  courses,
  academicYears,
  semesters,
  programmes,
  onEdit,
  onDelete,
}: EnrolmentsTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [viewEnrolment, setViewEnrolment] = useState<Enrolment | null>(null)
  const [deletingEnrolment, setDeletingEnrolment] = useState<Enrolment | null>(null)

  const filteredEnrolments = enrolments.filter((enrolment) => {
    const matchesSearch =
      `${enrolment.student.user.firstName} ${enrolment.student.user.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      enrolment.student.studentId.toLowerCase().includes(search.toLowerCase()) ||
      enrolment.course.name.toLowerCase().includes(search.toLowerCase()) ||
      enrolment.course.code.toLowerCase().includes(search.toLowerCase()) ||
      enrolment.programme.name.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = !statusFilter || enrolment.status === statusFilter
    const matchesAcademicYear = !academicYearFilter || enrolment.academicYearId === academicYearFilter
    const matchesSemester = !semesterFilter || enrolment.semesterId === semesterFilter

    return matchesSearch && matchesStatus && matchesAcademicYear && matchesSemester
  })

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      DROPPED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      COMPLETED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      WITHDRAWN: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    }
    return variants[status] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search enrolments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-[160px] px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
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
          {filteredEnrolments.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No enrolments found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                    <th className="w-12 px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Course</th>
                    <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Academic Year</th>
                    <th className="hidden md:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Semester</th>
                    <th className="hidden lg:table-cell px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Programme</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Enrolled</th>
                    <th className="w-32 px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnrolments.map((enrolment) => (
                    <tr key={enrolment.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3 font-medium">
                        <div>
                          <p>{`${enrolment.student.user.firstName} ${enrolment.student.user.lastName}`}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {enrolment.student.studentId}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{enrolment.course.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {enrolment.course.code}
                          </p>
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-4 py-3">{enrolment.academicYear.name}</td>
                      <td className="hidden md:table-cell px-4 py-3">{enrolment.semester.name}</td>
                      <td className="hidden lg:table-cell px-4 py-3">
                        {enrolment.programme.name}
                        {enrolment.programme.code && (
                          <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                            ({enrolment.programme.code})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                            getStatusBadge(enrolment.status)
                          )}
                        >
                          {enrolment.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(enrolment.enrolledAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setViewEnrolment(enrolment)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            aria-label="View enrolment"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEdit(enrolment)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            aria-label="Edit enrolment"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {onDelete && (
                            <>
                              {deletingEnrolment?.id === enrolment.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      onDelete(enrolment)
                                      setDeletingEnrolment(null)
                                    }}
                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    aria-label="Confirm delete"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeletingEnrolment(null)}
                                    className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    aria-label="Cancel delete"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeletingEnrolment(enrolment)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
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

      {viewEnrolment && (
        <EnrolmentForm
          mode="edit"
          enrolment={viewEnrolment}
          students={students}
          courses={courses}
          academicYears={academicYears}
          semesters={semesters}
          programmes={programmes}
          onClose={() => setViewEnrolment(null)}
          onSuccess={() => window.location.reload()}
        />
      )}
    </div>
  )
}