'use client'

import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import {
  Search,
  Edit,
  Trash2,
  Book,
  User,
  Calendar,
  Eye,
  X,
  Plus,
  Filter,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react'
import { LoanForm } from './LoanForm'

export interface Loan {
  id: string
  loanNumber: string
  bookId: string
  borrowerId: string
  issuedById: string
  returnedById: string | null
  loanDate: string
  dueDate: string
  returnDate: string | null
  status: string
  fineAmount: number
  notes: string | null
  createdAt: string
  updatedAt: string
  copyId: string
  book: { id: string; title: string; isbn: string }
  borrower: { id: string; firstName: string; lastName: string; email: string; studentId: string | null }
  issuedBy: { id: string; firstName: string; lastName: string }
  returnedBy: { id: string; firstName: string; lastName: string } | null
  copy: { id: string; copyNumber: string; condition: string; book: { id: string; title: string; isbn: string; availableCopies: number } }
}

export interface LoansTableProps {
  loans: Loan[]
  onEdit?: (loan: Loan) => void
  onDelete?: (loan: Loan) => void
}

export function LoansTable({ loans, onEdit, onDelete }: LoansTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null)
  const [viewingLoan, setViewingLoan] = useState<Loan | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null)

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: Clock },
    { value: 'RETURNED', label: 'Returned', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
    { value: 'OVERDUE', label: 'Overdue', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', icon: AlertCircle },
    { value: 'LOST', label: 'Lost', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400', icon: AlertCircle },
  ]

  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.value === status) || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300', icon: Clock }
  }

  const isOverdue = (dueDate: string, status: string) => {
    if (status !== 'ACTIVE') return false
    return new Date(dueDate) < new Date()
  }

  const filteredLoans = loans.filter(loan => {
    const matchesSearch =
      loan.loanNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loan.book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loan.book.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `${loan.borrower.firstName} ${loan.borrower.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (loan.borrower.studentId && loan.borrower.studentId.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === 'ALL' || loan.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleDelete = async (loan: Loan) => {
    if (!onDelete) return
    try {
      const res = await fetch(`/api/library/loans/${loan.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete loan')
      }
      toast.success('Loan deleted successfully')
      onDelete(loan)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete loan')
    }
  }

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Library Loans</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search loans..."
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
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Loan
          </button>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredLoans.length === 0 ? (
          <div className="py-12 text-center">
            <Book className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' ? 'No loans found' : 'No loans yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Loan #</th>
                  <th className="hidden md:table-cell">Book</th>
                  <th>Borrower</th>
                  <th className="hidden lg:table-cell">Issued By</th>
                  <th>Loan Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th className="hidden lg:table-cell">Fine</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLoans.map((loan) => {
                  const statusConfig = getStatusConfig(loan.status)
                  const overdue = isOverdue(loan.dueDate, loan.status)
                  const effectiveStatus = overdue ? 'OVERDUE' : loan.status
                  const effectiveConfig = getStatusConfig(effectiveStatus)
                  const Icon = effectiveConfig.icon

                  return (
                    <tr key={loan.id} className={overdue ? 'bg-red-50/50 dark:bg-red-900/10' : ''}>
                      <td>
                        <span className="font-mono text-sm font-medium text-gray-900 dark:text-white">{loan.loanNumber}</span>
                      </td>
                      <td className="hidden md:table-cell">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">{loan.book.title}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{loan.book.isbn}</p>
                        </div>
                      </td>
                      <td>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {loan.borrower.firstName} {loan.borrower.lastName}
                          </p>
                          {loan.borrower.studentId && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">{loan.borrower.studentId}</p>
                          )}
                        </div>
                      </td>
                      <td className="hidden lg:table-cell">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {loan.issuedBy.firstName} {loan.issuedBy.lastName}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm text-gray-600 dark:text-gray-400">{formatDate(loan.loanDate)}</span>
                      </td>
                      <td>
                        <span className={cn('text-sm font-medium', overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400')}>
                          {formatDate(loan.dueDate)}
                          {overdue && <span className="ml-1 text-xs"> (Overdue)</span>}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {loan.returnDate ? formatDate(loan.returnDate) : '—'}
                        </span>
                      </td>
                      <td>
                        <span
                          className={cn('px-2 py-0.5 rounded-full text-xs font-medium', effectiveConfig.color)}
                        >
                          <Icon className="w-3 h-3 inline-block mr-1" />
                          {statusOptions.find(s => s.value === effectiveStatus)?.label || effectiveStatus}
                        </span>
                      </td>
                      <td className="hidden lg:table-cell">
                        {loan.fineAmount > 0 ? (
                          <span className="text-sm font-medium text-red-600 dark:text-red-400">
                            ${loan.fineAmount.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">—</span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setViewingLoan(loan)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            aria-label="View loan"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {(loan.status === 'ACTIVE' || loan.status === 'OVERDUE') && (
                            <button
                              onClick={() => setEditingLoan(loan)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                              aria-label="Return book"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                          {loan.status === 'RETURNED' && (
                            <button
                              onClick={() => setEditingLoan(loan)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                              aria-label="Reopen loan"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                          {onDelete && (
                            <>
                              {deletingLoan?.id === loan.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      handleDelete(loan)
                                      setDeletingLoan(null)
                                    }}
                                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    aria-label="Confirm delete"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeletingLoan(null)}
                                    className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    aria-label="Cancel delete"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeletingLoan(loan)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Delete loan"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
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
      </div>

      {showCreateModal && (
        <LoanForm
          mode="create"
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {editingLoan && (
        <LoanForm
          mode="edit"
          loan={editingLoan}
          onClose={() => setEditingLoan(null)}
        />
      )}

      {viewingLoan && (
        <LoanProfileModal
          loan={viewingLoan}
          onClose={() => setViewingLoan(null)}
        />
      )}
    </div>
  )
}

function LoanProfileModal({
  loan,
  onClose,
}: {
  loan: Loan
  onClose: () => void
}) {
  const statusOptions = [
    { value: 'ACTIVE', label: 'Active', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    { value: 'RETURNED', label: 'Returned', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    { value: 'OVERDUE', label: 'Overdue', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
    { value: 'LOST', label: 'Lost', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
  ]
  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.value === status) || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' }
  }
  const overdue = loan.status === 'ACTIVE' && new Date(loan.dueDate) < new Date()
  const effectiveStatus = overdue ? 'OVERDUE' : loan.status

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Loan Details</h3>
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
              <p className="text-xl font-bold text-gray-900 dark:text-white">{loan.loanNumber}</p>
              <p className="text-gray-500 dark:text-gray-400">{loan.book.title}</p>
            </div>
            <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getStatusConfig(effectiveStatus).color)}>
              {statusOptions.find(s => s.value === effectiveStatus)?.label || effectiveStatus}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Book</p>
              <p className="font-medium text-gray-900 dark:text-white">{loan.book.title}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">ISBN</p>
              <p className="font-medium text-gray-900 dark:text-white font-mono">{loan.book.isbn}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Borrower</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {loan.borrower.firstName} {loan.borrower.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Student ID</p>
              <p className="font-medium text-gray-900 dark:text-white">{loan.borrower.studentId || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Borrower Email</p>
              <p className="font-medium text-gray-900 dark:text-white">{loan.borrower.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Issued By</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {loan.issuedBy.firstName} {loan.issuedBy.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Loan Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{formatDate(loan.loanDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Due Date</p>
              <p className={cn('font-medium', overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white')}>
                {formatDate(loan.dueDate)}
                {overdue && ' (OVERDUE)'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Return Date</p>
              <p className="font-medium text-gray-900 dark:text-white">{loan.returnDate ? formatDate(loan.returnDate) : 'Not returned'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Returned By</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {loan.returnedBy ? `${loan.returnedBy.firstName} ${loan.returnedBy.lastName}` : '—'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Fine Amount</p>
              <p className={cn('font-medium', loan.fineAmount > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white')}>
                ${loan.fineAmount.toFixed(2)}
              </p>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Notes</p>
              <p className="font-medium text-gray-900 dark:text-white">{loan.notes || 'No notes'}</p>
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