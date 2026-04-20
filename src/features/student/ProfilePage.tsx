import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Camera,
  Edit2,
  Check,
  X,
  FileText,
  Target,
  MessageCircle,
  Award,
  Clock,
} from 'lucide-react'

import { studentApi, materialsApi, questionsApi } from '../../api/endpoints'
import { assetUrl, timeAgo } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'
import type { User, Material, Question } from '../../types'

type TabType = 'activity' | 'notes' | 'answers'

const TABS: { value: TabType; label: string; icon: typeof Clock }[] = [
  { value: 'activity', label: 'Activity', icon: Clock },
  { value: 'notes', label: 'Notes', icon: FileText },
  { value: 'answers', label: 'Answers', icon: MessageCircle },
]

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function StatCard({
  icon: Icon,
  value,
  label,
  color,
}: {
  icon: typeof FileText
  value: number
  label: string
  color: string
}) {
  return (
    <motion.div
      className="profile-stat-card"
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <div className="stat-icon" style={{ background: `${color}20`, color }}>
        <Icon size={20} />
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </motion.div>
  )
}

function ProfileHeader({
  user,
  isEditing,
  onEditToggle,
  onPhotoUpload,
}: {
  user: User
  isEditing: boolean
  onEditToggle: () => void
  onPhotoUpload: (file: File) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="profile-header">
      <div className="profile-avatar-section">
        <div className="profile-avatar-wrapper">
          {user?.profileImage ? (
            <img
              className="profile-avatar-large"
              src={assetUrl(user.profileImage)}
              alt={user.name}
            />
          ) : (
            <div
              className="profile-avatar-large"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem',
                fontWeight: 700,
                color: 'white',
              }}
            >
              {getInitials(user?.name || 'User')}
            </div>
          )}
          <motion.button
            className="avatar-upload-btn"
            onClick={() => fileInputRef.current?.click()}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Camera size={16} />
          </motion.button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => e.target.files?.[0] && onPhotoUpload(e.target.files[0])}
          />
        </div>
      </div>

      <div className="profile-info-section">
        <div className="profile-name-row">
          <h1 className="profile-name">{user?.name}</h1>
          <motion.button
            className="edit-profile-btn"
            onClick={onEditToggle}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isEditing ? <X size={16} /> : <Edit2 size={16} />}
            {isEditing ? 'Cancel' : 'Edit'}
          </motion.button>
        </div>

        <p className="profile-email">{user?.email}</p>

        <div className="profile-section-badge">
          {user?.branch?.code} · {user?.currentYear}
          {user?.currentYear === 1 ? 'st' : user?.currentYear === 2 ? 'nd' : user?.currentYear === 3 ? 'rd' : 'th'} Year
        </div>

        <p className="profile-bio">{user?.bio || 'No bio yet. Add one to tell others about yourself!'}</p>
      </div>

      <div className="profile-stats-section">
        <StatCard icon={FileText} value={user?.notesSharedCount || 0} label="Notes Shared" color="#6366f1" />
        <StatCard icon={Target} value={user?.doubtsSolvedCount || 0} label="Doubts Solved" color="#10b981" />
        <StatCard icon={MessageCircle} value={user?.upvotesReceivedCount || 0} label="Upvotes" color="#f59e0b" />
        <StatCard icon={Award} value={user?.reputationPoints || 0} label="Reputation" color="#ec4899" />
      </div>
    </div>
  )
}

