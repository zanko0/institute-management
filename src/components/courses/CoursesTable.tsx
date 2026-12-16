'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  BookOpen,
  Eye,
  X,
  CheckCircle,
} from 'lucide-react'

export interface Course {
  id: string
  courseId: string
  name: string
  code: string
  description: string | null
  credits: number
  departmentId: string
  teacherId: string | null
  academicTermId: string
  schedule: string | null
  classroom: string | null
  maxStudents: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  department: { name: string; code: string }
  academicTerm: { name: string; startDate: Date; endDate: Date }
  teacher: { user: { firstName: string; lastName: string }; teacherId: string } | null
  _count: {
    enrollments: number
    timetables: number
    examinations: number
    assignments: number
  }
}

export interface CoursesTableProps {
  courses: Course[]
  onEdit: (course: Course) => void
  onDelete?: (course: Course) => void
}

export function CoursesTable({ courses, onEdit, onDelete }: CoursesTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null)
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null)

  const filteredCourses = courses.filter((course) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      course.courseId.toLowerCase().includes(q) ||
      course.name.toLowerCase().includes(q) ||
      course.code.toLowerCase().includes(q) ||
      course.department.name.toLowerCase().includes(q)

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && course.isActive) ||
      (statusFilter === 'INACTIVE' && !course.isActive)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">All Courses</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {filteredCourses.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search courses..."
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
          </select>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <BookOpen className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {searchQuery || statusFilter !== 'ALL' ? 'No matching courses' : 'No courses yet'}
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
                <th className="py-3.5 pl-6 pr-3">Code</th>
                <th className="py-3.5 px-3">Name</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Department</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Term</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Teacher</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Credits</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Enrolled</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Status</th>
                <th className="py-3.5 pl-3 pr-6 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filteredCourses.map((course) => (
                <tr
                  key={course.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {course.code}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-xs">
                      {course.name}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {course.department.name} ({course.department.code})
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {course.academicTerm.name}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell whitespace-nowrap">
                    {course.teacher ? (
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {course.teacher.user.firstName} {course.teacher.user.lastName}
                      </span>
                    ) : (
                      <span className="text-sm text-slate-400 dark:text-slate-500">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-600 dark:text-slate-400">
                    {course.credits}
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right text-sm tabular-nums text-slate-900 dark:text-white">
                    {course._count?.enrollments ?? 0}
                    <span className="text-slate-400">/{course.maxStudents}</span>
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell">
                    <span
                      className={cn(
                        'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                        course.isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                      )}
                    >
                      {course.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingCourse(course)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="View course"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(course)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        aria-label="Edit course"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {onDelete &&
                        (deletingCourse?.id === course.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDelete(course)
                                setDeletingCourse(null)
                              }}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label="Confirm delete"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingCourse(null)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                              aria-label="Cancel delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingCourse(course)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            aria-label="Delete course"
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

      {viewingCourse && (
        <CourseProfileModal
          course={viewingCourse}
          onClose={() => setViewingCourse(null)}
        />
      )}
    </div>
  )
}

function CourseProfileModal({
  course,
  onClose,
}: {
  course: Course
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {course.name} ({course.code})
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
              <p className="text-xl font-bold text-slate-900 dark:text-white">{course.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {course.code} • {course.department.name}
              </p>
            </div>
            <span
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium',
                course.isActive
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
              )}
            >
              {course.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-200/70 dark:border-white/10 pt-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Department
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {course.department.name} ({course.department.code})
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Academic Term
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {course.academicTerm.name}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Credits
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {course.credits}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Enrolled / Capacity
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {course._count?.enrollments ?? 0} / {course.maxStudents}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Timetables
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {course._count?.timetables ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Examinations
              </p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {course._count?.examinations ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Teacher
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {course.teacher
                  ? `${course.teacher.user.firstName} ${course.teacher.user.lastName} (${course.teacher.teacherId})`
                  : 'Unassigned'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Schedule
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {course.schedule || 'Not specified'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Classroom
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {course.classroom || 'Not specified'}
              </p>
            </div>
            <div className="sm:col-span-3">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Description
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {course.description || 'No description provided'}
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