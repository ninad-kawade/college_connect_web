import {
  BookOpen,
  ChevronRight,
  House,
  LayoutGrid,
  LogOut,
  MessageSquareText,
  Search,
  Trophy,
  UserRound,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'

import { initials, sectionLabel } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'

const desktopNav = [
  { to: '/student/feed', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/student/chat', label: 'Chat', icon: MessageSquareText },
  { to: '/student/notes', label: 'Study Materials', icon: BookOpen },
  { to: '/student/doubts', label: 'Q&A', icon: House },
  { to: '/student/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/student/profile', label: 'Profile', icon: UserRound },
]

const mobileNav = [
  { to: '/student/feed', label: 'Home', icon: House, end: true },
  { to: '/student/chat', label: 'Chat', icon: MessageSquareText },
  { to: '/student/notes', label: 'Notes', icon: BookOpen },
  { to: '/student/doubts', label: 'Doubts', icon: ChevronRight },
  { to: '/student/profile', label: 'Profile', icon: UserRound },
]

const titles: Record<string, string> = {
  '/student/feed': 'Activity Feed',
  '/student/chat': 'Section Chat',
  '/student/notes': 'Study Materials',
  '/student/doubts': 'Doubts & Answers',
  '/student/leaderboard': 'Leaderboard',
  '/student/profile': 'Profile',
}

export function StudentShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const title = titles[location.pathname] || 'College Connect'

  const handleLogoutConfirm = () => {
    clearAuth()
    setShowLogoutConfirm(false)
    navigate('/login', { replace: true })
  }

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true)
  }

  return (
    <div
      className="min-h-screen bg-[var(--bg)] text-[var(--text)]"
      style={{
        ['--bg' as string]: '#080b16',
        ['--bg2' as string]: '#0e1120',
        ['--bg3' as string]: '#141828',
        ['--bg4' as string]: '#1a1f30',
        ['--text' as string]: '#eef0ff',
        ['--text2' as string]: '#8891b8',
        ['--text3' as string]: '#4d5580',
        ['--brand' as string]: '#6366f1',
        ['--green' as string]: '#10b981',
        ['--border' as string]: '#1e2438',
      }}
    >
      <div className="relative min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.12),transparent_34%),linear-gradient(180deg,var(--bg),#0a0f1b_45%,var(--bg))]">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(rgba(129,140,248,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px', maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95), rgba(0,0,0,0.38) 70%, transparent)' }} />

        <div className="relative mx-auto flex min-h-screen max-w-[1540px] lg:h-screen lg:overflow-hidden">
          <aside className="hidden w-[240px] shrink-0 border-r border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.98),rgba(20,24,40,0.96))] px-4 py-5 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
            <div className="mb-8 flex items-center gap-3 px-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--brand),#4f46e5)] text-sm font-black text-white shadow-[0_16px_32px_rgba(79,70,229,0.35)]">
                CC
              </div>
              <div>
                <div className="text-sm font-black tracking-[-0.03em] text-[var(--text)]">College Connect</div>
                <div className="text-xs text-[var(--text3)]">Student Workspace</div>
              </div>
            </div>

            <div className="mb-6 rounded-2xl border border-white/5 bg-[rgba(8,11,22,0.72)] p-3">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">Section identity</div>
              <div className="mt-2 text-sm font-semibold text-[var(--text)]">{sectionLabel(user)}</div>
              <div className="mt-1 text-xs text-[var(--text2)]">Your campus community feed starts here.</div>
            </div>

            <nav className="grid gap-1.5">
              {desktopNav.map((item) => (
                <DesktopNavLink key={item.to} {...item} />
              ))}
            </nav>

            <div className="mt-auto rounded-[20px] border border-white/5 bg-[rgba(8,11,22,0.76)] p-4 shadow-[0_20px_40px_rgba(0,0,0,0.18)]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg4)] text-sm font-black text-[var(--text)]">
                  {initials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--text)]">{user?.name || 'Student'}</div>
                  <div className="truncate text-xs text-[var(--text3)]">{user?.email || 'student@collegeconnect.app'}</div>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:h-screen">
            <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[rgba(8,11,22,0.82)] backdrop-blur-2xl">
              <div className="hidden items-center gap-5 px-6 py-4 lg:grid lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto] xl:px-8">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text3)]">Section</div>
                  <div className="mt-1 truncate text-sm font-semibold text-[var(--text)]">{sectionLabel(user)}</div>
                </div>

                <label className="relative mx-auto flex w-full max-w-[520px] items-center">
                  <Search size={16} className="pointer-events-none absolute left-4 text-[var(--text3)]" />
                  <input
                    className="h-12 w-full rounded-full border border-white/6 bg-[rgba(20,24,40,0.9)] pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[rgba(99,102,241,0.45)] focus:bg-[rgba(20,24,40,0.98)]"
                    placeholder="Search notes, doubts, announcements"
                  />
                </label>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-[var(--text)]">{title}</div>
                    <div className="text-xs text-[var(--text3)]">College Connect student app</div>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/6 bg-[var(--bg4)] text-sm font-black text-[var(--text)]">
                    {initials(user?.name)}
                  </div>
                  <button
                    onClick={handleLogoutClick}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-[rgba(239,68,68,0.15)] text-red-400 transition hover:bg-[rgba(239,68,68,0.25)]"
                    title="Logout"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--text)]">{sectionLabel(user)}</div>
                  <div className="truncate text-xs text-[var(--text3)]">{title}</div>
                </div>
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/6 bg-[rgba(20,24,40,0.86)] text-[var(--text)] transition hover:-translate-y-0.5 hover:border-[rgba(99,102,241,0.35)]"
                >
                  <Search size={17} />
                </button>
              </div>
            </header>

            <main className="min-h-0 flex-1 px-4 pb-24 pt-4 sm:px-5 sm:pt-5 lg:overflow-y-auto lg:px-6 lg:pb-6 xl:px-8">
              <div className="mx-auto w-full max-w-[1220px]">
                <Outlet />
              </div>
            </main>
          </div>
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[rgba(8,11,22,0.92)] px-2 py-2 backdrop-blur-2xl lg:hidden">
          <div className="grid grid-cols-5 gap-1">
            {mobileNav.map((item) => (
              <MobileNavLink key={item.to} {...item} />
            ))}
          </div>
        </nav>

        {/* Logout Confirmation Modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="rounded-2xl border border-white/10 bg-[var(--bg3)] p-6 shadow-[0_20px_40px_rgba(0,0,0,0.4)] max-w-sm">
              <h3 className="text-lg font-semibold text-[var(--text)]">Confirm Logout</h3>
              <p className="mt-2 text-sm text-[var(--text2)]">Are you sure you want to logout? You'll need to login again to access your account.</p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 rounded-xl border border-white/10 bg-[var(--bg4)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--bg3)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogoutConfirm}
                  className="flex-1 rounded-xl bg-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/30"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function DesktopNavLink({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string
  label: string
  icon: typeof House
  end?: boolean
}) {
  return (
    <NavLink to={to} end={end} className="group">
      {({ isActive }) => (
        <div
          className={`relative flex min-h-12 items-center gap-3 rounded-2xl px-4 text-sm font-semibold transition-all duration-300 ${
            isActive
              ? 'bg-[var(--bg4)] text-[var(--text)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]'
              : 'text-[var(--text2)] hover:bg-[rgba(26,31,48,0.62)] hover:text-[var(--text)]'
          }`}
        >
          <span className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[var(--brand)] transition-opacity ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}`} />
          <Icon size={18} />
          <span>{label}</span>
        </div>
      )}
    </NavLink>
  )
}

function MobileNavLink({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string
  label: string
  icon: typeof House
  end?: boolean
}) {
  return (
    <NavLink to={to} end={end} className="group">
      {({ isActive }) => (
        <div
          className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition ${
            isActive ? 'bg-[rgba(99,102,241,0.16)] text-[var(--text)]' : 'text-[var(--text3)]'
          }`}
        >
          <Icon size={18} />
          <span>{label}</span>
        </div>
      )}
    </NavLink>
  )
}

export function StudentShellSection({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 lg:gap-5">{children}</div>
}
