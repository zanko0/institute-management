'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Edit, Trash2, Loader2, ChevronLeft, ChevronRight, Filter, Eye } from 'lucide-react'
import { InvoiceForm } from './InvoiceForm'
import { cn } from '@/lib/utils'

interface Invoice {
  id: string
  invoiceNumber: string
  studentId: string
  feeCategoryId: string
  academicYearId: string
  semesterId: string | null
  student: {
    id: string
    studentId: string
    user: { firstName: string; lastName: string; email: string }
  }
  feeCategory: { id: string; name: string; code: string }
  academicYear: { id: string; name: string }
  semester: { id: string; name: string } | null
  amountDue: number
  discount: number
  additionalCharges: number
  outstandingAmount: number
  dueDate: string
  description: string | null
  status: 'PENDING' | 'PARTIAL' | 'COMPLETED' | 'CANCELLED' | 'OVERDUE'
  createdAt: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface Student {
  id: string
  studentId: string
  user: { firstName: string; lastName: string }
}

interface FeeCategory {
  id: string
  name: string
  code: string
}

interface AcademicYear {
  id: string
  name: string
}

interface Semester {
  id: string
  name: string
  academicYearId: string
}

export function InvoiceTable() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [feeCategories, setFeeCategories] = useState<FeeCategory[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [semesters, setSemesters] = useState<Semester[]>([])

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
        ...(categoryFilter && { feeCategoryId: categoryFilter }),
        ...(yearFilter && { academicYearId: yearFilter }),
      })
      const res = await fetch(`/api/finance/invoices?${params}`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setInvoices(data.invoices)
      setPagination(data.pagination)
    } catch (e) {
      console.error('Failed to fetch invoices:', e)
    } finally {
      setIsLoading(false)
    }
  }, [pagination.page, pagination.limit, search, statusFilter, categoryFilter, yearFilter])

  const fetchDropdownData = useCallback(async () => {
    try {
      const [studentsRes, categoriesRes, yearsRes] = await Promise.all([
        fetch('/api/students/list'),
        fetch('/api/finance/fee-categories/list'),
        fetch('/api/academic-years/list'),
      ])
      if (studentsRes.ok) {
        const data = await studentsRes.json()
        setStudents(data.students || [])
      }
      if (categoriesRes.ok) {
        const data = await categoriesRes.json()
        setFeeCategories(data.categories || [])
      }
      if (yearsRes.ok) {
        const data = await yearsRes.json()
        setAcademicYears(data.academicYears || [])
      }
    } catch (e) {
      console.error('Failed to fetch dropdown data:', e)
    }
  }, [])

  const fetchSemesters = useCallback(async (yearId: string) => {
    try {
      const res = await fetch(`/api/academic-years/${yearId}/semesters`)
      if (res.ok) {
        const data = await res.json()
        setSemesters(data.semesters || [])
      }
    } catch (e) {
      console.error('Failed to fetch semesters:', e)
    }
  }, [])

  useEffect(() => {
    fetchInvoices()
    fetchDropdownData()
  }, [fetchInvoices, fetchDropdownData])

  useEffect(() => {
    if (yearFilter) {
      fetchSemesters(yearFilter)
    } else {
      setSemesters([])
    }
  }, [yearFilter, fetchSemesters])

  const handleCreate = () => {
    setEditingInvoice(null)
    setIsFormOpen(true)
  }

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice)
    setIsFormOpen(true)
  }

  const handleView = (invoice: Invoice) => {
    // Navigate to invoice detail page
    window.location.href = `/finance/invoices/${invoice.id}`
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setEditingInvoice(null)
  }

  const handleSuccess = () => {
    fetchInvoices()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/finance/invoices/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to delete')
      }
      fetchInvoices()
    } catch (e) {
      console.error('Failed to delete:', e)
      alert(e instanceof Error ? e.message : 'Failed to delete invoice')
    } finally {
      setDeletingId(null)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'PARTIAL': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
      case 'COMPLETED': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      case 'OVERDUE': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
      case 'CANCELLED': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search invoices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-auto"
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIAL">Partial</option>
            <option value="COMPLETED">Completed</option>
            <option value="OVERDUE">Overdue</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input w-auto"
          >
            <option value="">All Categories</option>
            {feeCategories.map(fc => (
              <option key={fc.id} value={fc.id}>{fc.name}</option>
            ))}
          </select>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="input w-auto"
          >
            <option value="">All Years</option>
            {academicYears.map(ay => (
              <option key={ay.id} value={ay.id}>{ay.name}</option>
            ))}
          </select>
        </div>
        <button onClick={handleCreate} className="btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Invoice
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400">
            No invoices found
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Invoice #</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Academic Year</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount Due</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Outstanding</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Due Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-3 font-mono text-sm text-gray-900 dark:text-white">{invoice.invoiceNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {invoice.student.user.firstName} {invoice.student.user.lastName}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{invoice.student.studentId}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-700 dark:text-gray-300">{invoice.feeCategory.name}</span>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{invoice.feeCategory.code}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {invoice.academicYear.name}
                        {invoice.semester && <div className="text-xs text-gray-500 dark:text-gray-400">{invoice.semester.name}</div>}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                        {formatCurrency(invoice.amountDue)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                        {formatCurrency(invoice.outstandingAmount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex px-2 py-1 text-xs font-medium rounded-full', getStatusColor(invoice.status))}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleView(invoice)}
                            disabled={isLoading}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors disabled:opacity-50"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(invoice)}
                            disabled={isLoading}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors disabled:opacity-50"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(invoice.id)}
                            disabled={isLoading || deletingId === invoice.id}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            {deletingId === invoice.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                    disabled={pagination.page === 1 || isLoading}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                    disabled={pagination.page === pagination.totalPages || isLoading}
                    className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <InvoiceForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSuccess={handleSuccess}
        initialData={editingInvoice}
        students={students}
        feeCategories={feeCategories}
        academicYears={academicYears}
        semesters={semesters}
        isLoading={isLoading}
      />
    </div>
  )
}