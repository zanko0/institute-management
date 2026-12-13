'use client'

import { useState } from 'react'
import { cn, formatDate, getInitials } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  User,
  GraduationCap,
  BookOpen,
  Eye,
  X,
  CheckCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { TeacherForm } from './TeacherForm'

export interface Teacher {
  id: string
  teacherId: string
  employeeId: string
  userId: string
  departmentId: string
  specialization: string | null
  qualifications: string | null
  hireDate: string | Date
  employmentStatus: string
  createdAt: string | Date
  updatedAt: string | Date
  user: {
    firstName: string
    lastName: string
    email: string
    phone: string | null
  }
  department: { name: string; code: string }
  _count: {
    courses: number
    timetables: number
    examinations: number
  }
}

export interface TeachersTableProps {
  teachers: Teacher[]
  onEdit: (teacher: Teacher) => void
  onDelete?: (teacher: Teacher) => void
}

export function TeachersTable({ teachers, onEdit, onDelete }: TeachersTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [viewingTeacher, setViewingTeacher] = useState<Teacher | null>(null)
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null)

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch =
      teacher.teacherId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      teacher.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      teacher.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      teacher.user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      teacher.user.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || teacher.employmentStatus === statusFilter

    return matchesSearch && matchesStatus
  })

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    INACTIVE: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    ON_LEAVE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    TERMINATED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  }

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Teachers</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search teachers..."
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
            <option value="ON_LEAVE">On Leave</option>
            <option value="TERMINATED">Terminated</option>
          </select>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredTeachers.length === 0 ? (
          <div className="py-12 text-center">
            <GraduationCap className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No teachers found' : 'No teachers yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-16">Avatar</th>
                  <th>Teacher ID</th>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th className="hidden md:table-cell">Department</th>
                  <th className="hidden lg:table-cell">Specialization</th>
                  <th className="hidden md:table-cell">Status</th>
                  <th className="hidden lg:table-cell">Courses</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher.id}>
                    <td>
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                          {getInitials(teacher.user.firstName, teacher.user.lastName)}
                        </span>
                      </div>
                    </td>
                    <td className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                      {teacher.teacherId}
                    </td>
                    <td className="font-mono text-sm text-gray-600 dark:text-gray-400">
                      {teacher.employeeId}
                    </td>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {teacher.user.firstName} {teacher.user.lastName}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                        {teacher.user.email}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {teacher.department.name} ({teacher.department.code})
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                        {teacher.specialization || '—'}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', statusColors[teacher.employmentStatus])}
                      >
                        {teacher.employmentStatus}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {teacher._count.courses}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingTeacher(teacher)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View teacher"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(teacher)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit teacher"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingTeacher?.id === teacher.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(teacher)
                                    setDeletingTeacher(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingTeacher(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingTeacher(teacher)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete teacher"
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

      {viewingTeacher && (
        <TeacherProfileModal
          teacher={viewingTeacher}
          onClose={() => setViewingTeacher(null)}
        />
      )}
    </div>
  )
}

function TeacherProfileModal({
  teacher,
  onClose,
}: {
  teacher: Teacher
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {teacher.user.firstName} {teacher.user.lastName}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-700 dark:text-primary-300">
                {teacher.user.firstName.charAt(0)}{teacher.user.lastName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {teacher.user.firstName} {teacher.user.lastName}
              </p>
              <p className="text-gray-500 dark:text-gray-400">{teacher.teacherId}</p>
              <span
                className={cn('px-2 py-0.5 rounded-full text-xs font-medium mt-1 inline-block', {
                  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': teacher.employmentStatus === 'ACTIVE',
                  'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': teacher.employmentStatus === 'INACTIVE',
                  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400': teacher.employmentStatus === 'ON_LEAVE',
                  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400': teacher.employmentStatus === 'TERMINATED',
                })}
              >
                {teacher.employmentStatus}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="font-medium text-gray-900 dark:text-white">{teacher.user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
              <p className="font-medium text-gray-900 dark:text-white">{teacher.user.phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Employee ID</p>
              <p className="font-medium text-gray-900 dark:text-white">{teacher.employeeId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Department</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {teacher.department.name} ({teacher.department.code})
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Specialization</p>
              <p className="font-medium text-gray-900 dark:text-white">{teacher.specialization || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Qualifications</p>
              <p className="font-medium text-gray-900 dark:text-white">{teacher.qualifications || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Hire Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(teacher.hireDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Courses Teaching</p>
              <p className="font-medium text-gray-900 dark:text-white">{teacher._count.courses}</p>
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