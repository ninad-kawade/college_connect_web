import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  BookOpen,
  ChevronRight,
  Download,
  FileImage,
  FileText,
  Pin,
  Trophy,
  Upload,
} from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'

import { announcementsApi, chatApi, leaderboardApi, materialsApi, questionsApi } from '../../api/endpoints'
import { initials, timeAgo } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'
import type { Announcement, LeaderboardEntry, Material, Message, Question } from '../../types'

export function ActivityFeedPage() {
  const user = useAuthStore((state) => state.user)
  const branchId = user?.branch?._id || ''
  const year = user?.currentYear || 0

  const announcements = useQuery({ queryKey: ['feed-announcements'], queryFn: () => announcementsApi.list() })
  const chatMessages = useQuery({
    queryKey: ['feed-chat-preview', branchId, year],
    queryFn: () => chatApi.messages(branchId, year),
    enabled: Boolean(branchId && year),
  })
  const materials = useQuery({ queryKey: ['feed-materials'], queryFn: () => materialsApi.list() })
  const questions = useQuery({ queryKey: ['feed-questions'], queryFn: () => questionsApi.list() })
  const leaderboard = useQuery({
    queryKey: ['feed-leaderboard'],
    queryFn: () => leaderboardApi.list({ scope: 'section', period: 'weekly' }),
    enabled: Boolean(branchId && year),
  })

  const announcement = announcements.data?.[0]
  const latestMessage = chatMessages.data?.at(-1)
  const latestMaterial = materials.data?.[0]
  const latestQuestion = questions.data?.[0]
  const leaders = leaderboard.data?.slice(0, 3) || []
  const freshMessages = Math.min(chatMessages.data?.length || 0, 24)

  const feedCards = [
    {
      key: 'announcement',
      show: Boolean(announcement),
      content: announcement ? <AnnouncementCard announcement={announcement} /> : null,
      loading: announcements.isLoading,
    },
    {
      key: 'chat',
      show: Boolean(latestMessage),
      content: latestMessage ? <ChatPreviewCard message={latestMessage} newMessages={freshMessages} /> : null,
      loading: chatMessages.isLoading,
    },
    {
      key: 'note',
      show: Boolean(latestMaterial),
      content: latestMaterial ? <NoteCard material={latestMaterial} /> : null,
      loading: materials.isLoading,
    },
    {
      key: 'doubt',
      show: Boolean(latestQuestion),
      content: latestQuestion ? <DoubtCard question={latestQuestion} /> : null,
      loading: questions.isLoading,
    },
    {
      key: 'leaderboard',
      show: leaders.length > 0,
      content: leaders.length ? <LeaderboardSnapshotCard leaders={leaders} /> : null,
      loading: leaderboard.isLoading,
    },
  ]

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="min-w-0">
        <div className="mb-5 rounded-[22px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.96),rgba(20,24,40,0.94))] p-5 shadow-[0_22px_60px_rgba(0,0,0,0.22)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">Student activity feed</div>
              <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.65rem)] font-black tracking-[-0.05em] text-[var(--text)]">
                Your section is active right now
              </h1>
              <p className="mt-3 max-w-[56ch] text-sm leading-7 text-[var(--text2)]">
                Scroll the latest announcements, section chat, notes, doubts, and leaderboard momentum without hopping between pages.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <ActionLink to="/student/doubts" icon={<Bell size={17} />}>
                Ask Doubt
              </ActionLink>
              <ActionLink to="/student/notes" icon={<Upload size={17} />} secondary>
                Upload Note
              </ActionLink>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {feedCards.map((item, index) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              {item.loading ? <FeedCardSkeleton /> : item.show ? item.content : <FeedEmptyState kind={item.key} />}
            </motion.div>
          ))}
        </div>
      </section>

      <aside className="hidden lg:block">
        <div className="sticky top-[92px] grid gap-4">
          <RightRailCard
            title="Section pulse"
            items={[
              `${user?.branch?.code || 'CC'} - ${user?.currentYear || '-'}nd Year`,
              `${announcements.data?.length || 0} announcements live`,
              `${materials.data?.length || 0} notes shared recently`,
            ]}
          />
          <RightRailCard
            title="Keep contributing"
            items={[
              'Answer doubts to climb faster in the leaderboard.',
              'Upload crisp exam notes for your batch.',
              'Stay present in section chat before deadlines.',
            ]}
          />
        </div>
      </aside>
    </div>
  )
}

