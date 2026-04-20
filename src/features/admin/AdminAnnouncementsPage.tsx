import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell,
  Plus,
  Pin,
  Trash2,
  Edit2,
  X,
  Globe,
  Users,
  ChevronDown,
  AlertTriangle,
  Search,
  Megaphone,
} from 'lucide-react'

import { adminApi, announcementsApi } from '../../api/endpoints'
import { timeAgo } from '../../lib/format'
import type { Announcement, Branch } from '../../types'

type AnnouncementForm = {
  title: string
  content: string
  visibility: 'public' | 'section'
  branchId: string
  year: string
  isPinned: boolean
}

export function AdminAnnouncementsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<Announcement | null>(null)

  const announcements = useQuery({
    queryKey: ['announcements', search],
    queryFn: () => announcementsApi.list(search ? `?search=${encodeURIComponent(search)}` : ''),
  })

  const branches = useQuery({ queryKey: ['admin-branches'], queryFn: adminApi.branches })

  const create = useMutation({
    mutationFn: (form: AnnouncementForm) =>
      announcementsApi.create({ ...form, year: form.year ? Number(form.year) : null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
      setCreateModalOpen(false)
    },
  })

  const update = useMutation({
    mutationFn: ({ id, form }: { id: string; form: Partial<AnnouncementForm> }) =>
      announcementsApi.update(id, { ...form, year: form.year ? Number(form.year) : null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
      setEditingAnnouncement(null)
    },
  })

  const remove = useMutation({
    mutationFn: announcementsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
      setDeleteConfirm(null)
    },
  })

  const togglePin = useMutation({
    mutationFn: ({ id, isPinned }: { id: string; isPinned: boolean }) =>
      announcementsApi.update(id, { isPinned: !isPinned }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  })

  const isLoading = announcements.isLoading || branches.isLoading

  return (
    <div className="admin-announcements-page">
      {/* Header */}
      <div className="announcements-header">
        <div className="announcements-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="announcements-search-input"
          />
        </div>
        <button
          className="btn-primary create-btn"
          onClick={() => setCreateModalOpen(true)}
        >
          <Plus size={18} />
          New Announcement
        </button>
      </div>

      {/* Announcements Feed */}
      <div className="announcements-feed">
        {isLoading ? (
          <FeedSkeleton />
        ) : announcements.data?.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="No announcements yet"
            description={search ? `No results for "${search}"` : "Create your first announcement to reach students"}
            action={!search ? { label: 'Create Announcement', onClick: () => setCreateModalOpen(true) } : undefined}
          />
        ) : (
          <div className="announcements-list">
            {(announcements.data || [])
              .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
              .map((announcement, index) => (
                <AnnouncementCard
                  key={announcement._id}
                  announcement={announcement}
                  index={index}
                  onEdit={() => setEditingAnnouncement(announcement)}
                  onDelete={() => setDeleteConfirm(announcement)}
                  onTogglePin={() => togglePin.mutate({ id: announcement._id, isPinned: announcement.isPinned })}
                  isPinning={togglePin.isPending}
                />
              ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {createModalOpen && (
          <AnnouncementModal
            branches={branches.data || []}
            onClose={() => setCreateModalOpen(false)}
            onSubmit={(form) => create.mutate(form)}
            isSubmitting={create.isPending}
            title="Create Announcement"
          />
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingAnnouncement && (
          <AnnouncementModal
            announcement={editingAnnouncement}
            branches={branches.data || []}
            onClose={() => setEditingAnnouncement(null)}
            onSubmit={(form) => update.mutate({ id: editingAnnouncement._id, form })}
            isSubmitting={update.isPending}
            title="Edit Announcement"
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteConfirm && (
          <ConfirmModal
            title="Delete Announcement"
            message={`Are you sure you want to delete "${deleteConfirm.title}"? This action cannot be undone.`}
            confirmText="Delete"
            confirmVariant="danger"
            onConfirm={() => remove.mutate(deleteConfirm._id)}
            onCancel={() => setDeleteConfirm(null)}
            isLoading={remove.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// Announcement Card Component
function AnnouncementCard({
  announcement,
  index,
  onEdit,
  onDelete,
  onTogglePin,
  isPinning,
}: {
  announcement: Announcement
  index: number
  onEdit: () => void
  onDelete: () => void
  onTogglePin: () => void
  isPinning: boolean
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`announcement-card ${announcement.isPinned ? 'pinned' : ''}`}
    >
      {announcement.isPinned && (
        <div className="pinned-indicator">
          <Pin size={14} />
          <span>Pinned</span>
        </div>
      )}

      <div className="announcement-card-header">
        <h3 className="announcement-title">{announcement.title}</h3>
        <div className="announcement-actions">
          <button
            className={`action-btn pin ${announcement.isPinned ? 'active' : ''}`}
            onClick={onTogglePin}
            disabled={isPinning}
            title={announcement.isPinned ? 'Unpin' : 'Pin'}
          >
            <Pin size={16} />
          </button>
          <button className="action-btn edit" onClick={onEdit} title="Edit">
            <Edit2 size={16} />
          </button>
          <button className="action-btn delete" onClick={onDelete} title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <p className="announcement-content">{announcement.content}</p>

      <div className="announcement-meta">
        <span className={`visibility-badge ${announcement.visibility}`}>
          {announcement.visibility === 'public' ? <Globe size={12} /> : <Users size={12} />}
          {announcement.visibility}
        </span>
        {announcement.branch && (
          <span className="branch-badge">{announcement.branch.code}</span>
        )}
        {announcement.year && (
          <span className="year-badge">Year {announcement.year}</span>
        )}
        <span className="time-badge">{timeAgo(announcement.createdAt)}</span>
      </div>
    </motion.article>
  )
}

// Announcement Modal Component (Create/Edit)
function AnnouncementModal({
  announcement,
  branches,
  onClose,
  onSubmit,
  isSubmitting,
  title,
}: {
  announcement?: Announcement | null
  branches: Branch[]
  onClose: () => void
  onSubmit: (form: AnnouncementForm) => void
  isSubmitting: boolean
  title: string
}) {
  const [form, setForm] = useState<AnnouncementForm>({
    title: announcement?.title || '',
    content: announcement?.content || '',
    visibility: announcement?.visibility || 'public',
    branchId: announcement?.branch?._id || '',
    year: announcement?.year ? String(announcement.year) : '',
    isPinned: announcement?.isPinned || false,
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
        className="modal-content announcement-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-header-icon">
            <Bell size={20} />
          </div>
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              required
              placeholder="Enter announcement title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <textarea
              required
              rows={5}
              placeholder="Enter announcement content"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="form-textarea"
            />
          </div>

          <div className="form-group">
            <label>Visibility</label>
            <div className="visibility-options">
              <button
                type="button"
                className={`visibility-option ${form.visibility === 'public' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, visibility: 'public' })}
              >
                <Globe size={18} />
                <span>Public</span>
                <small>All students</small>
              </button>
              <button
                type="button"
                className={`visibility-option ${form.visibility === 'section' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, visibility: 'section' })}
              >
                <Users size={18} />
                <span>Section</span>
                <small>Specific branch/year</small>
              </button>
            </div>
          </div>

          {form.visibility === 'section' && (
            <div className="form-row">
              <div className="form-group">
                <label>Branch</label>
                <div className="select-wrapper">
                  <select
                    value={form.branchId}
                    onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                    className="form-select"
                    required={form.visibility === 'section'}
                  >
                    <option value="">Select Branch</option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.code} - {branch.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="select-chevron" />
                </div>
              </div>
              <div className="form-group">
                <label>Year</label>
                <div className="select-wrapper">
                  <select
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="form-select"
                  >
                    <option value="">All Years</option>
                    {[1, 2, 3, 4, 5].map((year) => (
                      <option key={year} value={year}>
                        Year {year}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="select-chevron" />
                </div>
              </div>
            </div>
          )}

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
            />
            <Pin size={16} />
            <span>Pin this announcement to the top</span>
          </label>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (announcement ? 'Updating...' : 'Publishing...') : (announcement ? 'Update' : 'Publish')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// Confirmation Modal Component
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
        <div className="confirm-icon danger">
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

// Empty State Component
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof Megaphone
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

// Skeleton Components
function FeedSkeleton() {
  return (
    <div className="announcements-list">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="announcement-card skeleton">
          <div className="skeleton-header">
            <div className="skeleton-line short" />
            <div className="skeleton-actions">
              <div className="skeleton-btn" />
              <div className="skeleton-btn" />
            </div>
          </div>
          <div className="skeleton-lines">
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line shorter" />
          </div>
        </div>
      ))}
    </div>
  )
}
