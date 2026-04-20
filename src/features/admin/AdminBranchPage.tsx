import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap,
  Plus,
  Edit2,
  Power,
  X,
  AlertTriangle,
  Search,
  Building2,
} from 'lucide-react'

import { adminApi } from '../../api/endpoints'
import type { Branch } from '../../types'

type BranchForm = {
  name: string
  code: string
  totalYears: number
}

export function AdminBranchPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [toggleConfirm, setToggleConfirm] = useState<Branch | null>(null)

  const branches = useQuery({
    queryKey: ['admin-branches'],
    queryFn: () => adminApi.branches(),
  })

  // Filter branches client-side based on search
  const filteredBranches = branches.data?.filter((branch) =>
    search
      ? branch.name.toLowerCase().includes(search.toLowerCase()) ||
        branch.code.toLowerCase().includes(search.toLowerCase())
      : true
  )

  const create = useMutation({
    mutationFn: (form: BranchForm) => adminApi.createBranch(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] })
      setCreateModalOpen(false)
    },
  })

  const update = useMutation({
    mutationFn: ({ id, form }: { id: string; form: Partial<BranchForm> }) =>
      adminApi.updateBranch(id, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] })
      setEditingBranch(null)
    },
  })

  const toggleStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateBranchStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] })
      setToggleConfirm(null)
    },
  })

  const isLoading = branches.isLoading

  return (
    <div className="admin-branch-page">
      {/* Header */}
      <div className="branch-header">
        <div className="branch-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search branches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="branch-search-input"
          />
        </div>
        <button className="btn-primary create-btn" onClick={() => setCreateModalOpen(true)}>
          <Plus size={18} />
          Add Branch
        </button>
      </div>

      {/* Branch Grid */}
      <div className="branch-grid">
        {isLoading ? (
          <BranchSkeleton />
        ) : filteredBranches?.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No branches found"
            description={search ? `No results for "${search}"` : "Create your first academic branch"}
            action={!search ? { label: 'Add Branch', onClick: () => setCreateModalOpen(true) } : undefined}
          />
        ) : (
          (filteredBranches || []).map((branch, index) => (
            <BranchCard
              key={branch._id}
              branch={branch}
              index={index}
              onEdit={() => setEditingBranch(branch)}
              onToggle={() => setToggleConfirm(branch)}
            />
          ))
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {createModalOpen && (
          <BranchModal
            onClose={() => setCreateModalOpen(false)}
            onSubmit={(form) => create.mutate(form)}
            isSubmitting={create.isPending}
            title="Add New Branch"
          />
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingBranch && (
          <BranchModal
            branch={editingBranch}
            onClose={() => setEditingBranch(null)}
            onSubmit={(form) => update.mutate({ id: editingBranch._id, form })}
            isSubmitting={update.isPending}
            title="Edit Branch"
          />
        )}
      </AnimatePresence>

      {/* Toggle Confirmation */}
      <AnimatePresence>
        {toggleConfirm && (
          <ConfirmModal
            title={toggleConfirm.isActive ? 'Deactivate Branch?' : 'Activate Branch?'}
            message={`Are you sure you want to ${toggleConfirm.isActive ? 'deactivate' : 'activate'} "${toggleConfirm.name}"?`}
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

// Branch Card Component
function BranchCard({
  branch,
  index,
  onEdit,
  onToggle,
}: {
  branch: Branch
  index: number
  onEdit: () => void
  onToggle: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`branch-card ${branch.isActive ? 'active' : 'inactive'}`}
    >
      <div className="branch-card-header">
        <div className="branch-icon">
          <GraduationCap size={24} />
        </div>
        <div className="branch-actions">
          <button className="action-btn edit" onClick={onEdit} title="Edit">
            <Edit2 size={16} />
          </button>
          <button
            className={`action-btn ${branch.isActive ? 'deactivate' : 'activate'}`}
            onClick={onToggle}
            title={branch.isActive ? 'Deactivate' : 'Activate'}
          >
            <Power size={16} />
          </button>
        </div>
      </div>

      <div className="branch-info">
        <h3 className="branch-name">{branch.name}</h3>
        <span className="branch-code">{branch.code}</span>
      </div>

      <div className="branch-meta">
        <span className="meta-item">{branch.totalYears} Years</span>
        <span className={`status-pill ${branch.isActive ? 'active' : 'inactive'}`}>
          {branch.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
    </motion.div>
  )
}

// Branch Modal Component
function BranchModal({
  branch,
  onClose,
  onSubmit,
  isSubmitting,
  title,
}: {
  branch?: Branch | null
  onClose: () => void
  onSubmit: (form: BranchForm) => void
  isSubmitting: boolean
  title: string
}) {
  const [form, setForm] = useState<BranchForm>({
    name: branch?.name || '',
    code: branch?.code || '',
    totalYears: branch?.totalYears || 4,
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
            <GraduationCap size={20} />
          </div>
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Branch Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Computer Science and Engineering"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Branch Code</label>
            <input
              type="text"
              required
              placeholder="e.g., CSE"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Total Years</label>
            <div className="year-selector">
              {[2, 3, 4, 5].map((year) => (
                <button
                  key={year}
                  type="button"
                  className={`year-option ${form.totalYears === year ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, totalYears: year })}
                >
                  {year} Years
                </button>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (branch ? 'Updating...' : 'Creating...') : (branch ? 'Update' : 'Create')}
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
  icon: typeof Building2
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
function BranchSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="branch-card skeleton">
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