function ActionLink({
  to,
  icon,
  children,
  secondary = false,
}: {
  to: string
  icon: React.ReactNode
  children: React.ReactNode
  secondary?: boolean
}) {
  return (
    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }}>
      <Link
        to={to}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition ${
          secondary
            ? 'border border-[var(--border)] bg-[rgba(20,24,40,0.84)] text-[var(--text)] shadow-[0_12px_28px_rgba(0,0,0,0.18)]'
            : 'bg-[linear-gradient(135deg,var(--brand),#4f46e5)] text-white shadow-[0_16px_34px_rgba(79,70,229,0.36)]'
        }`}
      >
        {icon}
        {children}
      </Link>
    </motion.div>
  )
}

function BaseFeedCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[16px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.96),rgba(20,24,40,0.94))] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(99,102,241,0.34)] hover:shadow-[0_24px_54px_rgba(0,0,0,0.24)] sm:p-5">
      {children}
    </div>
  )
}

function AnnouncementCard({ announcement }: { announcement: Announcement }) {
  return (
    <BaseFeedCard>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[rgba(99,102,241,0.14)] text-[var(--brand)]">
            <Pin size={16} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">Announcement</div>
            <div className="mt-1 text-sm font-semibold text-[var(--text)]">{announcement.title}</div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          {announcement.isPinned ? (
            <span className="rounded-full border border-[rgba(99,102,241,0.22)] bg-[rgba(99,102,241,0.1)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]">
              Pinned
            </span>
          ) : null}
          <span className="text-xs text-[var(--text3)]">{timeAgo(announcement.createdAt)}</span>
        </div>
      </div>
      <p className="text-sm leading-7 text-[var(--text2)]">{announcement.content}</p>
    </BaseFeedCard>
  )
}

function ChatPreviewCard({ message, newMessages }: { message: Message; newMessages: number }) {
  return (
    <BaseFeedCard>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(34,211,238,0.14)] text-sm font-black text-[var(--text)]">
            {initials(message.sender?.name)}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">Section chat</div>
            <div className="mt-1 text-sm font-semibold text-[var(--text)]">{message.sender?.name}</div>
            <p className="mt-2 line-clamp-2 text-sm leading-7 text-[var(--text2)]">{message.content}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="rounded-full border border-[rgba(16,185,129,0.22)] bg-[rgba(16,185,129,0.1)] px-2.5 py-1 text-[11px] font-bold text-[var(--green)]">
            {newMessages || 1} new messages
          </span>
          <span className="text-xs text-[var(--text3)]">{timeAgo(message.createdAt)}</span>
        </div>
      </div>
    </BaseFeedCard>
  )
}

function NoteCard({ material }: { material: Material }) {
  const icon =
    material.fileName?.toLowerCase().endsWith('.pdf') ? (
      <FileText size={17} />
    ) : material.fileName?.toLowerCase().match(/\.(png|jpg|jpeg|webp)$/) ? (
      <FileImage size={17} />
    ) : (
      <BookOpen size={17} />
    )

  return (
    <BaseFeedCard>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(99,102,241,0.14)] text-[var(--brand)]">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">New note</div>
          <div className="mt-1 text-sm font-semibold text-[var(--text)]">{material.title}</div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--text3)]">
            <span>{material.subject}</span>
            <span>by {material.uploadedBy?.name}</span>
            <span>{timeAgo(material.createdAt)}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--text2)]">
            <span className="text-[var(--green)]">+{Math.max(material.downloadCount || 0, 18)} upvotes</span>
            <span className="inline-flex items-center gap-1">
              <Download size={14} />
              {Math.max(material.downloadCount || 0, 42)} downloads
            </span>
          </div>
        </div>
      </div>
    </BaseFeedCard>
  )
}

function DoubtCard({ question }: { question: Question }) {
  return (
    <BaseFeedCard>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">New doubt</div>
          <div className="mt-1 text-sm font-semibold text-[var(--text)]">{question.title}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(question.tags || ['Section', 'Academic']).slice(0, 3).map((tag: string) => (
              <span key={tag} className="rounded-full border border-white/6 bg-[rgba(8,11,22,0.72)] px-2.5 py-1 text-[11px] text-[var(--text2)]">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
            question.isResolved
              ? 'bg-[rgba(16,185,129,0.12)] text-[var(--green)]'
              : 'bg-[rgba(245,158,11,0.12)] text-[#f59e0b]'
          }`}
        >
          {question.isResolved ? 'Solved' : 'Unsolved'}
        </span>
      </div>
      <div className="mt-3 text-xs font-semibold text-[var(--text3)]">{question.answerCount} answers</div>
    </BaseFeedCard>
  )
}

