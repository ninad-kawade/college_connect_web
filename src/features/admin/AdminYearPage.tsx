import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calendar,
  Plus,
  Edit2,
  Power,
  X,
  AlertTriangle,
  Trophy,
  Search,
} from 'lucide-react'

import { adminApi } from '../../api/endpoints'
import type { AcademicYear } from '../../types'

type YearForm = {
  yearNumber: number
  label: string
}

export function AdminYearPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null)
  const [toggleConfirm, setToggleConfirm] = useState<AcademicYear | null>(null)

  const years = useQuery({
    queryKey: ['admin-years'],
    queryFn: () => adminApi.academicYears(),
  })

  // Filter years client-side based on search
  const filteredYears = years.data?.filter((year) =>
    search
      ? year.label.toLowerCase().includes(search.toLowerCase()) ||
        String(year.yearNumber).includes(search)
      : true
  )

  const create = useMutation({
    mutationFn: (form: YearForm) => adminApi.createAcademicYear(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-years'] })
      setCreateModalOpen(false)
    },
  })

  const update = useMutation({
    mutationFn: ({ id, form }: { id: string; form: Partial<YearForm> }) =>
      adminApi.updateAcademicYear(id, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-years'] })
      setEditingYear(null)
    },
  })

  const toggleStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateAcademicYearStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-years'] })
      setToggleConfirm(null)
    },
  })

  const isLoading = years.isLoading

  return (
    <div className="admin-year-page">
      {/* Header */}
      <div className="year-header">
        <div className="year-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search years..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="year-search-input"
          />
        </div>
        <button className="btn-primary create-btn" onClick={() => setCreateModalOpen(true)}>
          <Plus size={18} />
          Add Academic Year
        </button>
      </div>

      {/* Year Grid */}
      <div className="year-grid">
        {isLoading ? (
          <YearSkeleton />
        ) : filteredYears?.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No academic years found"
            description={search ? `No results for "${search}"` : "Create your first academic year"}
            action={!search ? { label: 'Add Year', onClick: () => setCreateModalOpen(true) } : undefined}
          />
        ) : (
          (filteredYears || [])
            .sort((a, b) => a.yearNumber - b.yearNumber)
            .map((year, index) => (
              <YearCard
                key={year._id}
                year={year}
                index={index}
                onEdit={() => setEditingYear(year)}
                onToggle={() => setToggleConfirm(year)}
              />
            ))
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {createModalOpen && (
          <YearModal
            onClose={() => setCreateModalOpen(false)}
            onSubmit={(form) => create.mutate(form)}
            isSubmitting={create.isPending}
            title="Add Academic Year"
          />
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingYear && (
          <YearModal
            year={editingYear}
            onClose={() => setEditingYear(null)}
            onSubmit={(form) => update.mutate({ id: editingYear._id, form })}
            isSubmitting={update.isPending}
            title="Edit Academic Year"
          />
        )}
      </AnimatePresence>

      {/* Toggle Confirmation */}
      <AnimatePresence>
        {toggleConfirm && (
          <ConfirmModal
            title={toggleConfirm.isActive ? 'Deactivate Year?' : 'Activate Year?'}
            message={`Are you sure you want to ${toggleConfirm.isActive ? 'deactivate' : 'activate'} "${toggleConfirm.label}"?`}
            confirmText={toggleConfirm.isActive ? 'Deactivate' : 'Activate'}
            confirmVariant={toggleConfirm.isActive ? 'danger' : 'success'}
            onConfirm={() =>
              toggleStatus.mutate({ id: toggleConfirm._id, isActive: !toggleConfirm.isActive })
            }
            onCancel={() => setToggleConfirm(null)}
            isLoading={toggleStatus.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// Year Card Component
function YearCard({
  year,
  index,
  onEdit,
  onToggle,
}: {
  year: AcademicYear
  index: number
  onEdit: () => void
  onToggle: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`year-card ${year.isActive ? 'active' : 'inactive'}`}
    >
      <div className="year-card-header">
        <div className="year-icon">
          <Trophy size={24} />
        </div>
        <div className="year-actions">
          <button className="action-btn edit" onClick={onEdit} title="Edit">
            <Edit2 size={16} />
          </button>
          <button
            className={`action-btn ${year.isActive ? 'deactivate' : 'activate'}`}
            onClick={onToggle}
            title={year.isActive ? 'Deactivate' : 'Activate'}
          >
            <Power size={16} />
          </button>
        </div>
      </div>

      <div className="year-info">
        <h3 className="year-label">{year.label}</h3>
        <span className="year-number">Year {year.yearNumber}</span>
      </div>

      <div className="year-meta">
        <span className={`status-pill ${year.isActive ? 'active' : 'inactive'}`}>
          {year.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
    </motion.div>
  )
}

// Year Modal Component
function YearModal({
  year,
  onClose,
  onSubmit,
  isSubmitting,
  title,
}: {
  year?: AcademicYear | null
  onClose: () => void
  onSubmit: (form: YearForm) => void
  isSubmitting: boolean
  title: string
}) {
  const [form, setForm] = useState<YearForm>({
    yearNumber: year?.yearNumber || 1,
    label: year?.label || '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-header-icon">
            <Calendar size={20} />
          </div>
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Year Number</label>
            <div className="year-number-selector">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`year-number-option ${form.yearNumber === num ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, yearNumber: num })}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Label</label>
            <input
              type="text"
              required
              placeholder="e.g., First Year, Second Year"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (year ? 'Updating...' : 'Creating...') : (year ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// Confirmation Modal
function ConfirmModal({
  title,
  message,
  confirmText,
  confirmVariant,
  onConfirm,
  onCancel,
  isLoading,
}: {
  title: string
  message: string
  confirmText: string
  confirmVariant: 'danger' | 'success'
  onConfirm: () => void
  onCancel: () => void
  isLoading: boolean
}) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="modal-content confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`confirm-icon ${confirmVariant}`}>
          <AlertTriangle size={32} />
        </div>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </button>
          <button className={`btn-${confirmVariant}`} onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Processing...' : confirmText}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// Empty State
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof Calendar
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={40} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && (
        <button className="empty-action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}

// Skeleton
function YearSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="year-card skeleton">
          <div className="skeleton-header">
            <div className="skeleton-icon" />
            <div className="skeleton-actions">
              <div className="skeleton-btn" />
              <div className="skeleton-btn" />
            </div>
          </div>
          <div className="skeleton-lines">
            <div className="skeleton-line short" />
            <div className="skeleton-line shorter" />
          </div>
        </div>
      ))}
    </>
  )
}
