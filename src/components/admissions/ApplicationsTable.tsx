'use client'

import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  User,
  Mail,
  Phone,
  Calendar,
  Eye,
  X,
  CheckCircle,
  XCircle,
  Clock,
  GraduationCap,
  Building2,
  Plus,
  Filter,
} from 'lucide-react'
import { ApplicationForm } from './ApplicationForm'

interface Application {
  id: string
  applicationNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  dateOfBirth: string
  gender: string
  address: string | null
  previousEducation: string | null
  status: string
  submittedAt: string
  reviewedAt: string | null
  reviewNotes: string | null
  desiredDepartmentId: string
  desiredProgrammeId: string
  reviewedById: string | null
  desiredDepartment: { id: string; name: string; code: string }
  desiredProgramme: { id: string; name: string; code: string }
  reviewedBy: { id: string; firstName: string; lastName: string } | null
}

interface ApplicationsTableProps {
  applications: Application[]
}

export function ApplicationsTable({ applications }: ApplicationsTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [editingApplication, setEditingApplication] = useState<Application | null>(null)
  const [viewingApplication, setViewingApplication] = useState<Application | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const statusOptions = [
    { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
    { value: 'UNDER_REVIEW', label: 'Under Review', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    { value: 'ACCEPTED', label: 'Accepted', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    { value: 'REJECTED', label: 'Rejected', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
    { value: 'WAITLISTED', label: 'Waitlisted', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  ]

  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.value === status) || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' }
  }

  const filteredApplications = applications.filter(application => {
    const matchesSearch =
      application.applicationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.desiredDepartment.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      application.desiredProgramme.name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || application.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Applications</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-full sm:w-48"
          >
            <option value="ALL">All Statuses</option>
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredApplications.length === 0 ? (
          <div className="py-12 text-center">
            <User className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No applications found' : 'No applications yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>App. Number</th>
                  <th>Applicant</th>
                  <th className="hidden md:table-cell">Contact</th>
                  <th className="hidden lg:table-cell">Desired Programme</th>
                  <th className="hidden md:table-cell">Department</th>
                  <th>Status</th>
                  <th className="hidden lg:table-cell">Submitted</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((application) => (
                  <tr key={application.id}>
                    <td className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                      {application.applicationNumber}
                    </td>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {application.firstName} {application.lastName}
                      </p>
                    </td>
                    <td className="hidden md:table-cell">
                      <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {application.email}
                        </span>
                        {application.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {application.phone}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400 truncate block max-w-xs">
                        {application.desiredProgramme.name}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {application.desiredDepartment.name} ({application.desiredDepartment.code})
                      </span>
                    </td>
                    <td>
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', getStatusConfig(application.status).color)}
                      >
                        {statusOptions.find(s => s.value === application.status)?.label || application.status}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(application.submittedAt)}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingApplication(application)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View application"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingApplication(application)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="Edit application"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {}}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          aria-label="Delete application"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreateModal && (
        <ApplicationForm
          mode="create"
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {editingApplication && (
        <ApplicationForm
          mode="edit"
          application={editingApplication}
          onClose={() => setEditingApplication(null)}
        />
      )}

      {viewingApplication && (
        <ApplicationProfileModal
          application={viewingApplication}
          onClose={() => setViewingApplication(null)}
        />
      )}
    </div>
  )
}

function ApplicationProfileModal({
  application,
  onClose,
}: {
  application: Application
  onClose: () => void
}) {
  const statusOptions = [
    { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
    { value: 'UNDER_REVIEW', label: 'Under Review', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    { value: 'ACCEPTED', label: 'Accepted', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    { value: 'REJECTED', label: 'Rejected', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
    { value: 'WAITLISTED', label: 'Waitlisted', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  ]
  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.value === status) || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {application.firstName} {application.lastName} ({application.applicationNumber})
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {application.firstName} {application.lastName}
              </p>
              <p className="text-gray-500 dark:text-gray-400">
                {application.applicationNumber} • {application.desiredProgramme.name} • {application.desiredDepartment.name}
              </p>
            </div>
            <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getStatusConfig(application.status).color)}>
              {statusOptions.find(s => s.value === application.status)?.label || application.status}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="font-medium text-gray-900 dark:text-white">{application.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
              <p className="font-medium text-gray-900 dark:text-white">{application.phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Date of Birth</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(application.dateOfBirth)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Gender</p>
              <p className="font-medium text-gray-900 dark:text-white">{application.gender}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Submitted</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(application.submittedAt)}</p>
            </div>
            {application.reviewedAt && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Reviewed</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatDate(application.reviewedAt)}</p>
              </div>
            )}
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Address</p>
              <p className="font-medium text-gray-900 dark:text-white">{application.address || 'Not provided'}</p>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Previous Education</p>
              <p className="font-medium text-gray-900 dark:text-white">{application.previousEducation || 'Not provided'}</p>
            </div>
            {application.reviewNotes && (
              <div className="sm:col-span-2 lg:col-span-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">Review Notes</p>
                <p className="font-medium text-gray-900 dark:text-white">{application.reviewNotes}</p>
              </div>
            )}
          </div>

          {application.reviewedBy && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Reviewed By</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {application.reviewedBy.firstName} {application.reviewedBy.lastName}
              </p>
            </div>
          )}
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