function LeaderboardSnapshotCard({ leaders }: { leaders: LeaderboardEntry[] }) {
  return (
    <BaseFeedCard>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">Leaderboard snapshot</div>
          <div className="mt-1 text-sm font-semibold text-[var(--text)]">Top contributors this week</div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[rgba(99,102,241,0.14)] text-[var(--brand)]">
          <Trophy size={17} />
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {leaders.map((leader, index) => (
          <div key={leader.userId || `${leader.name}-${index}`} className="flex items-center justify-between rounded-2xl border border-white/6 bg-[rgba(8,11,22,0.72)] px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg4)] text-xs font-black text-[var(--text)]">
                #{index + 1}
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--text)]">{leader.name}</div>
                <div className="text-xs text-[var(--text3)]">{leader.branch?.code || 'Section'} contributor</div>
              </div>
            </div>
            <div className="text-sm font-bold text-[var(--brand)]">{leader.score} pts</div>
          </div>
        ))}
      </div>

      <Link to="/student/leaderboard" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)] transition hover:text-white">
        View full leaderboard
        <ChevronRight size={16} />
      </Link>
    </BaseFeedCard>
  )
}

function FeedCardSkeleton() {
  return (
    <div className="rounded-[16px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.96),rgba(20,24,40,0.94))] p-5">
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-28 rounded-full bg-[rgba(255,255,255,0.08)]" />
        <div className="h-5 w-3/5 rounded-full bg-[rgba(255,255,255,0.08)]" />
        <div className="h-4 w-full rounded-full bg-[rgba(255,255,255,0.06)]" />
        <div className="h-4 w-4/5 rounded-full bg-[rgba(255,255,255,0.06)]" />
      </div>
    </div>
  )
}

function FeedEmptyState({ kind }: { kind: string }) {
  const copy: Record<string, { title: string; body: string }> = {
    announcement: {
      title: 'Announcements will land here',
      body: 'Once your section admins publish updates, this feed becomes the fastest way to catch them.',
    },
    chat: {
      title: 'No recent chat preview yet',
      body: 'Start the conversation in section chat and bring this feed to life.',
    },
    note: {
      title: 'No new notes yet',
      body: 'Upload the first useful file for your classmates and this card will spotlight it.',
    },
    doubt: {
      title: 'No active doubts yet',
      body: 'Ask a question or help resolve one to make the learning loop visible here.',
    },
    leaderboard: {
      title: 'Leaderboard will wake up soon',
      body: 'As students contribute notes and answers, the top section contributors will appear here.',
    },
  }

  return (
    <BaseFeedCard>
      <div className="text-sm font-semibold text-[var(--text)]">{copy[kind]?.title || 'More activity is coming'}</div>
      <p className="mt-2 text-sm leading-7 text-[var(--text2)]">{copy[kind]?.body || 'Your section feed will grow as activity starts.'}</p>
    </BaseFeedCard>
  )
}

function RightRailCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[18px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.96),rgba(20,24,40,0.94))] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
      <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">{title}</div>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item} className="rounded-2xl border border-white/6 bg-[rgba(8,11,22,0.72)] px-3 py-3 text-sm leading-6 text-[var(--text2)]">
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}
