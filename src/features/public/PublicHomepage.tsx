import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'

import type { AcademicYear, Announcement, Branch, PublicHomepageStats } from '../../types'

type PublicHomepageProps = {
  stats?: PublicHomepageStats
  announcements?: Announcement[]
  branches?: Branch[]
  years?: AcademicYear[]
  onLogin: () => void
  onSignup: () => void
  onAdminLogin: () => void
}

type StatItem = {
  label: string
  value: number
  suffix?: string
}

type FloatingCardItem = {
  title: string
  body: string
  meta: string
  accent: string
  badge?: string
}

const PARTICLE_COUNT = 90

function useReveal(threshold = 0.18) {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { once: true, amount: threshold })

  return { ref, inView }
}

function useCountUp(target: number, active: boolean, duration = 1800) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) {
      return
    }

    let frame = 0
    const startedAt = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setValue(Math.round(target * eased))

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick)
      }
    }

    frame = window.requestAnimationFrame(tick)

    return () => window.cancelAnimationFrame(frame)
  }, [active, duration, target])

  return value
}

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      radius: Math.random() * 1.6 + 0.6,
      hue: 240 + Math.random() * 40,
    }))

    const resize = () => {
      const ratio = window.devicePixelRatio || 1
      const width = window.innerWidth
      const height = window.innerHeight

      canvas.width = width * ratio
      canvas.height = height * ratio
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      particles.forEach((particle) => {
        if (!particle.x || !particle.y) {
          particle.x = Math.random() * width
          particle.y = Math.random() * height
        } else {
          particle.x = Math.min(width, particle.x)
          particle.y = Math.min(height, particle.y)
        }
      })
    }

    resize()
    window.addEventListener('resize', resize)

    let frame = 0

    const render = () => {
      const width = window.innerWidth
      const height = window.innerHeight

      context.clearRect(0, 0, width, height)

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index]
        particle.x += particle.vx
        particle.y += particle.vy

        if (particle.x < 0 || particle.x > width) {
          particle.vx *= -1
        }

        if (particle.y < 0 || particle.y > height) {
          particle.vy *= -1
        }

        particle.x = Math.max(0, Math.min(width, particle.x))
        particle.y = Math.max(0, Math.min(height, particle.y))

        context.beginPath()
        context.fillStyle = `hsla(${particle.hue}, 70%, 70%, 0.68)`
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        context.fill()

        for (let compareIndex = index + 1; compareIndex < particles.length; compareIndex += 1) {
          const compared = particles[compareIndex]
          const dx = particle.x - compared.x
          const dy = particle.y - compared.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance <= 100) {
            context.beginPath()
            context.strokeStyle = `rgba(129, 140, 248, ${(1 - distance / 100) * 0.22})`
            context.lineWidth = 1
            context.moveTo(particle.x, particle.y)
            context.lineTo(compared.x, compared.y)
            context.stroke()
          }
        }
      }

      frame = window.requestAnimationFrame(render)
    }

    frame = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
}

function CountUpStat({ label, value, suffix }: StatItem) {
  const { ref, inView } = useReveal(0.28)
  const count = useCountUp(value, inView)

  return (
    <div ref={ref} className="flex flex-col items-center gap-2 text-center">
      <div className="text-[clamp(1.75rem,3vw,2.5rem)] font-black tracking-[-0.04em] text-[var(--text)]">
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="text-sm font-semibold text-[var(--text2)]">{label}</div>
    </div>
  )
}

