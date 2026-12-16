'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn, formatDate } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  User,
  Mail,
  Phone,
  Eye,
  X,
  Plus,
  CheckCircle,
} from 'lucide-react'
import { toast } from 'sonner'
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

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-400' },
  { value: 'UNDER_REVIEW', label: 'Under Review', color: 'bg-sky-500/15 text-sky-700 dark:text-sky-400' },
  { value: 'ACCEPTED', label: 'Accepted', color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' },
  { value: 'REJECTED', label: 'Rejected', color: 'bg-rose-500/15 text-rose-700 dark:text-rose-400' },
  { value: 'WAITLISTED', label: 'Waitlisted', color: 'bg-violet-500/15 text-violet-700 dark:text-violet-400' },
]

const getStatusConfig = (status: string) =>
  STATUS_OPTIONS.find((s) => s.value === status) ?? {
    label: status,
    color: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  }

export function ApplicationsTable({ applications }: ApplicationsTableProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [editingApplication, setEditingApplication] = useState<Application | null>(null)
  const [viewingApplication, setViewingApplication] = useState<Application | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const filteredApplications = applications.filter((application) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      application.applicationNumber.toLowerCase().includes(q) ||
      application.firstName.toLowerCase().includes(q) ||
      application.lastName.toLowerCase().includes(q) ||
      application.email.toLowerCase().includes(q) ||
      application.desiredDepartment.name.toLowerCase().includes(q) ||
      application.desiredProgramme.name.toLowerCase().includes(q)

    const matchesStatus = statusFilter === 'ALL' || application.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/applications/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to delete application')
      }
      toast.success('Application deleted')
      setConfirmDeleteId(null)
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete application')
    }
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-glass-in">
      <div className="px-6 py-5 border-b border-slate-200/70 dark:border-white/10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Applications</h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium tabular-nums bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {filteredApplications.length}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-full sm:w-44"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>
      </div>

      {filteredApplications.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <User className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {searchQuery || statusFilter !== 'ALL' ? 'No matching applications' : 'No applications yet'}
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
                <th className="py-3.5 pl-6 pr-3">App. Number</th>
                <th className="py-3.5 px-3">Applicant</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Contact</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Desired Programme</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Department</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 hidden lg:table-cell">Submitted</th>
                <th className="py-3.5 pl-3 pr-6 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filteredApplications.map((application) => {
                const statusCfg = getStatusConfig(application.status)
                return (
                  <tr
                    key={application.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-3 font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {application.applicationNumber}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {application.firstName} {application.lastName}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell">
                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {application.email}
                        </span>
                        {application.phone && (
                          <span className="flex items-center gap-1.5 tabular-nums">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {application.phone}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell">
                      <span className="text-sm text-slate-600 dark:text-slate-400 truncate block max-w-[200px]">
                        {application.desiredProgramme.name}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell">
                      <span className="text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {application.desiredDepartment.name} ({application.desiredDepartment.code})
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={cn(
                          'inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
                          statusCfg.color
                        )}
                      >
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell text-sm tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(application.submittedAt)}
                    </td>
                    <td className="py-3.5 pl-3 pr-6">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setViewingApplication(application)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                          aria-label="View application"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingApplication(application)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                          aria-label="Edit application"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === application.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(application.id)}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              aria-label="Confirm delete"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                              aria-label="Cancel delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(application.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            aria-label="Delete application"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showCreateModal && (
        <ApplicationForm
          mode="create"
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => router.refresh()}
        />
      )}

      {editingApplication && (
        <ApplicationForm
          mode="edit"
          application={editingApplication}
          onClose={() => setEditingApplication(null)}
          onSuccess={() => router.refresh()}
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
  const statusCfg = getStatusConfig(application.status)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-surface rounded-2xl shadow-2xl border border-slate-200/80 dark:border-white/10 max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-glass-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {application.firstName} {application.lastName} ({application.applicationNumber})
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
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {application.firstName} {application.lastName}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {application.applicationNumber} • {application.desiredProgramme.name} •{' '}
                {application.desiredDepartment.name}
              </p>
            </div>
            <span className={cn('px-3 py-1 rounded-full text-xs font-medium', statusCfg.color)}>
              {statusCfg.label}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-200/70 dark:border-white/10 pt-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Email</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{application.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Phone</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {application.phone || 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Date of Birth</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {formatDate(application.dateOfBirth)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Gender</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{application.gender}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Submitted</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                {formatDate(application.submittedAt)}
              </p>
            </div>
            {application.reviewedAt && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Reviewed</p>
                <p className="mt-0.5 text-sm font-medium tabular-nums text-slate-900 dark:text-white">
                  {formatDate(application.reviewedAt)}
                </p>
              </div>
            )}
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Address</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {application.address || 'Not provided'}
              </p>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Previous Education
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                {application.previousEducation || 'Not provided'}
              </p>
            </div>
            {application.reviewNotes && (
              <div className="sm:col-span-2 lg:col-span-3">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Review Notes
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                  {application.reviewNotes}
                </p>
              </div>
            )}
          </div>

          {application.reviewedBy && (
            <div className="border-t border-slate-200/70 dark:border-white/10 pt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Reviewed By
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {application.reviewedBy.firstName} {application.reviewedBy.lastName}
              </p>
            </div>
          )}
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