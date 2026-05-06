import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Filter,
  Edit2,
  Ban,
  CheckCircle,
  GraduationCap,
  Calendar,
  X,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react'

import { adminApi } from '../../api/endpoints'
import { initials, timeAgo } from '../../lib/format'
import type { User, Branch } from '../../types'

export function AdminStudentsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [confirmModal, setConfirmModal] = useState<{ type: 'activate' | 'deactivate'; user: User } | null>(null)

  const users = useQuery({
    queryKey: ['admin-users', search, statusFilter, page],
    queryFn: () =>
      adminApi.users(`?search=${encodeURIComponent(search)}&status=${statusFilter === 'all' ? '' : statusFilter}&page=${page}`),
  })

  const branches = useQuery({ queryKey: ['admin-branches'], queryFn: adminApi.branches })

  const updateUser = useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: { branchId: string; currentYear: number } }) =>
      adminApi.updateUserSection(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      setEditModalOpen(false)
      setSelectedUser(null)
    },
  })

  const toggleStatus = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      adminApi.updateUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      setConfirmModal(null)
    },
  })

  const isLoading = users.isLoading || branches.isLoading

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setEditModalOpen(true)
  }

  const handleStatusToggle = (user: User) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active'
    setConfirmModal({ type: newStatus === 'active' ? 'activate' : 'deactivate', user })
  }

  const confirmStatusChange = () => {
    if (!confirmModal) return
    const newStatus = confirmModal.type === 'activate' ? 'active' : 'inactive'
    toggleStatus.mutate({ userId: confirmModal.user._id, status: newStatus })
  }

  return (
    <div className="admin-students-page">
      {/* Header */}
      <div className="students-header">
        <div className="students-search">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="students-search-input"
          />
        </div>
        <div className="students-filters">
          <Filter size={16} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="students-table-container desktop-table">
        {isLoading ? (
          <TableSkeleton />
        ) : users.data?.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description={search ? `No results for "${search}"` : "Students will appear here once they register"}
          />
        ) : (
          <>
            <table className="students-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Branch</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(users.data || []).map((user, index) => (
                  <motion.tr
                    key={user._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>
                      <div className="student-cell">
                        <div className="student-avatar">
                          {user.profileImage ? (
                            <img src={user.profileImage} alt={user.name} />
                          ) : (
                            <span>{initials(user.name)}</span>
                          )}
                        </div>
                        <div className="student-info">
                          <p className="student-name">{user.name}</p>
                          <p className="student-email">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="branch-badge">
                        <GraduationCap size={14} />
                        {user.branch?.code || 'Unassigned'}
                      </span>
                    </td>
                    <td>
                      <span className="year-badge">
                        <Calendar size={14} />
                        {user.currentYear ? `Year ${user.currentYear}` : '-'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${user.status}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="text-muted">{timeAgo(user.createdAt || '')}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn edit"
                          onClick={() => handleEdit(user)}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className={`action-btn ${user.status === 'active' ? 'deactivate' : 'activate'}`}
                          onClick={() => handleStatusToggle(user)}
                          title={user.status === 'active' ? 'Deactivate' : 'Activate'}
                        >
                          {user.status === 'active' ? <Ban size={16} /> : <CheckCircle size={16} />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="pagination-info">Page {page}</span>
              <button
                className="pagination-btn"
                onClick={() => setPage(p => p + 1)}
                disabled={(users.data || []).length < 20}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="mobile-list">
        {isLoading ? (
          <CardSkeleton />
        ) : users.data?.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description={search ? `No results for "${search}"` : "Students will appear here once they register"}
          />
        ) : (
          (users.data || []).map((user, index) => (
            <motion.div
              key={user._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="student-card"
            >
              <div className="student-card-header">
                <div className="student-avatar">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.name} />
                  ) : (
                    <span>{initials(user.name)}</span>
                  )}
                </div>
                <div className="student-card-info">
                  <p className="student-name">{user.name}</p>
                  <p className="student-email">{user.email}</p>
                </div>
                <span className={`status-badge ${user.status}`}>
                  {user.status}
                </span>
              </div>
              <div className="student-card-meta">
                <span className="branch-badge">
                  <GraduationCap size={14} />
                  {user.branch?.code || 'Unassigned'}
                </span>
                <span className="year-badge">
                  <Calendar size={14} />
                  {user.currentYear ? `Year ${user.currentYear}` : '-'}
                </span>
              </div>
              <div className="student-card-actions">
                <button className="btn-secondary" onClick={() => handleEdit(user)}>
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  className={`btn-${user.status === 'active' ? 'danger' : 'success'}`}
                  onClick={() => handleStatusToggle(user)}
                >
                  {user.status === 'active' ? <Ban size={14} /> : <CheckCircle size={14} />}
                  {user.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editModalOpen && selectedUser && (
          <EditModal
            user={selectedUser}
            branches={branches.data || []}
            onClose={() => setEditModalOpen(false)}
            onSave={(data) => updateUser.mutate({ userId: selectedUser._id, data })}
            isSaving={updateUser.isPending}
          />
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal && (
          <ConfirmModal
            title={confirmModal.type === 'activate' ? 'Activate Student' : 'Deactivate Student'}
            message={`Are you sure you want to ${confirmModal.type} ${confirmModal.user.name}?`}
            confirmText={confirmModal.type === 'activate' ? 'Activate' : 'Deactivate'}
            confirmVariant={confirmModal.type === 'activate' ? 'success' : 'danger'}
            onConfirm={confirmStatusChange}
            onCancel={() => setConfirmModal(null)}
            isLoading={toggleStatus.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// Edit Modal Component
function EditModal({
  user,
  branches,
  onClose,
  onSave,
  isSaving,
}: {
  user: User
  branches: Branch[]
  onClose: () => void
  onSave: (data: { branchId: string; currentYear: number }) => void
  isSaving: boolean
}) {
  const [branchId, setBranchId] = useState(user.branch?._id || '')
  const [currentYear, setCurrentYear] = useState(user.currentYear || 1)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ branchId, currentYear })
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
          <h2>Edit Student</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={user.name} disabled className="form-input disabled" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={user.email} disabled className="form-input disabled" />
          </div>
          <div className="form-group">
            <label>Branch</label>
            <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="form-select">
              <option value="">Select Branch</option>
              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.code} - {branch.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Current Year</label>
            <select
              value={currentYear}
              onChange={(e) => setCurrentYear(Number(e.target.value))}
              className="form-select"
            >
              {[1, 2, 3, 4, 5].map((year) => (
                <option key={year} value={year}>
                  Year {year}
                </option>
              ))}
            </select>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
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
  confirmVariant: 'success' | 'danger'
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
        <div className="confirm-icon">
          <AlertTriangle size={32} />
        </div>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </button>
          <button
            className={`btn-${confirmVariant}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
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
}: {
  icon: typeof Users
  title: string
  description: string
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={40} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

// Skeleton Components
function TableSkeleton() {
  return (
    <table className="students-table">
      <thead>
        <tr>
          <th>Student</th>
          <th>Branch</th>
          <th>Year</th>
          <th>Status</th>
          <th>Joined</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {[1, 2, 3, 4, 5].map((i) => (
          <tr key={i} className="skeleton-row">
            <td>
              <div className="skeleton-cell">
                <div className="skeleton-avatar" />
                <div className="skeleton-lines">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                </div>
              </div>
            </td>
            <td><div className="skeleton-badge" /></td>
            <td><div className="skeleton-badge" /></td>
            <td><div className="skeleton-badge" /></td>
            <td><div className="skeleton-text" /></td>
            <td>
              <div className="skeleton-actions">
                <div className="skeleton-btn" />
                <div className="skeleton-btn" />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function CardSkeleton() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <div key={i} className="student-card skeleton">
          <div className="student-card-header">
            <div className="skeleton-avatar" />
            <div className="skeleton-lines">
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}
