import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FileText, Image as ImageIcon, Presentation, Search, Upload, Download, ThumbsUp, X } from 'lucide-react'

import { materialsApi } from '../../api/endpoints'
import { useAuthStore } from '../../stores/authStore'
import { assetUrl, timeAgo } from '../../lib/format'
import type { Material } from '../../types'

const SUBJECTS = ['All', 'DBMS', 'OS', 'CN', 'DSA', 'OOP', 'Web Dev', 'AI/ML']

function getFileIcon(fileName: string) {
  const ext = fileName.split('.').pop()?.toLowerCase()
  if (['pdf'].includes(ext || '')) {
    return { Icon: FileText, color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' }
  }
  if (['ppt', 'pptx'].includes(ext || '')) {
    return { Icon: Presentation, color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.15)' }
  }
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) {
    return { Icon: ImageIcon, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' }
  }
  return { Icon: FileText, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.15)' }
}

function MaterialCard({ material, index }: { material: Material; index: number }) {
  const { Icon, color, bg } = getFileIcon(material.fileName)
  const fullFileUrl = assetUrl(material.fileUrl)

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="material-card"
    >
      <div className="material-card-left">
        <div className="file-icon" style={{ background: bg }}>
          <Icon size={28} style={{ color }} />
        </div>
      </div>

      <div className="material-card-center">
        <h3 className="material-title">{material.title}</h3>
        <p className="material-subject">{material.subject}</p>
        <div className="material-meta">
          <span>by {material.uploadedBy?.name}</span>
          <span className="dot">•</span>
          <span>{timeAgo(material.createdAt)}</span>
        </div>
      </div>

      <div className="material-card-right">
        <div className="material-stats">
          <span className="stat-item" style={{ color: '#10b981' }}>
            <ThumbsUp size={14} />
            {material.upvotesCount || 0}
          </span>
          <span className="stat-item">
            <Download size={14} />
            {material.downloadCount}
          </span>
        </div>
        <motion.a
          href={fullFileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="download-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Download size={16} />
        </motion.a>
      </div>
    </motion.article>
  )
}

function FilterBar({
  searchQuery,
  setSearchQuery,
  activeSubject,
  setActiveSubject,
}: {
  searchQuery: string
  setSearchQuery: (q: string) => void
  activeSubject: string
  setActiveSubject: (s: string) => void
}) {
  return (
    <div className="filter-bar">
      <div className="search-wrapper">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Search notes, subjects, topics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="subjects-scroll">
        {SUBJECTS.map((subject) => (
          <motion.button
            key={subject}
            onClick={() => setActiveSubject(subject)}
            className={`subject-pill ${activeSubject === subject ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {subject}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function UploadModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    title: '',
    subject: '',
    description: '',
    semester: '',
  })
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const upload = useMutation({
    mutationFn: () => {
      const data = new FormData()
      data.append('title', form.title)
      data.append('subject', form.subject)
      data.append('description', form.description)
      data.append('branchId', user?.branch?._id || '')
      data.append('year', String(user?.currentYear || ''))
      if (form.semester) data.append('semester', form.semester)
      if (file) data.append('file', file)
      return materialsApi.create(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] })
      onClose()
      setForm({ title: '', subject: '', description: '', semester: '' })
      setFile(null)
    },
  })

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) setFile(droppedFile)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg z-50 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[rgba(8,11,22,0.95)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 border-b border-white/5 bg-[rgba(8,11,22,0.98)] px-4 sm:px-5 py-3 flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">Upload Note</h2>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[var(--text2)] transition hover:bg-white/5 hover:text-[var(--text)]"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                upload.mutate()
              }}
              className="px-4 sm:px-5 py-4 space-y-4"
            >
              {/* Title Input */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., DBMS Notes"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[rgba(20,24,40,0.6)] px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--text3)] outline-none transition focus:border-[rgba(99,102,241,0.5)] focus:bg-[rgba(20,24,40,0.9)]"
                />
              </div>

              {/* Subject & Semester Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">Subject *</label>
                  <select
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-[rgba(20,24,40,0.6)] px-3 py-2 text-sm text-[var(--text)] outline-none transition focus:border-[rgba(99,102,241,0.5)] focus:bg-[rgba(20,24,40,0.9)]"
                  >
                    <option value="">Select Subject</option>
                    {SUBJECTS.filter((s) => s !== 'All').map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">Semester</label>
                  <select
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-[rgba(20,24,40,0.6)] px-3 py-2 text-sm text-[var(--text)] outline-none transition focus:border-[rgba(99,102,241,0.5)] focus:bg-[rgba(20,24,40,0.9)]"
                  >
                    <option value="">Select</option>
                    <option value="1">1st</option>
                    <option value="2">2nd</option>
                    <option value="3">3rd</option>
                    <option value="4">4th</option>
                    <option value="5">5th</option>
                    <option value="6">6th</option>
                    <option value="7">7th</option>
                    <option value="8">8th</option>
                  </select>
                </div>
              </div>

              {/* Branch & Year Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">Branch</label>
                  <input
                    type="text"
                    disabled
                    value={user?.branch?.name || ''}
                    className="w-full rounded-lg border border-white/10 bg-[rgba(20,24,40,0.3)] px-3 py-2 text-sm text-[var(--text3)] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">Year</label>
                  <input
                    type="text"
                    disabled
                    value={`${user?.currentYear || ''}${user?.currentYear ? (user.currentYear === 1 ? 'st' : user.currentYear === 2 ? 'nd' : user.currentYear === 3 ? 'rd' : 'th') : ''} Year`}
                    className="w-full rounded-lg border border-white/10 bg-[rgba(20,24,40,0.3)] px-3 py-2 text-sm text-[var(--text3)] cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">Description (optional)</label>
                <textarea
                  placeholder="Brief description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-[rgba(20,24,40,0.6)] px-3 py-2 text-sm text-[var(--text)] placeholder-[var(--text3)] outline-none transition focus:border-[rgba(99,102,241,0.5)] focus:bg-[rgba(20,24,40,0.9)] resize-none"
                  rows={2}
                />
              </div>

              {/* File Upload Dropzone */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5 uppercase tracking-wider">File *</label>
                <div
                  className={`relative rounded-lg border-2 border-dashed transition cursor-pointer p-3 sm:p-4 text-center ${
                    isDragging
                      ? 'border-[var(--brand)] bg-[rgba(99,102,241,0.15)]'
                      : file
                        ? 'border-[rgba(99,102,241,0.3)] bg-[rgba(99,102,241,0.08)]'
                        : 'border-white/10 bg-[rgba(20,24,40,0.3)] hover:bg-[rgba(20,24,40,0.5)] hover:border-white/20'
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => !file && fileInputRef.current?.click()}
                >
                  {file ? (
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-lg"
                        style={{ background: getFileIcon(file.name).bg }}
                      >
                        {(() => {
                          const { Icon, color } = getFileIcon(file.name)
                          return <Icon size={20} style={{ color }} />
                        })()}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-medium text-[var(--text)] break-words">{file.name}</p>
                        <p className="text-xs text-[var(--text3)]">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button
                        type="button"
                        className="text-xs font-medium text-[var(--brand)] transition hover:text-[#5b5fde]"
                        onClick={(e) => {
                          e.stopPropagation()
                          setFile(null)
                        }}
                      >
                        Change file
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5">
                      <Upload size={24} className="text-[var(--text3)]" />
                      <div>
                        <p className="text-xs font-medium text-[var(--text)]">
                          <span className="text-[var(--brand)]">Click</span> or drag & drop
                        </p>
                        <p className="text-xs text-[var(--text3)]">PDF, PPT, DOC, Images</p>
                      </div>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.webp"
                  />
                </div>
              </div>

              {/* Error Message */}
              {upload.isError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg bg-red-500/15 border border-red-500/30 px-3 py-2"
                >
                  <p className="text-xs text-red-400">Upload failed. Please try again.</p>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row gap-2 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-white/5"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-[#5b5fde]"
                  disabled={upload.isPending || !file}
                  whileHover={{ enabled: { scale: 1.02 } }}
                  whileTap={{ enabled: { scale: 0.98 } }}
                >
                  {upload.isPending ? (
                    <>
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={14} />
                      <span>Upload</span>
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function StudyMaterialsPage() {
  const user = useAuthStore((state) => state.user)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSubject, setActiveSubject] = useState('All')
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)

  const materials = useQuery({
    queryKey: ['materials', activeSubject, searchQuery],
    queryFn: () =>
      materialsApi.list({
        subject: activeSubject === 'All' ? '' : activeSubject,
      }),
  })

  const filteredMaterials =
    materials.data?.filter((m: Material) =>
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []

  return (
    <div className="study-materials-page">
      <div className="page-header">
        <div className="header-content">
          <div>
            <h1 className="page-title">Study Materials</h1>
            <p className="page-subtitle">Find and share notes for your section</p>
          </div>
          <div className="section-badge">
            {user?.branch?.code} · {user?.currentYear}
            {user?.currentYear === 1 ? 'st' : user?.currentYear === 2 ? 'nd' : user?.currentYear === 3 ? 'rd' : 'th'} Year
          </div>
        </div>
      </div>

      <FilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeSubject={activeSubject}
        setActiveSubject={setActiveSubject}
      />

      <div className="materials-feed">
        {materials.isLoading ? (
          <div className="loading-state">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="skeleton-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
              />
            ))}
          </div>
        ) : filteredMaterials.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="empty-state"
          >
            <div className="empty-icon">
              <FileText size={48} style={{ color: '#4d5580' }} />
            </div>
            <h3>No notes found</h3>
            <p>Be the first to upload notes for this subject!</p>
            <motion.button
              className="btn-primary-empty"
              onClick={() => setIsUploadModalOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Upload size={18} />
              Upload Note
            </motion.button>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredMaterials.map((material: Material, index: number) => (
              <MaterialCard key={material._id} material={material} index={index} />
            ))}
          </AnimatePresence>
        )}
      </div>

      <motion.button
        className="fab-upload"
        onClick={() => setIsUploadModalOpen(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        <Upload size={24} />
      </motion.button>

      <UploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} />
    </div>
  )
}
