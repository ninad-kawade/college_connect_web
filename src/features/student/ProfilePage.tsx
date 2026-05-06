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
  Briefcase,
  Code2,
  Trophy,
  Github,
  ExternalLink,
} from 'lucide-react'

import { studentApi, materialsApi, questionsApi } from '../../api/endpoints'
import { assetUrl, timeAgo } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'
import type { User, Material, Question } from '../../types'

type TabType = 'overview' | 'projects' | 'skills' | 'activity' | 'achievements'

const TABS: { value: TabType; label: string; icon: typeof Clock }[] = [
  { value: 'overview', label: 'Overview', icon: Target },
  { value: 'projects', label: 'Projects', icon: Briefcase },
  { value: 'skills', label: 'Skills', icon: Code2 },
  { value: 'activity', label: 'Activity', icon: Clock },
  { value: 'achievements', label: 'Achievements', icon: Trophy },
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

// Overview Section
function OverviewSection({ user }: { user: User }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="overview-section"
    >
      <div className="overview-grid">
        <div className="overview-card">
          <h3 className="overview-title">Academic Info</h3>
          <div className="overview-content">
            <div className="overview-item">
              <span className="overview-label">Branch</span>
              <span className="overview-value">{user?.branch?.code || 'N/A'}</span>
            </div>
            <div className="overview-item">
              <span className="overview-label">Year</span>
              <span className="overview-value">{user?.currentYear || 'N/A'}</span>
            </div>
            <div className="overview-item">
              <span className="overview-label">Email</span>
              <span className="overview-value" style={{ fontSize: '0.9rem' }}>
                {user?.email}
              </span>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <h3 className="overview-title">Contributions</h3>
          <div className="overview-content">
            <div className="overview-item">
              <span className="overview-label">Notes Shared</span>
              <span className="overview-value">{user?.notesSharedCount || 0}</span>
            </div>
            <div className="overview-item">
              <span className="overview-label">Doubts Solved</span>
              <span className="overview-value">{user?.doubtsSolvedCount || 0}</span>
            </div>
            <div className="overview-item">
              <span className="overview-label">Upvotes</span>
              <span className="overview-value">{user?.upvotesReceivedCount || 0}</span>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <h3 className="overview-title">Reputation</h3>
          <div className="overview-content">
            <div className="reputation-big" style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div className="reputation-icon-big" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                <Trophy size={40} style={{ color: '#f59e0b' }} />
              </div>
              <p style={{ margin: 0, fontSize: '2.5rem', fontWeight: 800, color: '#f59e0b' }}>
                {user?.reputationPoints || 0}
              </p>
              <p style={{ margin: '0.5rem 0 0', color: 'var(--muted)', fontSize: '0.85rem' }}>
                Reputation Points
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// Projects Section
function ProjectsSection() {
  const projects = [
    {
      title: 'College Connect Platform',
      description: 'A collaborative platform for students to share notes and resolve doubts.',
      tech: ['React', 'Node.js', 'MongoDB'],
      github: 'https://github.com',
      demo: 'https://example.com',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="projects-section"
    >
      {projects.length === 0 ? (
        <div className="tab-empty">
          <Briefcase size={48} style={{ color: '#4d5580' }} />
          <h3>No projects yet</h3>
          <p>Share your projects to showcase your skills!</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="project-card"
            >
              <div className="project-header">
                <Briefcase size={24} style={{ color: '#6366f1' }} />
              </div>
              <h3 className="project-title">{project.title}</h3>
              <p className="project-description">{project.description}</p>
              <div className="project-tech">
                {project.tech.map((t) => (
                  <span key={t} className="tech-tag">
                    {t}
                  </span>
                ))}
              </div>
              <div className="project-actions">
                {project.github && (
                  <motion.a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-project"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Github size={16} />
                    Code
                  </motion.a>
                )}
                {project.demo && (
                  <motion.a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-project btn-project-demo"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ExternalLink size={16} />
                    Demo
                  </motion.a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

// Skills Section
function SkillsSection() {
  const skills = [
    { name: 'React', level: 'Advanced' },
    { name: 'Node.js', level: 'Advanced' },
    { name: 'TypeScript', level: 'Intermediate' },
    { name: 'MongoDB', level: 'Intermediate' },
    { name: 'Tailwind CSS', level: 'Advanced' },
    { name: 'Git', level: 'Advanced' },
  ]

  const getLevelPercentage = (level: string) => {
    return level === 'Advanced' ? 90 : level === 'Intermediate' ? 70 : 50
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="skills-section"
    >
      {skills.length === 0 ? (
        <div className="tab-empty">
          <Code2 size={48} style={{ color: '#4d5580' }} />
          <h3>No skills added yet</h3>
          <p>Add your skills to showcase your expertise!</p>
        </div>
      ) : (
        <div className="skills-grid">
          {skills.map((skill, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="skill-item"
            >
              <div className="skill-header">
                <span className="skill-name">{skill.name}</span>
                <span className="skill-level">{skill.level}</span>
              </div>
              <div className="skill-bar">
                <motion.div
                  className="skill-progress"
                  initial={{ width: 0 }}
                  animate={{ width: `${getLevelPercentage(skill.level)}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

// Activity Feed
function ActivityFeed({ user }: { user: User }) {
  const materials = useQuery({
    queryKey: ['my-materials'],
    queryFn: () => materialsApi.list({}),
    select: (data) => data.filter((m: Material) => m.uploadedBy?.email === user?.email).slice(0, 10),
  })
  const questions = useQuery({
    queryKey: ['my-questions'],
    queryFn: () => questionsApi.list({}),
    select: (data) => data.filter((q: Question) => q.askedBy?.email === user?.email).slice(0, 10),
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="activity-section"
    >
      {activities.length === 0 ? (
        <div className="tab-empty">
          <Clock size={48} style={{ color: '#4d5580' }} />
          <h3>No activity yet</h3>
          <p>Start contributing to see your activity here!</p>
        </div>
      ) : (
        <div className="activity-list">
          {activities.map((activity, index) => (
            <ActivityItem key={index} {...activity} />
          ))}
        </div>
      )}
    </motion.div>
  )
}

// Achievements Section
function AchievementsSection() {
  const achievements = [
    {
      title: 'Problem Solver',
      description: 'Solved 50 questions on the platform',
      icon: Target,
      date: 'Feb 2024',
    },
    {
      title: 'Knowledge Sharer',
      description: 'Uploaded 20 study materials',
      icon: FileText,
      date: 'Jan 2024',
    },
    {
      title: 'Community Hero',
      description: 'Received 100 upvotes',
      icon: Award,
      date: 'Dec 2023',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="achievements-section"
    >
      {achievements.length === 0 ? (
        <div className="tab-empty">
          <Trophy size={48} style={{ color: '#4d5580' }} />
          <h3>No achievements yet</h3>
          <p>Keep contributing to earn achievements!</p>
        </div>
      ) : (
        <div className="achievements-grid">
          {achievements.map((achievement, idx) => {
            const Icon = achievement.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="achievement-card"
              >
                <div className="achievement-icon">
                  <Icon size={32} style={{ color: '#f59e0b' }} />
                </div>
                <h4 className="achievement-title">{achievement.title}</h4>
                <p className="achievement-description">{achievement.description}</p>
                <p className="achievement-date">{achievement.date}</p>
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

function ProfileTabs({ activeTab, onTabChange }: { activeTab: TabType; onTabChange: (tab: TabType) => void }) {
  return (
    <div className="profile-tabs-container">
      <div className="profile-tabs">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <motion.button
              key={tab.value}
              onClick={() => onTabChange(tab.value)}
              className={`profile-tab ${activeTab === tab.value ? 'active' : ''}`}
              whileHover={{ y: -3 }}
              whileTap={{ y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
              {activeTab === tab.value && (
                <motion.div
                  className="tab-indicator"
                  layoutId="tab-indicator"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export function ProfilePage() {
  const queryClient = useQueryClient()
  const storeUser = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>('overview')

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
          transition={{ duration: 0.3 }}
          className="profile-tab-content"
        >
          {activeTab === 'overview' && <OverviewSection user={user} />}
          {activeTab === 'projects' && <ProjectsSection />}
          {activeTab === 'skills' && <SkillsSection />}
          {activeTab === 'activity' && <ActivityFeed user={user} />}
          {activeTab === 'achievements' && <AchievementsSection />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
