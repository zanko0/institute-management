'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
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
      if (!res.ok) {
        throw new Error('Failed to load programmes')
      }
      const data = await res.json()
      setProgrammes(Array.isArray(data) ? data : (data.programmes ?? []))
    } catch (error) {
      console.error('Failed to fetch programmes:', error)
      toast.error('Failed to load programmes')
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Programmes</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage academic programmes and curricula
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 text-sm font-medium whitespace-nowrap text-white bg-sky-600 border border-sky-700 dark:border-sky-500/50 rounded-xl hover:bg-sky-700 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Programme
        </button>
      </div>

      {isLoading ? (
        <div className="glass-card rounded-2xl p-6 space-y-4 animate-pulse">
          <div className="h-6 w-40 rounded-lg bg-slate-200/70 dark:bg-white/10" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-200/50 dark:bg-white/5" />
            ))}
          </div>
        </div>
      ) : (
        <ProgrammesTable
          programmes={programmes}
          onEdit={(programme) => setEditingProgramme(programme)}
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