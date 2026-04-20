import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Crown, Trophy, Medal, Target, FileText, ThumbsUp, Users, Globe, ChevronDown } from 'lucide-react'

import { leaderboardApi } from '../../api/endpoints'
import { useAuthStore } from '../../stores/authStore'
import type { LeaderboardEntry } from '../../types'

type ScopeType = 'section' | 'global'
type PeriodType = 'weekly' | 'monthly' | 'all-time'

const SCOPE_OPTIONS: { value: ScopeType; label: string; icon: typeof Users }[] = [
  { value: 'section', label: 'Section', icon: Users },
  { value: 'global', label: 'Global', icon: Globe },
]

const PERIOD_OPTIONS: { value: PeriodType; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'all-time', label: 'All-time' },
]

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getRankIcon(rank: number) {
  if (rank === 1) return <Crown size={24} style={{ color: '#fbbf24' }} />
  if (rank === 2) return <Medal size={20} style={{ color: '#9ca3af' }} />
  if (rank === 3) return <Medal size={20} style={{ color: '#b45309' }} />
  return <Trophy size={16} style={{ color: '#6366f1' }} />
}

function getRankColor(rank: number) {
  if (rank === 1) return 'linear-gradient(135deg, #fbbf24, #f59e0b)'
  if (rank === 2) return 'linear-gradient(135deg, #9ca3af, #6b7280)'
  if (rank === 3) return 'linear-gradient(135deg, #b45309, #92400e)'
  return 'linear-gradient(135deg, #6366f1, #4f46e5)'
}

function PodiumPlace({
  entry,
  position,
}: {
  entry: LeaderboardEntry
  position: 'center' | 'left' | 'right'
}) {
  const isFirst = entry.rank === 1
  const sizeClass = isFirst ? 'podium-first' : position === 'center' ? 'podium-second' : 'podium-third'

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: entry.rank * 0.1 }}
      className={`podium-place ${sizeClass}`}
    >
      <div
        className="podium-avatar"
        style={{
          background: getRankColor(entry.rank),
          boxShadow: isFirst ? '0 0 40px rgba(251, 191, 36, 0.4)' : undefined,
        }}
      >
        {getInitials(entry.name)}
        <div className="rank-badge">{entry.rank}</div>
      </div>

      <div className="podium-info">
        <div className="podium-icon">{getRankIcon(entry.rank)}</div>
        <h3 className="podium-name">{entry.name}</h3>
        <p className="podium-points">{entry.score.toLocaleString()} pts</p>
        <p className="podium-branch">{entry.branch?.code || 'Alumni'}</p>
      </div>

      <div
        className="podium-base"
        style={{
          background: getRankColor(entry.rank),
          height: isFirst ? '120px' : position === 'center' ? '80px' : '60px',
        }}
      />
    </motion.div>
  )
}

function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const top3 = entries.slice(0, 3)
  const [first, second, third] = [
    top3.find((e) => e.rank === 1),
    top3.find((e) => e.rank === 2),
    top3.find((e) => e.rank === 3),
  ]

  return (
    <div className="podium-container">
      {second && <PodiumPlace entry={second} position="left" />}
      {first && <PodiumPlace entry={first} position="center" />}
      {third && <PodiumPlace entry={third} position="right" />}
    </div>
  )
}

function LeaderRow({
  entry,
  index,
  isCurrentUser,
}: {
  entry: LeaderboardEntry
  index: number
  isCurrentUser: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      whileHover={{ x: 4, transition: { duration: 0.2 } }}
      className={`leader-row ${isCurrentUser ? 'current-user' : ''}`}
    >
      <div className="leader-left">
        <div className="leader-rank">
          {entry.rank <= 3 ? (
            <span className="rank-icon-small">{getRankIcon(entry.rank)}</span>
          ) : (
            <span className="rank-number">#{entry.rank}</span>
          )}
        </div>

        <div
          className="leader-avatar"
          style={{ background: isCurrentUser ? '#6366f1' : 'var(--surface-3)' }}
        >
          {getInitials(entry.name)}
        </div>

        <div className="leader-info">
          <h4 className="leader-name">
            {entry.name}
            {isCurrentUser && <span className="you-badge">You</span>}
          </h4>
          <p className="leader-branch">{entry.branch?.code || 'Alumni'}</p>
        </div>
      </div>

      <div className="leader-stats">
        <div className="stat-box">
          <Target size={14} />
          <span>{entry.doubtsSolved}</span>
          <small>solved</small>
        </div>
        <div className="stat-box">
          <FileText size={14} />
          <span>{entry.notesShared}</span>
          <small>notes</small>
        </div>
        <div className="stat-box">
          <ThumbsUp size={14} />
          <span>{entry.upvotesReceived}</span>
          <small>upvotes</small>
        </div>
        <div className="stat-box score">
          <span>{entry.score.toLocaleString()}</span>
          <small>pts</small>
        </div>
      </div>
    </motion.div>
  )
}

export function LeaderboardPage() {
  const user = useAuthStore((state) => state.user)
  const [scope, setScope] = useState<ScopeType>('section')
  const [period, setPeriod] = useState<PeriodType>('monthly')

  const leaderboard = useQuery({
    queryKey: ['leaderboard', scope, period],
    queryFn: () => leaderboardApi.list({ scope, period }),
  })

  const entries = leaderboard.data || []
  const restEntries = entries.slice(3)

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <div className="leaderboard-header-content">
          <div>
            <h1 className="leaderboard-title">Leaderboard</h1>
            <p className="leaderboard-subtitle">Top contributors in your section</p>
          </div>
          <div className="section-badge-leaderboard">
            {user?.branch?.code} · {user?.currentYear}
            {user?.currentYear === 1 ? 'st' : user?.currentYear === 2 ? 'nd' : user?.currentYear === 3 ? 'rd' : 'th'} Year
          </div>
        </div>
      </div>

      <div className="leaderboard-filters">
        <div className="scope-tabs">
          {SCOPE_OPTIONS.map((option) => {
            const Icon = option.icon
            return (
              <motion.button
                key={option.value}
                onClick={() => setScope(option.value)}
                className={`scope-tab ${scope === option.value ? 'active' : ''}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon size={18} />
                {option.label}
              </motion.button>
            )
          })}
        </div>

        <div className="period-dropdown">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodType)}
            className="period-select"
          >
            {PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="period-chevron" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {leaderboard.isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="leaderboard-loading"
          >
            <div className="podium-skeleton" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="leader-row-skeleton" />
            ))}
          </motion.div>
        ) : entries.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="leaderboard-empty"
          >
            <Trophy size={64} style={{ color: '#4d5580' }} />
            <h3>No rankings yet</h3>
            <p>Be the first to contribute and earn points!</p>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {entries.length >= 3 && <Podium entries={entries} />}

            <div className="leaderboard-list">
              <h3 className="list-heading">Rankings</h3>
              {restEntries.map((entry, index) => (
                <LeaderRow
                  key={entry.userId}
                  entry={entry}
                  index={index}
                  isCurrentUser={entry.userId === user?._id}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
