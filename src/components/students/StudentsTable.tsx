'use client'

import { useState } from 'react'
import { cn, formatDate, getInitials } from '@/lib/utils'
import {
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  User,
  GraduationCap,
  BookOpen,
  DollarSign,
  Eye,
  X,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import { StudentForm } from './StudentForm'
import { toast } from 'sonner'

export interface Student {
  id: string
  studentId: string
  userId: string
  admissionDate: string | Date
  dateOfBirth: string | Date
  gender: string
  address: string
  emergencyContact: string
  emergencyPhone: string
  guardianName: string | null
  guardianPhone: string | null
  guardianEmail: string | null
  departmentId: string
  programmeId: string
  currentYear: number
  currentSemester: number
  status: string
  profilePhoto: string | null
  createdAt: string | Date
  updatedAt: string | Date
  user: {
    firstName: string
    lastName: string
    email: string
    phone: string | null
  }
  department: { name: string; code: string }
  programme: { name: string; code: string }
  _count: {
    enrolments: number
    attendances: number
    results: number
    invoices: number
  }
}

export interface StudentsTableProps {
  students: Student[]
  onEdit: (student: Student) => void
  onDelete?: (student: Student) => void
}

export function StudentsTable({ students, onEdit, onDelete }: StudentsTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null)
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null)

  const filteredStudents = students.filter(student => {
    const matchesSearch =
      student.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.user.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || student.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    SUSPENDED: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    GRADUATED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    WITHDRAWN: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    TRANSFERRED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  }

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Students</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search students..."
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
            <option value="SUSPENDED">Suspended</option>
            <option value="GRADUATED">Graduated</option>
            <option value="WITHDRAWN">Withdrawn</option>
            <option value="TRANSFERRED">Transferred</option>
          </select>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredStudents.length === 0 ? (
          <div className="py-12 text-center">
            <GraduationCap className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No students found' : 'No students yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-16">Avatar</th>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th className="hidden md:table-cell">Department</th>
                  <th className="hidden lg:table-cell">Programme</th>
                  <th className="hidden md:table-cell">Status</th>
                  <th className="hidden lg:table-cell">Enrolments</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                          {getInitials(student.user.firstName, student.user.lastName)}
                        </span>
                      </div>
                    </td>
                    <td className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                      {student.studentId}
                    </td>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {student.user.firstName} {student.user.lastName}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                        {student.user.email}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {student.department.name} ({student.department.code})
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {student.programme.name} ({student.programme.code})
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', statusColors[student.status])}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {student._count?.enrolments ?? 0}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingStudent(student)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View student"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEdit(student)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit student"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {onDelete && (
                          <>
                            {deletingStudent?.id === student.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(student)
                                    setDeletingStudent(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingStudent(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingStudent(student)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete student"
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

      {viewingStudent && (
        <StudentProfileModal
          student={viewingStudent}
          onClose={() => setViewingStudent(null)}
        />
      )}
    </div>
  )
}

function StudentProfileModal({
  student,
  onClose,
}: {
  student: Student
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {student.user.firstName} {student.user.lastName}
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
                {student.user.firstName.charAt(0)}{student.user.lastName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {student.user.firstName} {student.user.lastName}
              </p>
              <p className="text-gray-500 dark:text-gray-400">{student.studentId}</p>
              <span
                className={cn('px-2 py-0.5 rounded-full text-xs font-medium mt-1 inline-block', {
                  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400': student.status === 'ACTIVE',
                  'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400': student.status === 'SUSPENDED',
                  'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400': student.status === 'GRADUATED',
                  'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300': student.status === 'WITHDRAWN',
                  'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400': student.status === 'TRANSFERRED',
                })}
              >
                {student.status}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="font-medium text-gray-900 dark:text-white">{student.user.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
              <p className="font-medium text-gray-900 dark:text-white">{student.user.phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Department</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {student.department.name} ({student.department.code})
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Programme</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {student.programme.name} ({student.programme.code})
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active Enrolments</p>
              <p className="font-medium text-gray-900 dark:text-white">{student._count.enrolments}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Attendance Records</p>
              <p className="font-medium text-gray-900 dark:text-white">{student._count.attendances}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Exam Results</p>
              <p className="font-medium text-gray-900 dark:text-white">{student._count.results}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Invoices</p>
              <p className="font-medium text-gray-900 dark:text-white">{student._count.invoices}</p>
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