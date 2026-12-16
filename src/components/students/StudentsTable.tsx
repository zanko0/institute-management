'use client'

import { useState } from 'react'
import { cn, getInitials } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  GraduationCap,
  Eye,
  X,
  CheckCircle,
} from 'lucide-react'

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

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  SUSPENDED: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  GRADUATED: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
  WITHDRAWN: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  TRANSFERRED: 'bg-violet-500/15 text-violet-700 dark:text-violet-400',
}

export function StudentsTable({ students, onEdit, onDelete }: StudentsTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null)
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null)

  const filteredStudents = students.filter((student) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      student.studentId.toLowerCase().includes(q) ||
      student.user.firstName.toLowerCase().includes(q) ||
      student.user.lastName.toLowerCase().includes(q) ||
      student.user.email.toLowerCase().includes(q)

    const matchesStatus = statusFilter === 'ALL' || student.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">All Students</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {filteredStudents.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-40 px-3 py-2 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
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

      {filteredStudents.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <GraduationCap className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {searchQuery || statusFilter !== 'ALL' ? 'No matching students' : 'No students yet'}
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
                <th className="py-3.5 pl-6 pr-3 w-14">Avatar</th>
                <th className="py-3.5 px-3">Student ID</th>
                <th className="py-3.5 px-3">Name</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Email</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Department</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Programme</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Status</th>
                <th className="py-3.5 px-3 hidden lg:table-cell text-right">Enrolments</th>
                <th className="py-3.5 pl-3 pr-6 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="group hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3">
                    <div className="w-9 h-9 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                      <span className="text-xs font-semibold">
                        {getInitials(student.user.firstName, student.user.lastName)}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {student.studentId}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {student.user.firstName} {student.user.lastName}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell">
                    <p className="text-sm text-slate-600 dark:text-slate-400 truncate max-w-[220px]">
                      {student.user.email}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell">
                    <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {student.department.name} ({student.department.code})
                    </span>
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell">
                    <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {student.programme.name} ({student.programme.code})
                    </span>
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell">
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                        statusColors[student.status] ?? statusColors.WITHDRAWN
                      )}
                    >
                      {student.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 hidden lg:table-cell text-right">
                    <span className="text-sm tabular-nums text-slate-600 dark:text-slate-400">
                      {student._count?.enrolments ?? 0}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setViewingStudent(student)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                        aria-label="View student"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(student)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                        aria-label="Edit student"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {onDelete &&
                        (deletingStudent?.id === student.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDelete(student)
                                setDeletingStudent(null)
                              }}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label="Confirm delete"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingStudent(null)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                              aria-label="Cancel delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingStudent(student)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            aria-label="Delete student"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {student.user.firstName} {student.user.lastName}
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
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-sky-500/15 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <span className="text-xl font-bold">
                {getInitials(student.user.firstName, student.user.lastName)}
              </span>
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {student.user.firstName} {student.user.lastName}
              </p>
              <p className="text-sm font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {student.studentId}
              </p>
              <span
                className={cn(
                  'px-2.5 py-0.5 rounded-full text-xs font-medium mt-1.5 inline-block',
                  statusColors[student.status] ?? statusColors.WITHDRAWN
                )}
              >
                {student.status}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-200/70 dark:border-white/10 pt-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Email</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{student.user.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Phone</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {student.user.phone || 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Department</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {student.department.name} ({student.department.code})
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Programme</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {student.programme.name} ({student.programme.code})
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Enrolments</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {student._count?.enrolments ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Attendance Records</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {student._count?.attendances ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Exam Results</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {student._count?.results ?? 0}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Invoices</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {student._count?.invoices ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200/70 dark:border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/10 rounded-xl hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}