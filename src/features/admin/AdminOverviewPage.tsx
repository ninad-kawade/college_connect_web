import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Users,
  GraduationCap,
  Calendar,
  TrendingUp,
  Plus,
  Bell,
  BookOpen,
  MessageCircle,
  ArrowRight,
  Activity,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { adminApi } from '../../api/endpoints'
import { timeAgo, initials } from '../../lib/format'
import type { User, Announcement } from '../../types'
import type { Variants } from 'framer-motion'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
}

export function AdminOverviewPage() {
  const navigate = useNavigate()
  const overview = useQuery({ queryKey: ['admin-overview'], queryFn: adminApi.overview })

  const totals = overview.data?.totals
  const latestSignups = overview.data?.latestSignups || []
  const recentAnnouncements = overview.data?.recentAnnouncements || []

  const isLoading = overview.isLoading

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="admin-overview"
    >
      {/* Quick Actions */}
      <motion.section variants={itemVariants} className="quick-actions">
        <h2 className="section-title">Quick Actions</h2>
        <div className="quick-actions-grid">
          <QuickActionCard
            icon={Bell}
            label="Add Announcement"
            description="Post a new platform announcement"
            color="#6366f1"
            onClick={() => navigate('/admin/announcements')}
          />
          <QuickActionCard
            icon={GraduationCap}
            label="Add Branch"
            description="Create a new academic branch"
            color="#10b981"
            onClick={() => navigate('/admin/branches')}
          />
          <QuickActionCard
            icon={Calendar}
            label="Add Year"
            description="Add a new academic year"
            color="#f59e0b"
            onClick={() => navigate('/admin/years')}
          />
        </div>
      </motion.section>

      {/* Stats Cards */}
      <motion.section variants={itemVariants} className="stats-grid">
        <StatCard
          icon={Users}
          label="Total Students"
          value={totals?.students ?? 0}
          trend="+12 this week"
          color="#6366f1"
          loading={isLoading}
        />
        <StatCard
          icon={GraduationCap}
          label="Active Branches"
          value={totals?.branches ?? 0}
          trend="All active"
          color="#10b981"
          loading={isLoading}
        />
        <StatCard
          icon={Calendar}
          label="Academic Years"
          value={totals?.academicYears ?? 0}
          trend="Configured"
          color="#f59e0b"
          loading={isLoading}
        />
        <StatCard
          icon={Activity}
          label="Platform Activity"
          value={
            (overview.data?.activity.materials ?? 0) +
            (overview.data?.activity.questions ?? 0) +
            (overview.data?.activity.messages ?? 0)
          }
          trend="Last 24 hours"
          color="#ec4899"
          loading={isLoading}
        />
      </motion.section>

      {/* Activity Feed */}
      <div className="activity-grid">
        {/* Latest Signups */}
        <motion.section variants={itemVariants} className="activity-section">
          <div className="section-header">
            <div className="section-header-left">
              <Users size={18} className="text-[var(--brand)]" />
              <h2 className="section-title">Latest Signups</h2>
            </div>
            <button
              className="view-all-btn"
              onClick={() => navigate('/admin/students')}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>

          <div className="activity-list">
            {isLoading ? (
              <SignupSkeleton />
            ) : latestSignups.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No signups yet"
                description="Students will appear here once they register"
              />
            ) : (
              latestSignups.slice(0, 5).map((user, index) => (
                <SignupItem key={user._id} user={user} index={index} />
              ))
            )}
          </div>
        </motion.section>

        {/* Recent Activity */}
        <motion.section variants={itemVariants} className="activity-section">
          <div className="section-header">
            <div className="section-header-left">
              <TrendingUp size={18} className="text-[var(--green)]" />
              <h2 className="section-title">Recent Activity</h2>
            </div>
          </div>

          <div className="activity-list">
            {isLoading ? (
              <ActivitySkeleton />
            ) : (
              <>
                <ActivityItem
                  icon={BookOpen}
                  iconColor="#6366f1"
                  title="New study material uploaded"
                  description="Data Structures notes added"
                  time="2 hours ago"
                />
                <ActivityItem
                  icon={MessageCircle}
                  iconColor="#10b981"
                  title="Question answered"
                  description="Rahul solved a doubt in CSE 2nd Year"
                  time="4 hours ago"
                />
                <ActivityItem
                  icon={Users}
                  iconColor="#f59e0b"
                  title="New student registered"
                  description="Priya Sharma joined CSE 3rd Year"
                  time="6 hours ago"
                />
                <ActivityItem
                  icon={Bell}
                  iconColor="#ec4899"
                  title="Announcement posted"
                  description="Exam schedule published"
                  time="8 hours ago"
                />
              </>
            )}
          </div>
        </motion.section>
      </div>

      {/* Recent Announcements */}
      <motion.section variants={itemVariants} className="announcements-section">
        <div className="section-header">
          <div className="section-header-left">
            <Bell size={18} className="text-[var(--brand)]" />
            <h2 className="section-title">Recent Announcements</h2>
          </div>
          <button
            className="view-all-btn"
            onClick={() => navigate('/admin/announcements')}
          >
            View all <ArrowRight size={14} />
          </button>
        </div>

        <div className="announcements-grid">
          {isLoading ? (
            <AnnouncementSkeleton />
          ) : recentAnnouncements.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No announcements yet"
              description="Create your first announcement to reach students"
              action={{ label: 'Create Announcement', onClick: () => navigate('/admin/announcements') }}
            />
          ) : (
            recentAnnouncements.slice(0, 3).map((announcement, index) => (
              <AnnouncementCard
                key={announcement._id}
                announcement={announcement}
                index={index}
              />
            ))
          )}
        </div>
      </motion.section>
    </motion.div>
  )
}

