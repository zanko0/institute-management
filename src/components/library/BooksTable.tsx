'use client'

import { useState } from 'react'
import { cn, formatDate } from '@/lib/utils'
import {
  Search,
  Edit,
  Trash2,
  Book,
  Tag,
  User,
  Calendar,
  Eye,
  X,
  Plus,
  Filter,
  Copy,
  CheckCircle,
} from 'lucide-react'
import { BookForm } from './BookForm'

export interface Book {
  id: string
  title: string
  isbn: string
  author: string | null
  category: string | null
  publisher: string | null
  publicationYear: number | null
  edition: string | null
  totalCopies: number
  availableCopies: number
  location: string | null
  shelfLocation: string | null
  description: string | null
  status: string
  createdAt: string
  updatedAt: string
  _count: { loans: number }
  authorId: string | null
  categoryId: string | null
}

export interface BooksTableProps {
  books: Book[]
  onEdit?: (book: Book) => void
  onDelete?: (book: Book) => void
}

export function BooksTable({
  books,
  onEdit,
  onDelete,
}: BooksTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [viewingBook, setViewingBook] = useState<Book | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [deletingBook, setDeletingBook] = useState<Book | null>(null)

  const categories = Array.from(new Set(books.map(b => b.category).filter(Boolean))) as string[]

  const statusOptions = [
    { value: 'AVAILABLE', label: 'Available', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    { value: 'BORROWED', label: 'Borrowed', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
    { value: 'RESERVED', label: 'Reserved', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    { value: 'LOST', label: 'Lost', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
    { value: 'DAMAGED', label: 'Damaged', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
    { value: 'ARCHIVED', label: 'Archived', color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' },
  ]

  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.value === status) || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' }
  }

  const filteredBooks = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.author && book.author.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (book.category && book.category.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = statusFilter === 'ALL' || book.status === statusFilter
    const matchesCategory = categoryFilter === 'ALL' || book.category === categoryFilter

    return matchesSearch && matchesStatus && matchesCategory
  })

  return (
    <div className="card">
      <div className="card-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Library Books</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search books..."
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
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input w-full sm:w-48"
          >
            <option value="ALL">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Book
          </button>
        </div>
      </div>

      <div className="card-body p-0">
        {filteredBooks.length === 0 ? (
          <div className="py-12 text-center">
            <Book className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery || statusFilter !== 'ALL' || categoryFilter !== 'ALL' ? 'No books found' : 'No books yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th className="hidden md:table-cell">ISBN</th>
                  <th className="hidden lg:table-cell">Author</th>
                  <th className="hidden md:table-cell">Category</th>
                  <th className="hidden lg:table-cell">Publisher</th>
                  <th className="hidden lg:table-cell">Year</th>
                  <th>Copies</th>
                  <th>Status</th>
                  <th className="w-48">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.id}>
                    <td>
                      <p className="font-medium text-gray-900 dark:text-white truncate max-w-xs">{book.title}</p>
                      {book.edition && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{book.edition} Edition</p>
                      )}
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="font-mono text-sm text-gray-600 dark:text-gray-400">{book.isbn}</span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {book.author || 'Unknown'}
                      </span>
                    </td>
                    <td className="hidden md:table-cell">
                      {book.category ? (
                        <span className="px-2 py-0.5 rounded text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700">
                          {book.category}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{book.publisher || '—'}</span>
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{book.publicationYear || '—'}</span>
                    </td>
                    <td>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {book.availableCopies} / {book.totalCopies}
                      </span>
                    </td>
                    <td>
                      <span
                        className={cn('px-2 py-0.5 rounded-full text-xs font-medium', getStatusConfig(book.status).color)}
                      >
                        {statusOptions.find(s => s.value === book.status)?.label || book.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingBook(book)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          aria-label="View book"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {onEdit && (
                          <button
                            onClick={() => onEdit(book)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            aria-label="Edit book"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {onDelete && (
                          <>
                            {deletingBook?.id === book.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    onDelete(book)
                                    setDeletingBook(null)
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  aria-label="Confirm delete"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeletingBook(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                  aria-label="Cancel delete"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingBook(book)}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                aria-label="Delete book"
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

      {showCreateModal && (
        <BookForm
          mode="create"
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {editingBook && (
        <BookForm
          mode="edit"
          book={editingBook}
          onClose={() => setEditingBook(null)}
        />
      )}

      {viewingBook && (
        <BookProfileModal
          book={viewingBook}
          onClose={() => setViewingBook(null)}
        />
      )}
    </div>
  )
}

function BookProfileModal({
  book,
  onClose,
}: {
  book: Book
  onClose: () => void
}) {
  const statusOptions = [
    { value: 'AVAILABLE', label: 'Available', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
    { value: 'BORROWED', label: 'Borrowed', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
    { value: 'RESERVED', label: 'Reserved', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
    { value: 'LOST', label: 'Lost', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
    { value: 'DAMAGED', label: 'Damaged', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' },
    { value: 'ARCHIVED', label: 'Archived', color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' },
  ]
  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.value === status) || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{book.title}</h3>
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
              <p className="text-xl font-bold text-gray-900 dark:text-white">{book.title}</p>
              <p className="text-gray-500 dark:text-gray-400">ISBN: {book.isbn}</p>
            </div>
            <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getStatusConfig(book.status).color)}>
              {statusOptions.find(s => s.value === book.status)?.label || book.status}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Author</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {book.author || 'Unknown'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Category</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.category || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Publisher</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.publisher || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Publication Year</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.publicationYear?.toString() || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Edition</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.edition || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Shelf Location</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.shelfLocation || book.location || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Copies</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.totalCopies}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Available Copies</p>
              <p className="font-medium text-gray-900 dark:text-white text-green-600">{book.availableCopies}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Loans</p>
              <p className="font-medium text-gray-900 dark:text-white">{book._count.loans}</p>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Description</p>
              <p className="font-medium text-gray-900 dark:text-white">{book.description || 'No description provided'}</p>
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