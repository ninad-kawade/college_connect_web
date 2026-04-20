import { useState } from 'react'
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
            className="modal-overlay"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="upload-modal"
          >
            <div className="modal-header">
              <h2>Upload Note</h2>
              <button onClick={onClose} className="close-btn">
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                upload.mutate()
              }}
              className="upload-form"
            >
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., DBMS Normalization Notes"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Subject</label>
                  <select
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="form-input"
                  >
                    <option value="">Select Subject</option>
                    {SUBJECTS.filter((s) => s !== 'All').map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Semester</label>
                  <select
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    className="form-input"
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

              <div className="form-row">
                <div className="form-group">
                  <label>Branch</label>
                  <input
                    type="text"
                    disabled
                    value={user?.branch?.name || ''}
                    className="form-input disabled"
                  />
                </div>

                <div className="form-group">
                  <label>Year</label>
                  <input
                    type="text"
                    disabled
                    value={`${user?.currentYear || ''}${user?.currentYear ? (user.currentYear === 1 ? 'st' : user.currentYear === 2 ? 'nd' : user.currentYear === 3 ? 'rd' : 'th') : ''} Year`}
                    className="form-input disabled"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description (optional)</label>
                <textarea
                  placeholder="Add a brief description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-textarea"
                  rows={3}
                />
              </div>

              <div
                className={`file-dropzone ${isDragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                {file ? (
                  <div className="file-preview">
                    {getFileIcon(file.name).Icon && (
                      <div
                        className="preview-icon"
                        style={{ background: getFileIcon(file.name).bg }}
                      >
                        {(() => {
                          const { Icon, color } = getFileIcon(file.name)
                          return <Icon size={32} style={{ color }} />
                        })()}
                      </div>
                    )}
                    <p className="file-name">{file.name}</p>
                    <p className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <button
                      type="button"
                      className="change-file-btn"
                      onClick={() => setFile(null)}
                    >
                      Change file
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={40} style={{ color: '#4d5580' }} />
                    <p className="dropzone-text">
                      <span>Drag & drop</span> your file here, or{' '}
                      <label className="browse-link">
                        browse
                        <input
                          type="file"
                          hidden
                          onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </p>
                    <p className="dropzone-hint">Supports PDF, PPT, DOC, Images</p>
                  </>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" onClick={onClose} className="btn-cancel">
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  className="btn-upload"
                  disabled={upload.isPending || !file}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {upload.isPending ? (
                    <span className="loading-spinner" />
                  ) : (
                    <>
                      <Upload size={18} />
                      Upload Note
                    </>
                  )}
                </motion.button>
              </div>

              {upload.isError && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="error-message"
                >
                  Upload failed. Please try again.
                </motion.p>
              )}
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
