import {
  BarChart3,
  Bell,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

import { initials } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'

const desktopNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/announcements', label: 'Announcements', icon: Bell },
  { to: '/admin/branches', label: 'Branches', icon: GraduationCap },
  { to: '/admin/years', label: 'Academic Years', icon: Trophy },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

const mobileNav = [
  { to: '/admin', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/announcements', label: 'News', icon: Bell },
  { to: '/admin/branches', label: 'Branches', icon: GraduationCap },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

const titles: Record<string, string> = {
  '/admin': 'Admin Overview',
  '/admin/students': 'Student Management',
  '/admin/announcements': 'Announcements',
  '/admin/branches': 'Branches',
  '/admin/years': 'Academic Years',
  '/admin/settings': 'Settings',
}

export function AdminShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const title = titles[location.pathname] || 'Super Admin'

  const handleLogout = () => {
    clearAuth()
    navigate('/login', { replace: true })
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
        ['--red' as string]: '#f43f5e',
        ['--border' as string]: '#1e2438',
      }}
    >
      <div className="relative min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.12),transparent_34%),linear-gradient(180deg,var(--bg),#0a0f1b_45%,var(--bg))]">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(rgba(129,140,248,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px', maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95), rgba(0,0,0,0.38) 70%, transparent)' }} />

        <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
          {/* Desktop Sidebar */}
          <aside className="hidden w-[260px] shrink-0 border-r border-[var(--border)] bg-[linear-gradient(180deg,rgba(14,17,32,0.98),rgba(20,24,40,0.96))] px-4 py-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:self-start lg:overflow-y-auto">
            {/* Logo */}
            <div className="mb-8 flex items-center gap-3 px-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--brand),#4f46e5)] text-sm font-black text-white shadow-[0_16px_32px_rgba(79,70,229,0.35)]">
                CC
              </div>
              <div>
                <div className="text-sm font-black tracking-[-0.03em] text-[var(--text)]">College Connect</div>
                <div className="text-xs text-[var(--text3)]">Super Admin</div>
              </div>
            </div>

            {/* Admin Badge */}
            <div className="mb-6 rounded-2xl border border-white/5 bg-[rgba(99,102,241,0.12)] p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
                  <BarChart3 size={16} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">Admin Panel</div>
                  <div className="text-xs text-[var(--text3)]">Platform management</div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="grid gap-1">
              {desktopNav.map((item) => (
                <DesktopNavLink key={item.to} {...item} />
              ))}
            </nav>

            {/* User Card with Logout */}
            <div className="mt-auto rounded-[20px] border border-white/5 bg-[rgba(8,11,22,0.76)] p-4 shadow-[0_20px_40px_rgba(0,0,0,0.18)]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--bg4)] text-sm font-black text-[var(--text)]">
                  {initials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--text)]">{user?.name || 'Admin'}</div>
                  <div className="truncate text-xs text-[var(--text3)]">{user?.email || 'admin@collegeconnect.app'}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[rgba(239,68,68,0.15)] text-red-400 transition hover:bg-[rgba(239,68,68,0.25)]"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex min-h-screen min-w-0 flex-1 flex-col">
            {/* Header */}
            <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[rgba(8,11,22,0.82)] backdrop-blur-2xl">
              <div className="hidden items-center gap-5 px-6 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] xl:px-8">
                <div className="flex items-center gap-4">
                  <h1 className="text-lg font-bold text-[var(--text)]">{title}</h1>
                  <span className="rounded-full bg-[var(--bg4)] px-3 py-1 text-xs font-medium text-[var(--text2)]">Super Admin</span>
                </div>

                <div className="flex items-center gap-3">
                  <label className="relative flex w-[280px] items-center">
                    <Search size={16} className="pointer-events-none absolute left-4 text-[var(--text3)]" />
                    <input
                      className="h-11 w-full rounded-xl border border-white/6 bg-[rgba(20,24,40,0.9)] pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[rgba(99,102,241,0.45)] focus:bg-[rgba(20,24,40,0.98)]"
                      placeholder="Search students, branches..."
                    />
                  </label>
                  <button
                    onClick={handleLogout}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[rgba(239,68,68,0.15)] text-red-400 transition hover:bg-[rgba(239,68,68,0.25)]"
                    title="Logout"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </div>

              {/* Mobile Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMobileMenuOpen(true)}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/6 bg-[rgba(20,24,40,0.86)] text-[var(--text)]"
                  >
                    <Menu size={18} />
                  </button>
                  <div>
                    <div className="text-sm font-bold text-[var(--text)]">{title}</div>
                    <div className="text-xs text-[var(--text3)]">Super Admin</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-[rgba(239,68,68,0.15)] text-red-400"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </header>

            {/* Page Content */}
            <main className="min-h-0 flex-1 px-4 pb-24 pt-4 sm:px-5 sm:pt-5 lg:px-6 lg:pb-6 xl:px-8">
              <div className="mx-auto w-full max-w-[1400px]">
                <Outlet />
              </div>
            </main>
          </div>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[rgba(8,11,22,0.92)] px-2 py-2 backdrop-blur-2xl lg:hidden">
          <div className="grid grid-cols-5 gap-1">
            {mobileNav.map((item) => (
              <MobileNavLink key={item.to} {...item} />
            ))}
          </div>
        </nav>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed left-0 top-0 z-50 h-full w-[280px] border-r border-[var(--border)] bg-[var(--bg2)] p-4 lg:hidden"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--brand),#4f46e5)] text-sm font-black text-white">
                      CC
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[var(--text)]">College Connect</div>
                      <div className="text-xs text-[var(--text3)]">Super Admin</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/6 text-[var(--text2)]"
                  >
                    <X size={18} />
                  </button>
                </div>
                <nav className="grid gap-1">
                  {desktopNav.map((item) => (
                    <MobileMenuLink key={item.to} {...item} onClick={() => setMobileMenuOpen(false)} />
                  ))}
                </nav>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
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
  icon: typeof LayoutDashboard
  end?: boolean
}) {
  return (
    <NavLink to={to} end={end} className="group">
      {({ isActive }) => (
        <div
          className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-all duration-200 ${
            isActive
              ? 'bg-[var(--bg4)] text-[var(--text)]'
              : 'text-[var(--text2)] hover:bg-[rgba(26,31,48,0.62)] hover:text-[var(--text)]'
          }`}
        >
          <span className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[var(--brand)] transition-opacity ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}`} />
          <Icon size={18} className={isActive ? 'text-[var(--brand)]' : ''} />
          <span>{label}</span>
          {isActive && <ChevronRight size={14} className="ml-auto text-[var(--text3)]" />}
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
  icon: typeof LayoutDashboard
  end?: boolean
}) {
  return (
    <NavLink to={to} end={end} className="group">
      {({ isActive }) => (
        <div
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition ${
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

function MobileMenuLink({
  to,
  label,
  icon: Icon,
  end,
  onClick,
}: {
  to: string
  label: string
  icon: typeof LayoutDashboard
  end?: boolean
  onClick?: () => void
}) {
  return (
    <NavLink to={to} end={end} onClick={onClick} className="group">
      {({ isActive }) => (
        <div
          className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-all duration-200 ${
            isActive
              ? 'bg-[var(--bg4)] text-[var(--text)]'
              : 'text-[var(--text2)] hover:bg-[rgba(26,31,48,0.62)] hover:text-[var(--text)]'
          }`}
        >
          <Icon size={18} className={isActive ? 'text-[var(--brand)]' : ''} />
          <span>{label}</span>
          {isActive && <ChevronRight size={14} className="ml-auto text-[var(--text3)]" />}
        </div>
      )}
    </NavLink>
  )
}
