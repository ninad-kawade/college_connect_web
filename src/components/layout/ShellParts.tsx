import {
  Bell,
  BookOpen,
  Home,
  type LucideIcon,
  LogOut,
  MessageCircle,
  Moon,
  Search,
  Settings,
  Sun,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'

import { authApi } from '../../api/endpoints'
import { initials, sectionLabel } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'
import { useThemeStore } from '../../stores/themeStore'

export const studentNav = [
  { to: '/student/feed', label: 'Home', icon: Home, end: true },
  { to: '/student/chat', label: 'Chat', icon: MessageCircle },
  { to: '/student/notes', label: 'Notes', icon: BookOpen },
  { to: '/student/doubts', label: 'Doubts', icon: Bell },
  { to: '/student/profile', label: 'Profile', icon: UserRound },
]

export const studentDesktopNav = [
  ...studentNav.slice(0, 4),
  { to: '/student/leaderboard', label: 'Leaderboard', icon: Trophy },
  studentNav[4],
]

export const adminMobileNav = [
  { to: '/admin', label: 'Overview', icon: Home, end: true },
  { to: '/admin/students', label: 'Users', icon: Users },
  { to: '/admin/announcements', label: 'Announcements', icon: MessageCircle },
  { to: '/admin/branches', label: 'Config', icon: Settings },
  { to: '/admin/profile', label: 'Profile', icon: UserRound },
]

export const adminDesktopNav = [
  { to: '/admin', label: 'Overview', icon: Home, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/announcements', label: 'Announcements', icon: MessageCircle },
  { to: '/admin/branches', label: 'Branches', icon: Settings },
  { to: '/admin/years', label: 'Academic Years', icon: BookOpen },
  { to: '/admin/profile', label: 'Profile / Settings', icon: UserRound },
]

type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export function Sidebar({ nav, title }: { nav: NavItem[]; title: string }) {
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <span className="brand-mark">CC</span>
        <div>
          <strong>College Connect</strong>
          <div className="muted" style={{ fontSize: '.82rem' }}>
            {title}
          </div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {nav.map((item) => (
          <NavLink className="nav-link" end={item.end} key={item.to} to={item.to}>
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div style={{ marginTop: 'auto' }}>
        <UserBlock />
      </div>
    </aside>
  )
}

export function Topbar({ title }: { title: string }) {
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const user = useAuthStore((state) => state.user)

  return (
    <header className="topbar">
      <div className="topbar-title">
        <h1>{title}</h1>
        <div className="muted">{sectionLabel(user)}</div>
      </div>
      <div className="row">
        <label className="global-search">
          <span className="label" style={{ display: 'none' }}>
            Search
          </span>
          <span style={{ position: 'relative', display: 'block' }}>
            <Search size={16} style={{ left: 12, position: 'absolute', top: 13 }} />
            <input className="field" placeholder="Search notes, doubts, announcements" style={{ paddingLeft: 38 }} />
          </span>
        </label>
        <button className="btn btn-secondary" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  )
}

export function MobileChrome({ nav, title }: { nav: NavItem[]; title: string }) {
  const user = useAuthStore((state) => state.user)
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)

  return (
    <>
      <header className="mobile-appbar">
        <div>
          <strong>{title}</strong>
          <div className="muted" style={{ fontSize: '.78rem' }}>
            {sectionLabel(user)}
          </div>
        </div>
        <button className="btn btn-secondary" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </header>
      <nav className="bottom-nav">
        {nav.map((item) => (
          <NavLink end={item.end} key={item.to} to={item.to}>
            <item.icon size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

function UserBlock() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const logout = async () => {
    await authApi.logout().catch(() => undefined)
    clearAuth()
    navigate('/')
  }

  return (
    <div className="feed-card">
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <span className="avatar">{initials(user?.name)}</span>
        <div style={{ minWidth: 0 }}>
          <strong>{user?.name}</strong>
          <div className="muted" style={{ fontSize: '.78rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.email}
          </div>
        </div>
      </div>
      <button className="btn btn-secondary" onClick={logout} style={{ marginTop: '.8rem', width: '100%' }}>
        <LogOut size={16} /> Logout
      </button>
    </div>
  )
}
