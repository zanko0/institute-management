'use client'

import { useState, useEffect } from 'react'
import { ProgrammesTable, type Programme } from '@/components/programmes/ProgrammesTable'
import { ProgrammeForm } from '@/components/programmes/ProgrammeForm'
import { toast } from 'sonner'

export default function ProgrammesPage() {
  const [programmes, setProgrammes] = useState<Programme[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingProgramme, setEditingProgramme] = useState<Programme | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    fetchProgrammes()
  }, [])

  const fetchProgrammes = async () => {
    try {
      const res = await fetch('/api/programmes')
      if (res.ok) {
        const data = await res.json()
        setProgrammes(data.programmes || [])
      }
    } catch (error) {
      console.error('Failed to fetch programmes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleProgrammeCreated = () => {
    setShowCreateForm(false)
    fetchProgrammes()
    toast.success('Programme created successfully')
  }

  const handleProgrammeUpdated = () => {
    setEditingProgramme(null)
    fetchProgrammes()
    toast.success('Programme updated successfully')
  }

  const handleProgrammeDeleted = async (programme: Programme) => {
    try {
      const res = await fetch(`/api/programmes/${programme.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete programme')
      }

      fetchProgrammes()
      toast.success('Programme deleted successfully')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete programme')
    }
  }

  const handleEditProgramme = (programme: Programme) => {
    setEditingProgramme(programme)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Programmes</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage academic programmes and curricula
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
        >
          New Programme
        </button>
      </div>

      {isLoading ? (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading programmes...</p>
        </div>
      ) : (
        <ProgrammesTable
          programmes={programmes}
          onEdit={handleEditProgramme}
          onDelete={handleProgrammeDeleted}
        />
      )}

      {showCreateForm && (
        <ProgrammeForm
          mode="create"
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleProgrammeCreated}
        />
      )}

      {editingProgramme && (
        <ProgrammeForm
          mode="edit"
          programme={editingProgramme}
          onClose={() => setEditingProgramme(null)}
          onSuccess={handleProgrammeUpdated}
        />
      )}
    </div>
  )
}