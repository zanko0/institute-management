'use client'

import { useState } from 'react'
import { cn, formatDate, getInitials } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  BookOpen,
  Eye,
  X,
  Users,
  Clock,
  Calendar,
  CheckCircle,
} from 'lucide-react'
import { CourseForm } from './CourseForm'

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
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null)
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null)

  const filteredCourses = courses.filter(course => {
    const matchesSearch =
      course.courseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.department.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && course.isActive) ||
      (statusFilter === 'INACTIVE' && !course.isActive)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Courses</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search courses..."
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
        {filteredCourses.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No courses found' : 'No courses yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Course ID</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th className="hidden md:table-cell">Department</th>
                  <th className="hidden lg:table-cell">Term</th>
                  <th className="hidden md:table-cell">Teacher</th>
                  <th className="hidden lg:table-cell">Credits</th>
                  <th className="hidden md:table-cell">Max Students</th>
                  <th className="hidden lg:table-cell">Enrolled</th>
                  <th className="hidden lg:table-cell">Status</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                      {course.courseId}
                    </td>
                    <td className="font-mono text-sm text-gray-600 dark:text-gray-400">
                      {course.code}
                    </td>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {course.name}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {course.department.name} ({course.department.code})
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {course.academicTerm.name}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      {course.teacher ? (
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {course.teacher.user.firstName} {course.teacher.user.lastName}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400 dark:text-gray-500">Unassigned</span>
                      )}
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {course.credits}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {course.maxStudents}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {course._count.enrollments}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', {
                          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': course.isActive,
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !course.isActive,
                        })}
                      >
                        {course.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingCourse(course)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View course"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(course)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit course"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingCourse?.id === course.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(course)
                                    setDeletingCourse(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingCourse(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingCourse(course)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete course"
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

      {editingCourse && (
        <CourseForm
          mode="edit"
          course={editingCourse}
          onClose={() => setEditingCourse(null)}
        />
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {course.name} ({course.code})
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
              <p className="text-xl font-bold text-gray-900 dark:text-white">{course.name}</p>
              <p className="text-gray-500 dark:text-gray-400">{course.courseId} • {course.code}</p>
            </div>
            <span
              className={cn('px-3 py-1 rounded-full text-sm font-medium', {
                'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': course.isActive,
                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': !course.isActive,
              })}
            >
              {course.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Department</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {course.department.name} ({course.department.code})
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Academic Term</p>
              <p className="font-medium text-gray-900 dark:text-white">{course.academicTerm.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Credits</p>
              <p className="font-medium text-gray-900 dark:text-white">{course.credits}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Max Students</p>
              <p className="font-medium text-gray-900 dark:text-white">{course.maxStudents}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Currently Enrolled</p>
              <p className="font-medium text-gray-900 dark:text-white">{course._count.enrollments}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Teacher</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {course.teacher ? `${course.teacher.user.firstName} ${course.teacher.user.lastName} (${course.teacher.teacherId})` : 'Unassigned'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Schedule</p>
              <p className="font-medium text-gray-900 dark:text-white">{course.schedule || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Classroom</p>
              <p className="font-medium text-gray-900 dark:text-white">{course.classroom || 'Not specified'}</p>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
              <p className="font-medium text-gray-900 dark:text-white">{course.description || 'No description provided'}</p>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Related Records</h4>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {course._count.enrollments} Enrollments
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {course._count.timetables} Timetables
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {course._count.examinations} Examinations
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {course._count.assignments} Assignments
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