// Quick Action Card
function QuickActionCard({
  icon: Icon,
  label,
  description,
  color,
  onClick,
}: {
  icon: typeof Users
  label: string
  description: string
  color: string
  onClick: () => void
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="quick-action-card"
      style={{ '--card-color': color } as React.CSSProperties}
    >
      <div className="quick-action-icon" style={{ backgroundColor: `${color}20`, color }}>
        <Icon size={20} />
      </div>
      <div className="quick-action-content">
        <h3 className="quick-action-label">{label}</h3>
        <p className="quick-action-desc">{description}</p>
      </div>
      <div className="quick-action-arrow">
        <Plus size={16} />
      </div>
    </motion.button>
  )
}

// Stat Card
function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
  loading,
}: {
  icon: typeof Users
  label: string
  value: number
  trend: string
  color: string
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="stat-card skeleton">
        <div className="stat-skeleton-shimmer" />
      </div>
    )
  }

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}
      transition={{ duration: 0.2 }}
      className="stat-card"
    >
      <div className="stat-icon" style={{ backgroundColor: `${color}15`, color }}>
        <Icon size={20} />
      </div>
      <div className="stat-content">
        <p className="stat-label">{label}</p>
        <p className="stat-value" style={{ color }}>{value.toLocaleString()}</p>
        <p className="stat-trend">{trend}</p>
      </div>
    </motion.div>
  )
}

// Signup Item
function SignupItem({ user, index }: { user: User; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="signup-item"
    >
      <div className="signup-avatar">
        {user.profileImage ? (
          <img src={user.profileImage} alt={user.name} className="signup-avatar-img" />
        ) : (
          <span>{initials(user.name)}</span>
        )}
      </div>
      <div className="signup-info">
        <p className="signup-name">{user.name}</p>
        <p className="signup-email">{user.email}</p>
        <div className="signup-meta">
          <span className="signup-badge">{user.branch?.code || 'No branch'}</span>
          <span className="signup-badge">{user.currentYear ? `${user.currentYear} Year` : '-'}</span>
        </div>
      </div>
      <span className="signup-time">{timeAgo(user.createdAt || '')}</span>
    </motion.div>
  )
}

// Activity Item
function ActivityItem({
  icon: Icon,
  iconColor,
  title,
  description,
  time,
}: {
  icon: typeof Users
  iconColor: string
  title: string
  description: string
  time: string
}) {
  return (
    <div className="activity-item">
      <div className="activity-icon" style={{ backgroundColor: `${iconColor}15`, color: iconColor }}>
        <Icon size={16} />
      </div>
      <div className="activity-content">
        <p className="activity-title">{title}</p>
        <p className="activity-desc">{description}</p>
        <p className="activity-time">{time}</p>
      </div>
    </div>
  )
}

// Announcement Card
function AnnouncementCard({
  announcement,
  index,
}: {
  announcement: Announcement
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -2 }}
      className="announcement-card"
    >
      <div className="announcement-header">
        <h3 className="announcement-title">{announcement.title}</h3>
        {announcement.isPinned && (
          <span className="announcement-pinned">Pinned</span>
        )}
      </div>
      <p className="announcement-content">{announcement.content}</p>
      <div className="announcement-footer">
        <span className="announcement-visibility">{announcement.visibility}</span>
        <span className="announcement-time">{timeAgo(announcement.createdAt)}</span>
      </div>
    </motion.div>
  )
}

// Empty State
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof Users
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={32} />
      </div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-desc">{description}</p>
      {action && (
        <button className="empty-action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}

// Skeletons
function SignupSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="signup-item skeleton">
          <div className="skeleton-avatar" />
          <div className="skeleton-lines">
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
          </div>
        </div>
      ))}
    </>
  )
}

function ActivitySkeleton() {
  return (
    <>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="activity-item skeleton">
          <div className="skeleton-icon" />
          <div className="skeleton-lines">
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
          </div>
        </div>
      ))}
    </>
  )
}

function AnnouncementSkeleton() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <div key={i} className="announcement-card skeleton">
          <div className="skeleton-lines">
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
            <div className="skeleton-line shorter" />
          </div>
        </div>
      ))}
    </>
  )
}