function EditProfileForm({
  user,
  onSave,
  onCancel,
}: {
  user: User
  onSave: (data: { name: string; bio: string }) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="edit-profile-form"
    >
      <h3>Edit Profile</h3>

      <div className="form-group">
        <label>Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="profile-input"
        />
      </div>

      <div className="form-group">
        <label>Bio</label>
        <textarea
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Tell us about yourself..."
          className="profile-textarea"
          rows={3}
        />
      </div>

      <div className="edit-actions">
        <button className="btn-cancel-edit" onClick={onCancel}>
          Cancel
        </button>
        <motion.button
          className="btn-save-edit"
          onClick={() => onSave(form)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Check size={16} />
          Save Changes
        </motion.button>
      </div>
    </motion.div>
  )
}

function ActivityItem({
  type,
  title,
  time,
  icon: Icon,
  color,
}: {
  type: string
  title: string
  time: string
  icon: typeof FileText
  color: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="activity-item"
    >
      <div className="activity-icon" style={{ background: `${color}20`, color }}>
        <Icon size={18} />
      </div>
      <div className="activity-content">
        <p className="activity-text">
          <strong>{type}</strong> {title}
        </p>
        <p className="activity-time">{time}</p>
      </div>
    </motion.div>
  )
}

function ActivityTab() {
  const user = useAuthStore((state) => state.user)
  const materials = useQuery({
    queryKey: ['my-materials'],
    queryFn: () => materialsApi.list({}),
    select: (data) => data.filter((m: Material) => m.uploadedBy?.email === user?.email).slice(0, 5),
  })
  const questions = useQuery({
    queryKey: ['my-questions'],
    queryFn: () => questionsApi.list({}),
    select: (data) => data.filter((q: Question) => q.askedBy?.email === user?.email).slice(0, 5),
  })

  const activities = [
    ...(materials.data || []).map((m: Material) => ({
      type: 'Uploaded note',
      title: m.title,
      time: timeAgo(m.createdAt),
      icon: FileText,
      color: '#6366f1',
    })),
    ...(questions.data || []).map((q: Question) => ({
      type: 'Asked doubt',
      title: q.title,
      time: timeAgo(q.createdAt),
      icon: Target,
      color: '#f59e0b',
    })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())

  if (activities.length === 0) {
    return (
      <div className="tab-empty">
        <Clock size={48} style={{ color: '#4d5580' }} />
        <h3>No activity yet</h3>
        <p>Start contributing to see your activity here!</p>
      </div>
    )
  }

  return (
    <div className="activity-list">
      {activities.map((activity, index) => (
        <ActivityItem key={index} {...activity} />
      ))}
    </div>
  )
}

function NotesTab() {
  const user = useAuthStore((state) => state.user)
  const materials = useQuery({
    queryKey: ['my-materials'],
    queryFn: () => materialsApi.list({}),
    select: (data) => data.filter((m: Material) => m.uploadedBy?.email === user?.email),
  })

  if (materials.data?.length === 0) {
    return (
      <div className="tab-empty">
        <FileText size={48} style={{ color: '#4d5580' }} />
        <h3>No notes yet</h3>
        <p>Upload your first study material!</p>
      </div>
    )
  }

  return (
    <div className="notes-grid">
      {materials.data?.map((material: Material, index: number) => (
        <motion.div
          key={material._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="profile-note-card"
        >
          <div className="note-icon">
            <FileText size={24} style={{ color: '#6366f1' }} />
          </div>
          <h4 className="note-title">{material.title}</h4>
          <p className="note-subject">{material.subject}</p>
          <p className="note-date">{timeAgo(material.createdAt)}</p>
        </motion.div>
      ))}
    </div>
  )
}

function AnswersTab() {
  return (
    <div className="tab-empty">
      <MessageCircle size={48} style={{ color: '#4d5580' }} />
      <h3>Coming Soon</h3>
      <p>Your answers will appear here.</p>
    </div>
  )
}

function ProfileTabs({ activeTab, onTabChange }: { activeTab: TabType; onTabChange: (tab: TabType) => void }) {
  return (
    <div className="profile-tabs">
      {TABS.map((tab) => {
        const Icon = tab.icon
        return (
          <motion.button
            key={tab.value}
            onClick={() => onTabChange(tab.value)}
            className={`profile-tab ${activeTab === tab.value ? 'active' : ''}`}
            whileHover={{ y: -2 }}
            whileTap={{ y: 0 }}
          >
            <Icon size={18} />
            {tab.label}
          </motion.button>
        )
      })}
    </div>
  )
}

export function ProfilePage() {
  const queryClient = useQueryClient()
  const storeUser = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>('activity')

  const profile = useQuery({ queryKey: ['profile'], queryFn: studentApi.profile })
  const user = profile.data || storeUser

  const update = useMutation({
    mutationFn: (data: { name: string; bio: string }) =>
      studentApi.updateProfile({
        name: data.name,
        bio: data.bio,
        profileImage: user?.profileImage || '',
      }),
    onSuccess: (freshUser) => {
      setUser(freshUser)
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      setIsEditing(false)
    },
  })

  const upload = useMutation({
    mutationFn: (file: File) => studentApi.uploadPhoto(file),
    onSuccess: (freshUser) => {
      setUser(freshUser)
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  if (!user) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner" />
      </div>
    )
  }

  return (
    <div className="profile-page">
      <ProfileHeader
        user={user}
        isEditing={isEditing}
        onEditToggle={() => setIsEditing(!isEditing)}
        onPhotoUpload={(file) => upload.mutate(file)}
      />

      <AnimatePresence>
        {isEditing && (
          <EditProfileForm
            user={user}
            onSave={(data) => update.mutate(data)}
            onCancel={() => setIsEditing(false)}
          />
        )}
      </AnimatePresence>

      <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="profile-tab-content"
        >
          {activeTab === 'activity' && <ActivityTab />}
          {activeTab === 'notes' && <NotesTab />}
          {activeTab === 'answers' && <AnswersTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