function FloatingCards({
  notesCard,
  solvedCard,
  chatCard,
  leaderboardCard,
}: {
  notesCard: FloatingCardItem
  solvedCard: FloatingCardItem
  chatCard: FloatingCardItem
  leaderboardCard: FloatingCardItem
}) {
  const cards = [
    { item: notesCard, className: 'left-8 top-28 xl:left-[7%] xl:top-32', delay: 0.18 },
    { item: solvedCard, className: 'right-8 top-24 xl:right-[7%] xl:top-28', delay: 0.28 },
    { item: chatCard, className: 'bottom-28 left-8 xl:bottom-32 xl:left-[4%]', delay: 0.38 },
    { item: leaderboardCard, className: 'bottom-24 right-8 xl:bottom-36 xl:right-[5%]', delay: 0.48 },
  ]

  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
      {cards.map(({ item, className, delay }) => (
        <motion.div
          key={item.title}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute w-[260px] rounded-[24px] border border-[var(--border)] bg-[rgba(14,17,32,0.58)] p-4 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl ${className}`}
          style={{ animation: `cc-float ${7.8 + delay * 4}s ease-in-out ${delay}s infinite` }}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text3)]">{item.title}</div>
              <div className="mt-2 text-sm font-semibold leading-6 text-[var(--text)]">{item.body}</div>
            </div>
            <div
              className="mt-1 h-10 w-10 rounded-2xl border border-white/10"
              style={{ background: item.accent }}
            />
          </div>
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-[var(--text2)]">{item.meta}</span>
            {item.badge ? (
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-semibold text-[var(--text)]">
                {item.badge}
              </span>
            ) : null}
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function MobileCardRail({ cards }: { cards: FloatingCardItem[] }) {
  return (
    <div className="mt-8 lg:hidden">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--text3)]">Live campus surface</div>
        <div className="text-xs font-semibold text-[var(--text2)]">Swipe</div>
      </div>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cards.map((item, index) => (
          <motion.article
            key={item.title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-[85%] snap-center rounded-[24px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(20,24,40,0.84),rgba(14,17,32,0.7))] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl"
            style={{ animation: `cc-float ${8 + index}s ease-in-out ${index * 0.15}s infinite` }}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">{item.title}</div>
                <div className="mt-2 text-sm font-semibold leading-6 text-[var(--text)]">{item.body}</div>
              </div>
              <div
                className="mt-1 h-10 w-10 shrink-0 rounded-2xl border border-white/10"
                style={{ background: item.accent }}
              />
            </div>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-[var(--text2)]">{item.meta}</span>
              {item.badge ? (
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-semibold text-[var(--text)]">
                  {item.badge}
                </span>
              ) : null}
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  )
}

function TickerStrip() {
  const items = [
    'Real-time section chat',
    'Study material feed',
    'Q&A doubt forum',
    'Contribution leaderboard',
    'Social academic profiles',
    'Admin announcements',
    'Branch & year sections',
    'Dark + light mode PWA',
  ]

  const colors = [
    'var(--brand)',
    'var(--green)',
    'var(--amber)',
    'var(--pink)',
    'var(--cyan)',
    'var(--violet)',
  ]

  return (
    <section className="relative z-10 overflow-hidden border-y border-[var(--border)] bg-[var(--bg2)] py-5">
      <div className="ticker-track flex w-max min-w-full items-center whitespace-nowrap">
        {[0, 1].map((group) => (
          <div key={group} className="flex min-w-max shrink-0 items-center gap-10 pr-10">
            {items.map((item, index) => {
              const color = colors[(group * items.length + index) % colors.length]

              return (
                <div key={`${group}-${item}`} className="flex shrink-0 items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 rounded-full shadow-[0_0_14px_currentColor]"
                    style={{ backgroundColor: color, color }}
                  />
                  <span className="text-sm font-semibold tracking-[0.01em] text-[var(--text2)]">{item}</span>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}

function BentoCard({
  title,
  eyebrow,
  description,
  children,
  fullWidth = false,
}: {
  title: string
  eyebrow: string
  description: string
  children: React.ReactNode
  fullWidth?: boolean
}) {
  const { ref, inView } = useReveal(0.2)

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 34 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.64, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative overflow-hidden rounded-[18px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(20,24,40,0.92),rgba(14,17,32,0.94))] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(99,102,241,0.45)] before:absolute before:left-5 before:right-5 before:top-0 before:h-px before:origin-left before:scale-x-0 before:bg-[linear-gradient(90deg,transparent,rgba(129,140,248,0.92),transparent)] before:transition-transform before:duration-300 hover:before:scale-x-100 ${fullWidth ? 'lg:col-span-2' : ''}`}
    >
      <div className="mb-5">
        <div className="mb-3 inline-flex items-center rounded-full border border-white/8 bg-white/4 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand2)]">
          {eyebrow}
        </div>
        <h3 className="text-[1.35rem] font-black tracking-[-0.03em] text-[var(--text)]">{title}</h3>
        <p className="mt-2 max-w-[42ch] text-sm leading-6 text-[var(--text2)]">{description}</p>
      </div>
      {children}
    </motion.article>
  )
}

function ChatFeatureIllustration() {
  const messages = [
    {
      name: 'Priya',
      time: '09:42',
      body: 'Anyone solved the OS scheduling problem yet?',
      align: 'left',
      avatar: 'from-[rgba(129,140,248,0.9)] to-[rgba(99,102,241,0.6)]',
    },
    {
      name: 'Rahul',
      time: '09:43',
      body: 'Uploading my handwritten notes in 2 minutes.',
      align: 'left',
      avatar: 'from-[rgba(34,211,238,0.9)] to-[rgba(99,102,241,0.45)]',
    },
    {
      name: 'Me',
      time: '09:44',
      body: 'Perfect. I will pin them in our DBMS thread.',
      align: 'right',
      avatar: 'from-[rgba(99,102,241,0.95)] to-[rgba(79,70,229,0.8)]',
    },
    {
      name: 'Anika',
      time: '09:45',
      body: 'Lab room changed to B-204. Sharing the notice here.',
      align: 'left',
      avatar: 'from-[rgba(236,72,153,0.85)] to-[rgba(139,92,246,0.6)]',
    },
  ]

  return (
    <div className="rounded-[18px] border border-white/6 bg-[var(--bg3)] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-[12px] font-semibold tracking-[0.08em] text-[var(--text2)]">CSE · 2nd Year · General · 24 online</div>
        <div className="rounded-full border border-[rgba(16,185,129,0.22)] bg-[rgba(16,185,129,0.08)] px-2.5 py-1 text-[11px] font-semibold text-[var(--green)]">
          Live
        </div>
      </div>
      <div className="space-y-3">
        {messages.map((message, index) => (
          <motion.div
            key={`${message.name}-${index}`}
            initial={{ opacity: 0, x: message.align === 'right' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={`flex gap-3 ${message.align === 'right' ? 'justify-end' : 'justify-start'}`}
          >
            {message.align === 'left' ? (
              <div className={`h-9 w-9 shrink-0 rounded-full bg-linear-to-br ${message.avatar}`} />
            ) : null}
            <div className={`${message.align === 'right' ? 'items-end' : 'items-start'} flex max-w-[84%] flex-col`}>
              <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold text-[var(--text3)]">
                <span className="text-[var(--text2)]">{message.name}</span>
                <span>{message.time}</span>
              </div>
              <div
                className={`rounded-[16px] px-4 py-3 text-sm leading-6 ${
                  message.align === 'right'
                    ? 'bg-[linear-gradient(135deg,var(--brand),var(--brand3))] text-white shadow-[0_16px_32px_rgba(79,70,229,0.22)]'
                    : 'border border-white/6 bg-[rgba(8,11,22,0.75)] text-[var(--text)]'
                }`}
              >
                {message.body}
              </div>
            </div>
            {message.align === 'right' ? (
              <div className={`h-9 w-9 shrink-0 rounded-full bg-linear-to-br ${message.avatar}`} />
            ) : null}
          </motion.div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 pl-12">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="typing-dot h-2.5 w-2.5 rounded-full bg-[var(--brand2)]"
            style={{ animationDelay: `${dot * 0.16}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function StudyMaterialsIllustration() {
  const filters = ['All', 'OS', 'DBMS']
  const items = [
    { type: 'PDF', title: 'SQL Optimization Cheatsheet', meta: 'DBMS · by Priya', votes: 128, tone: 'bg-[rgba(244,63,94,0.18)] text-[rgba(251,113,133,0.95)]' },
    { type: 'PPT', title: 'Process Scheduling Review Deck', meta: 'OS · by Akash', votes: 91, tone: 'bg-[rgba(34,211,238,0.18)] text-[rgba(103,232,249,0.95)]' },
    { type: 'IMG', title: 'ER Diagram Reference Sheet', meta: 'DBMS · by Neha', votes: 64, tone: 'bg-[rgba(245,158,11,0.18)] text-[rgba(251,191,36,0.95)]' },
  ]

  return (
    <div className="rounded-[18px] border border-white/6 bg-[var(--bg3)] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm font-semibold text-[var(--text)]">Study Materials</div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text3)]">Fresh uploads</div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter, index) => (
          <div
            key={filter}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              index === 0
                ? 'bg-[linear-gradient(135deg,var(--brand),var(--brand3))] text-white'
                : 'border border-white/6 bg-[rgba(8,11,22,0.74)] text-[var(--text2)]'
            }`}
          >
            {filter}
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 rounded-[16px] border border-white/6 bg-[rgba(8,11,22,0.74)] px-3 py-3.5"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-[11px] font-black ${item.tone}`}>
              {item.type}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-[var(--text)]">{item.title}</div>
              <div className="mt-1 text-xs text-[var(--text3)]">{item.meta}</div>
            </div>
            <div className="shrink-0 text-sm font-bold text-[var(--green)]">+{item.votes}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function QAForumIllustration() {
  const items = [
    { state: 'Solved', title: 'How do we normalize this schema to 3NF?', tags: ['DBMS', 'Normalization'], stats: '24 upvotes · 6 answers', tone: 'var(--green)' },
    { state: 'Unsolved', title: 'Best way to understand deadlock prevention quickly?', tags: ['OS', 'Exam Prep'], stats: '13 upvotes · 2 answers', tone: 'var(--amber)' },
    { state: 'Solved', title: 'Can someone explain ER to relational mapping?', tags: ['DBMS', 'Notes'], stats: '19 upvotes · 4 answers', tone: 'var(--green)' },
  ]

  return (
    <div className="rounded-[18px] border border-white/6 bg-[var(--bg3)] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm font-semibold text-[var(--text)]">Q&A Forum</div>
        <div className="flex gap-2">
          {['All', 'Open', 'Solved'].map((chip, index) => (
            <div
              key={chip}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                index === 0
                  ? 'bg-[linear-gradient(135deg,var(--brand),var(--brand3))] text-white'
                  : 'border border-white/6 bg-[rgba(8,11,22,0.72)] text-[var(--text2)]'
              }`}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[16px] border border-white/6 bg-[rgba(8,11,22,0.76)] px-4 py-3.5"
            style={{ borderLeftColor: item.tone, borderLeftWidth: 3 }}
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                style={{
                  backgroundColor: item.state === 'Solved' ? 'rgba(16,185,129,0.14)' : 'rgba(245,158,11,0.14)',
                  color: item.tone,
                }}
              >
                {item.state === 'Solved' ? '✓ Solved' : 'Unsolved'}
              </span>
            </div>
            <div className="text-sm font-semibold leading-6 text-[var(--text)]">{item.title}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/6 bg-white/3 px-2.5 py-1 text-[11px] text-[var(--text2)]">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-3 text-xs font-semibold text-[var(--text3)]">{item.stats}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function LeaderboardIllustration() {
  const podium = [
    { rank: 2, name: 'Neha', height: 'h-24', tone: 'bg-[rgba(129,140,248,0.28)]' },
    { rank: 1, name: 'You', height: 'h-32', tone: 'bg-[linear-gradient(180deg,var(--brand2),var(--brand3))]' },
    { rank: 3, name: 'Arjun', height: 'h-20', tone: 'bg-[rgba(34,211,238,0.22)]' },
  ]

  const rows = [
    { name: 'You', score: '1,284 pts', highlight: true },
    { name: 'Karthik', score: '1,176 pts', highlight: false },
  ]

  return (
    <div className="rounded-[18px] border border-white/6 bg-[var(--bg3)] p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="text-sm font-semibold text-[var(--text)]">Weekly Leaderboard</div>
        <div className="rounded-full border border-white/6 bg-[rgba(8,11,22,0.72)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text2)]">
          This week
        </div>
      </div>
      <div className="mb-5 flex items-end justify-center gap-5 rounded-[16px] border border-white/6 bg-[rgba(8,11,22,0.74)] px-4 py-6">
        {podium.map((person) => (
          <div key={person.rank} className="flex flex-col items-center gap-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text3)]">{person.name}</div>
            <div className={`relative w-16 rounded-t-[18px] ${person.height} ${person.tone}`}>
              {person.rank === 1 ? (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full border border-[rgba(245,158,11,0.24)] bg-[rgba(245,158,11,0.12)] px-2 py-0.5 text-[10px] font-black text-[var(--amber)]">
                  Top
                </div>
              ) : null}
            </div>
            <div className="text-sm font-black text-[var(--text)]">#{person.rank}</div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {rows.map((row) => (
          <div
            key={row.name}
            className={`flex items-center justify-between rounded-[16px] px-4 py-3 text-sm font-semibold ${
              row.highlight
                ? 'bg-[linear-gradient(135deg,rgba(99,102,241,0.26),rgba(79,70,229,0.34))] text-[var(--text)]'
                : 'border border-white/6 bg-[rgba(8,11,22,0.72)] text-[var(--text2)]'
            }`}
          >
            <span>{row.name}</span>
            <span>{row.score}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function AdminPanelIllustration() {
  const announcements = [
    { title: 'Mid-sem labs moved to Block B', pinned: true },
    { title: 'Attendance upload closes at 6 PM' },
    { title: 'Third year seminar slot updated' },
  ]

  return (
    <div className="overflow-hidden rounded-[18px] border border-white/6 bg-[var(--bg3)]">
      <div className="grid gap-0 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="border-b border-[var(--border)] bg-[linear-gradient(180deg,rgba(8,11,22,0.92),rgba(20,24,40,0.88))] p-4 lg:border-b-0 lg:border-r">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[linear-gradient(135deg,var(--brand),var(--brand3))] text-sm font-black text-white">
              CC
            </div>
            <div className="text-sm font-semibold text-[var(--text)]">Admin</div>
          </div>
          <div className="space-y-1.5">
            {[
              { label: 'Overview', active: true },
              { label: 'Students' },
              { label: 'Announcements', badge: '2' },
              { label: 'Branches' },
              { label: 'Years' },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between rounded-[14px] px-3 py-2.5 text-sm font-semibold ${
                  item.active
                    ? 'bg-[rgba(99,102,241,0.14)] text-[var(--text)]'
                    : 'text-[var(--text2)]'
                }`}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-[rgba(244,63,94,0.16)] px-2 py-0.5 text-[11px] font-bold text-[rgba(251,113,133,0.95)]">
                    {item.badge}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </aside>

        <div className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text)]">Announcement manager</div>
              <div className="mt-1 text-xs text-[var(--text3)]">Pin urgent updates for every branch and year.</div>
            </div>
            <div className="rounded-full border border-white/6 bg-[rgba(8,11,22,0.72)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text2)]">
              Queue live
            </div>
          </div>

          <div className="mb-4 rounded-[16px] border border-dashed border-[rgba(129,140,248,0.3)] bg-[rgba(8,11,22,0.54)] px-4 py-4 text-sm text-[var(--text3)]">
            Write a new announcement...
          </div>

          <div className="space-y-3">
            {announcements.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-[16px] border border-white/6 bg-[rgba(8,11,22,0.74)] px-4 py-3.5"
                style={item.pinned ? { borderLeftColor: 'var(--brand)', borderLeftWidth: 3 } : undefined}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {item.pinned ? (
                      <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand2)]">Pinned</div>
                    ) : null}
                    <div className="text-sm font-semibold text-[var(--text)]">{item.title}</div>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-full border border-white/6 bg-white/4 px-2.5 py-1 text-[11px] font-semibold text-[var(--text2)]">
                      Edit
                    </button>
                    <button className="rounded-full border border-white/6 bg-white/4 px-2.5 py-1 text-[11px] font-semibold text-[var(--text2)]">
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-0 border-t border-[var(--border)] lg:grid-cols-2">
        <div className="border-b border-[var(--border)] p-4 lg:border-b-0 lg:border-r">
          <div className="text-sm font-black tracking-[-0.02em] text-[var(--text)]">Admin Panel</div>
          <p className="mt-2 text-sm leading-6 text-[var(--text2)]">
            Moderate announcements, manage sections, and keep campus communication crisp without leaving the workflow.
          </p>
        </div>
        <div className="p-4">
          <div className="text-sm font-black tracking-[-0.02em] text-[var(--text)]">Profile</div>
          <p className="mt-2 text-sm leading-6 text-[var(--text2)]">
            Give admins a visible identity inside the product so every update feels trusted, accountable, and official.
          </p>
        </div>
      </div>
    </div>
  )
}

function BentoFeatureGrid({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement | null> }) {
  const { ref, inView } = useReveal(0.12)

  return (
    <section ref={sectionRef} className="relative z-10 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-12 max-w-[760px] text-center lg:mb-16"
        >
          <div className="inline-flex items-center rounded-full border border-[rgba(99,102,241,0.22)] bg-[rgba(99,102,241,0.08)] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand2)]">
            BUILT FOR REAL CAMPUS LIFE
          </div>
          <h2 className="mt-5 text-[clamp(2rem,5vw,3.8rem)] font-black tracking-[-0.05em] text-[var(--text)]">
            Everything your section actually needs
          </h2>
          <p className="mx-auto mt-4 max-w-[580px] text-sm leading-7 text-[var(--text2)] sm:text-base">
            Fast communication, shared study flow, clear doubt resolution, and admin control designed as one coherent campus product.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <BentoCard
            eyebrow="SECTION CHAT"
            title="Section chat, without the noise"
            description="A live, section-based room that feels organized enough for academics and fast enough for class moments."
          >
            <ChatFeatureIllustration />
          </BentoCard>

          <BentoCard
            eyebrow="STUDY MATERIALS"
            title="Notes that surface when students need them"
            description="A feed-like library with clear filters, uploader context, and visible quality signals."
          >
            <StudyMaterialsIllustration />
          </BentoCard>

          <BentoCard
            eyebrow="Q&A FORUM"
            title="Doubt solving that stays useful"
            description="Questions stay tagged, resolved answers stay discoverable, and everyone sees what still needs help."
          >
            <QAForumIllustration />
          </BentoCard>

          <BentoCard
            eyebrow="LEADERBOARD"
            title="Contribution that feels visible and motivating"
            description="Highlight the students who actually help their section move faster, from shared notes to solved doubts."
          >
            <LeaderboardIllustration />
          </BentoCard>

          <BentoCard
            eyebrow="ADMIN PANEL"
            title="One control center for the campus pulse"
            description="Handle announcements, student structure, and admin identity in a surface that looks operational instead of overwhelming."
            fullWidth
          >
            <AdminPanelIllustration />
          </BentoCard>
        </div>
      </div>
    </section>
  )
}

function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Priya Rathod',
      role: 'CSE · 2nd Year',
      quote: 'Finally a place where seniors actually help instead of ignoring messages. Notes, doubts, and announcements all feel connected.',
      avatarTone: 'bg-[linear-gradient(135deg,rgba(139,92,246,0.95),rgba(99,102,241,0.7))]',
      initials: 'PR',
    },
    {
      name: 'Karan Sharma',
      role: 'ECE · 3rd Year',
      quote: 'The section chat feels fast, but still organized enough to be useful during exams, labs, and last-minute timetable changes.',
      avatarTone: 'bg-[linear-gradient(135deg,rgba(34,211,238,0.95),rgba(99,102,241,0.62))]',
      initials: 'KS',
    },
    {
      name: 'Neha Patil',
      role: 'CSE · 2nd Year',
      quote: 'I would actually use this daily. The product feels trustworthy, polished, and way more serious than another random college portal.',
      avatarTone: 'bg-[linear-gradient(135deg,rgba(236,72,153,0.92),rgba(168,85,247,0.65))]',
      initials: 'NP',
    },
  ]

  const { ref, inView } = useReveal(0.12)

  return (
    <section className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-12 max-w-[720px] text-center lg:mb-14"
        >
          <div className="inline-flex items-center rounded-full border border-[rgba(99,102,241,0.22)] bg-[rgba(99,102,241,0.08)] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand2)]">
            STUDENT VOICES
          </div>
          <h2 className="mt-5 text-[clamp(2rem,5vw,3.3rem)] font-black tracking-[-0.05em] text-[var(--text)]">
            Built for the way real sections actually work
          </h2>
          <p className="mx-auto mt-4 max-w-[580px] text-sm leading-7 text-[var(--text2)] sm:text-base">
            Feedback from students who want one reliable place for communication, collaboration, and campus momentum.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={testimonial.name} testimonial={testimonial} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

function TestimonialCard({
  testimonial,
  index,
}: {
  testimonial: {
    name: string
    role: string
    quote: string
    avatarTone: string
    initials: string
  }
  index: number
}) {
  const { ref, inView } = useReveal(0.12)

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-[18px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.96),rgba(20,24,40,0.96))] p-6 shadow-[0_18px_48px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_65px_rgba(0,0,0,0.3)]"
    >
      <div className="text-base tracking-[0.12em] text-[var(--amber)]">★★★★★</div>
      <p className="mt-5 text-base leading-[1.7] text-[var(--text2)] italic">"{testimonial.quote}"</p>
      <div className="mt-7 flex items-center gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-black text-white ${testimonial.avatarTone}`}>
          {testimonial.initials}
        </div>
        <div>
          <div className="text-sm font-bold text-[var(--text)]">{testimonial.name}</div>
          <div className="mt-1 text-xs text-[var(--text3)]">{testimonial.role}</div>
        </div>
      </div>
    </motion.article>
  )
}

function CTASection({
  onSignup,
  onExplore,
  sectionRef,
}: {
  onSignup: () => void
  onExplore: () => void
  sectionRef: React.RefObject<HTMLElement | null>
}) {
  const { ref, inView } = useReveal(0.12)

  return (
    <section ref={sectionRef} className="relative z-10 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-[100px]">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 28 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto overflow-hidden rounded-[28px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.98),rgba(20,24,40,0.96))] px-6 py-16 shadow-[0_30px_90px_rgba(0,0,0,0.34)] sm:px-10 lg:max-w-[1216px] lg:px-14 lg:py-20"
      >
        <motion.div
          animate={{ x: [0, 18, 0], y: [0, -12, 0] }}
          transition={{ duration: 14, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
          className="pointer-events-none absolute left-1/2 top-0 h-[220px] w-[320px] -translate-x-1/2 rounded-full opacity-20 blur-[84px]"
          style={{ background: 'rgba(99,102,241,0.9)' }}
        />
        <motion.div
          animate={{ x: [0, -16, 0], y: [0, 14, 0] }}
          transition={{ duration: 16, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut', delay: 0.6 }}
          className="pointer-events-none absolute bottom-0 right-0 h-[220px] w-[260px] rounded-full opacity-18 blur-[80px]"
          style={{ background: 'rgba(139,92,246,0.82)' }}
        />

        <div className="relative z-10 mx-auto max-w-[760px] text-center">
          <div className="inline-flex items-center rounded-full border border-[rgba(99,102,241,0.22)] bg-[rgba(99,102,241,0.08)] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand2)]">
            READY TO JOIN?
          </div>
          <h2 className="mt-5 text-[clamp(2.15rem,5vw,4.1rem)] font-black leading-[1.02] tracking-[-0.06em] text-[var(--text)]">
            Bring your section into
            <span className="block bg-[linear-gradient(135deg,var(--brand2),#b3bbff_38%,#f39ae1_100%)] bg-clip-text text-transparent">
              one shared campus layer
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-[600px] text-sm leading-7 text-[var(--text2)] sm:text-base">
            College Connect gives students one polished place to talk, share, solve, and stay aligned without the usual campus chaos.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={onSignup}
              className="w-full rounded-full bg-[linear-gradient(135deg,var(--brand),var(--brand3))] px-7 py-4 text-base font-semibold text-white shadow-[0_18px_40px_rgba(79,70,229,0.36)] transition sm:w-auto"
            >
              Join your campus &rarr;
            </motion.button>
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={onExplore}
              className="w-full rounded-full border border-[var(--border)] bg-[rgba(8,11,22,0.72)] px-7 py-4 text-base font-semibold text-[var(--text)] shadow-[0_14px_34px_rgba(0,0,0,0.22)] transition hover:border-white/10 hover:bg-white/5 sm:w-auto"
            >
              Explore features
            </motion.button>
          </div>

          <p className="mt-6 text-sm text-[var(--text3)]">Free for students · No credit card needed</p>
        </div>
      </motion.div>
    </section>
  )
}

function Footer({
  onAdminLogin,
}: {
  onAdminLogin: () => void
}) {
  const links = [
    { label: 'Privacy', href: '#' },
    { label: 'Terms', href: '#' },
    { label: 'Contact', href: '#' },
  ]

  return (
    <footer className="relative z-10 border-t border-[var(--border)] px-8 py-10">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[linear-gradient(135deg,var(--brand),var(--brand3))] text-sm font-black text-white shadow-[0_12px_28px_rgba(79,70,229,0.28)]">
            CC
          </div>
          <span className="text-sm font-bold tracking-[-0.02em] text-[var(--text)]">College Connect</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm text-[var(--text3)] transition-colors duration-300 hover:text-[var(--text)]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onAdminLogin}
            className="text-sm text-[var(--text3)] transition-colors duration-300 hover:text-[var(--text)]"
          >
            Admin Login
          </button>
        </div>

        <div className="text-sm text-[var(--text3)]">© 2026 College Connect</div>
      </div>
    </footer>
  )
}

export default function PublicHomepage({
  stats,
  announcements = [],
  branches = [],
  years = [],
  onLogin,
  onSignup,
  onAdminLogin,
}: PublicHomepageProps) {
  const heroRef = useRef<HTMLElement | null>(null)
  const statsRef = useRef<HTMLDivElement | null>(null)
  const cardsRef = useRef<HTMLDivElement | null>(null)
  const finePrintRef = useRef<HTMLParagraphElement | null>(null)
  const ctaRef = useRef<HTMLElement | null>(null)

  const branchLabel = branches[0] ? `${branches[0].code} community live` : 'Campus communities going live'
  const noteCount = stats?.notesShared ?? 0
  const solvedCount = stats?.doubtsSolved ?? 0
  const onlineNow = stats?.onlineNow ?? 0
  const colleges = stats?.colleges ?? 0
  const students = stats?.students ?? 0
  const acceptedAnswers = stats?.acceptedAnswers ?? 0
  const latestAnnouncement = announcements[0]
  const latestYear = years.at(-1)?.label ?? 'Final Year'

  const statItems: StatItem[] = [
    { label: 'Students', value: students, suffix: '+' },
    { label: 'Notes shared', value: noteCount, suffix: '+' },
    { label: 'Doubts solved', value: solvedCount, suffix: '+' },
    { label: 'Colleges', value: colleges, suffix: '+' },
  ]

  const notesCard: FloatingCardItem = {
    title: 'Notes upload card',
    body: latestAnnouncement?.title || 'Database systems notes are trending across campus communities.',
    meta: `${noteCount.toLocaleString()} study resources indexed`,
    accent: 'linear-gradient(135deg, rgba(99,102,241,0.95), rgba(129,140,248,0.45))',
    badge: 'Upload',
  }

  const solvedCard: FloatingCardItem = {
    title: 'Doubt solved card',
    body: `${Math.max(acceptedAnswers, solvedCount).toLocaleString()} questions resolved with peer-backed answers.`,
    meta: 'Fast replies from your branch and year',
    accent: 'linear-gradient(135deg, rgba(16,185,129,0.95), rgba(99,102,241,0.35))',
    badge: 'Solved',
  }

  const chatCard: FloatingCardItem = {
    title: 'Chat preview card',
    body: `${branchLabel} for ${latestYear}. Ask, reply, and share in real time.`,
    meta: `${onlineNow.toLocaleString()} connected right now`,
    accent: 'linear-gradient(135deg, rgba(34,211,238,0.92), rgba(99,102,241,0.36))',
    badge: 'Live chat',
  }

  const leaderboardCard: FloatingCardItem = {
    title: 'Leaderboard card',
    body: 'Top contributors climb faster when they share notes and solve doubts together.',
    meta: `${students.toLocaleString()} students building reputation`,
    accent: 'linear-gradient(135deg, rgba(129,140,248,0.92), rgba(79,70,229,0.4))',
    badge: '#1',
  }

  const floatingCards = [notesCard, solvedCard, chatCard, leaderboardCard]

  const navLinks = [
    { label: 'Home', active: true, action: () => heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) },
    { label: 'Features', active: false, action: () => cardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { label: 'Community', active: false, action: () => statsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { label: 'About', active: false, action: () => ctaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
  ]

  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)]"
      style={{
        ['--bg' as string]: '#080b16',
        ['--bg2' as string]: '#0e1120',
        ['--bg3' as string]: '#141828',
        ['--text' as string]: '#eef0ff',
        ['--text2' as string]: '#8891b8',
        ['--text3' as string]: '#4d5580',
        ['--brand' as string]: '#6366f1',
        ['--brand2' as string]: '#818cf8',
        ['--brand3' as string]: '#4f46e5',
        ['--green' as string]: '#10b981',
        ['--amber' as string]: '#f59e0b',
        ['--pink' as string]: '#ec4899',
        ['--cyan' as string]: '#06b6d4',
        ['--violet' as string]: '#8b5cf6',
        ['--border' as string]: '#1e2438',
      }}
    >
      <style>{`
        html {
          scroll-behavior: smooth;
        }

        @keyframes cc-float {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -16px, 0); }
        }

        @keyframes cc-ping {
          0% { transform: scale(1); opacity: 0.75; }
          75%, 100% { transform: scale(2.5); opacity: 0; }
        }

        @keyframes cc-glow-ring {
          0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.22); }
          50% { box-shadow: 0 0 0 15px rgba(99, 102, 241, 0); }
        }

        @keyframes scroll-x {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        @keyframes typing-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
          40% { transform: translateY(-5px); opacity: 1; }
        }

        .ticker-track {
          animation: scroll-x 32s linear infinite;
        }

        .typing-dot {
          animation: typing-bounce 1.25s ease-in-out infinite;
        }

        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_32%),radial-gradient(circle_at_20%_80%,rgba(129,140,248,0.08),transparent_30%),linear-gradient(180deg,var(--bg),var(--bg2)_52%,var(--bg))]" />
      <ParticleCanvas />
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(rgba(129,140,248,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.045) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.92), rgba(0,0,0,0.3) 72%, transparent)',
        }}
      />
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <motion.div
          animate={{ x: [0, 28, 0], y: [0, -22, 0] }}
          transition={{ duration: 14, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
          className="absolute -left-20 top-20 h-[320px] w-[320px] rounded-full opacity-20 blur-[88px]"
          style={{ background: 'rgba(99,102,241,0.9)' }}
        />
        <motion.div
          animate={{ x: [0, -24, 0], y: [0, 18, 0] }}
          transition={{ duration: 16, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut', delay: 0.6 }}
          className="absolute right-[8%] top-[18%] h-[340px] w-[340px] rounded-full opacity-16 blur-[90px]"
          style={{ background: 'rgba(129,140,248,0.85)' }}
        />
        <motion.div
          animate={{ x: [0, 18, 0], y: [0, -26, 0] }}
          transition={{ duration: 18, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut', delay: 1.2 }}
          className="absolute bottom-[10%] left-[18%] h-[280px] w-[280px] rounded-full opacity-14 blur-[84px]"
          style={{ background: 'rgba(34,211,238,0.72)' }}
        />
      </div>

      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(8,11,22,0.8)] backdrop-blur-2xl lg:fixed lg:left-0 lg:right-0">
        <div className="mx-auto flex min-h-20 w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:h-20 lg:flex-nowrap lg:gap-6 lg:px-8 lg:py-0">
          <button
            type="button"
            onClick={() => heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="flex items-center gap-3 text-left"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--brand)] shadow-[0_12px_24px_rgba(99,102,241,0.32)]">
              <div className="absolute inset-0 rounded-[10px]" style={{ animation: 'cc-glow-ring 2.8s ease-in-out infinite' }} />
              <span className="text-sm font-black text-white">CC</span>
            </div>
            <span className="text-base font-extrabold tracking-[-0.03em] text-[var(--text)] sm:text-lg">
              College Connect
            </span>
          </button>

          <nav className="hidden items-center gap-2 rounded-full border border-white/5 bg-[rgba(20,24,40,0.68)] p-1 lg:flex">
            {navLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={link.action}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${
                  link.active
                    ? 'bg-[var(--bg3)] text-[var(--text)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]'
                    : 'text-[var(--text2)] hover:bg-white/5 hover:text-[var(--text)]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-[rgba(16,185,129,0.22)] bg-[rgba(16,185,129,0.09)] px-3 py-2 text-xs font-semibold text-[var(--text)] sm:flex">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute h-2.5 w-2.5 rounded-full bg-[var(--green)]" />
                <span className="absolute h-2.5 w-2.5 rounded-full bg-[var(--green)]" style={{ animation: 'cc-ping 1.9s cubic-bezier(0,0,0.2,1) infinite' }} />
              </span>
              <span>{onlineNow.toLocaleString()} online now</span>
            </div>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onAdminLogin}
              className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-white/15 hover:bg-white/8 lg:inline-flex"
            >
              Admin login
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onLogin}
              className="hidden rounded-full border border-transparent px-4 py-2.5 text-sm font-semibold text-[var(--text2)] transition hover:border-white/10 hover:bg-white/5 hover:text-[var(--text)] sm:inline-flex"
            >
              Log in
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onSignup}
              className="rounded-full bg-[linear-gradient(135deg,var(--brand),var(--brand3))] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(79,70,229,0.35)] transition hover:shadow-[0_18px_36px_rgba(79,70,229,0.45)] sm:px-5"
            >
              Join Campus &rarr;
            </motion.button>
          </div>

          <div className="flex w-full items-center justify-between gap-3 lg:hidden">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(16,185,129,0.22)] bg-[rgba(16,185,129,0.09)] px-3 py-2 text-[11px] font-semibold text-[var(--text)]">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute h-2.5 w-2.5 rounded-full bg-[var(--green)]" />
                <span className="absolute h-2.5 w-2.5 rounded-full bg-[var(--green)]" style={{ animation: 'cc-ping 1.9s cubic-bezier(0,0,0.2,1) infinite' }} />
              </span>
              <span>{onlineNow.toLocaleString()} online now</span>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onAdminLogin}
                className="rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-semibold text-[var(--text)]"
              >
                Admin
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onLogin}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-[var(--text)]"
              >
                Log in
              </motion.button>
            </div>
          </div>

          <div className="-mx-1 flex w-full gap-2 overflow-x-auto px-1 pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={link.action}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  link.active
                    ? 'bg-[var(--bg3)] text-[var(--text)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]'
                    : 'border border-white/5 bg-[rgba(20,24,40,0.68)] text-[var(--text2)]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="lg:pt-20">
        <section
          id="home"
          ref={heroRef}
          className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8"
        >
          <div className="relative z-10 mx-auto flex w-full max-w-[1280px] items-center justify-center">
            <div className="relative w-full max-w-[860px] text-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-3 rounded-full border border-[rgba(99,102,241,0.26)] bg-[rgba(99,102,241,0.1)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand2)] sm:px-4 sm:text-xs"
              >
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  <span className="absolute h-2.5 w-2.5 rounded-full bg-[var(--green)]" />
                  <span className="absolute h-2.5 w-2.5 rounded-full bg-[var(--green)]" style={{ animation: 'cc-ping 2s cubic-bezier(0,0,0.2,1) infinite' }} />
                </span>
                <span>YOUR CAMPUS COMMUNITY PLATFORM</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.82, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 text-[clamp(2.9rem,11vw,7.6rem)] font-black leading-[0.95] tracking-[-0.07em] sm:mt-7"
              >
                <span className="block text-[var(--text)]">Built for the campus</span>
                <span className="block bg-[linear-gradient(135deg,var(--brand2),#9aa7ff_28%,#9ee7ff_72%,var(--brand))] bg-clip-text text-transparent">
                  conversations that move faster
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.78, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-5 max-w-[580px] text-sm leading-7 text-[var(--text2)] sm:mt-6 sm:text-lg"
              >
                College Connect brings announcements, year-based chat, shared notes, doubt solving, and contribution
                loops into one polished student experience that feels live from the moment you land.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4"
              >
                <motion.button
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  type="button"
                  onClick={onSignup}
                  className="w-full rounded-full bg-[linear-gradient(135deg,var(--brand),var(--brand3))] px-6 py-4 text-base font-semibold text-white shadow-[0_18px_40px_rgba(79,70,229,0.4)] transition sm:w-auto sm:px-7"
                >
                  Join your campus &rarr;
                </motion.button>
                <motion.button
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  type="button"
                  onClick={() => statsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="w-full rounded-full border border-[var(--border)] bg-[rgba(20,24,40,0.72)] px-6 py-4 text-base font-semibold text-[var(--text)] shadow-[0_12px_30px_rgba(0,0,0,0.22)] transition hover:border-white/10 hover:bg-white/5 sm:w-auto sm:px-7"
                >
                  See how it works
                </motion.button>
              </motion.div>

              <motion.p
                ref={finePrintRef}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-5 max-w-[540px] text-sm text-[var(--text3)]"
              >
                Free for students. Built for mobile and desktop. Public stats are live from the current platform data.
              </motion.p>

              <MobileCardRail cards={floatingCards} />

              <motion.div
                ref={statsRef}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 rounded-[30px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(20,24,40,0.72),rgba(14,17,32,0.52))] px-5 py-6 shadow-[0_24px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:mt-12 sm:px-8 sm:py-7"
              >
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-7">
                  {statItems.map((item) => (
                    <CountUpStat key={item.label} {...item} />
                  ))}
                </div>
              </motion.div>

            </div>
          </div>

          <FloatingCards
            notesCard={notesCard}
            solvedCard={solvedCard}
            chatCard={chatCard}
            leaderboardCard={leaderboardCard}
          />
        </section>

        <TickerStrip />
        <BentoFeatureGrid sectionRef={cardsRef} />
        <TestimonialsSection />
        <CTASection
          onSignup={onSignup}
          onExplore={() => cardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          sectionRef={ctaRef}
        />
      </main>
      <Footer onAdminLogin={onAdminLogin} />
    </div>
  )
}
