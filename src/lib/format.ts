import { formatDistanceToNow } from 'date-fns'

import type { User } from '../types'

export const initials = (name?: string) =>
  (name || 'CC')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export const sectionLabel = (user?: User | null) => {
  if (!user) return 'College Connect'
  if (user.role === 'alumni') return 'Alumni'
  if (!user.branch || !user.currentYear) return 'Section pending'
  return `${user.branch.code} - ${user.currentYear}${ordinal(user.currentYear)} Year`
}

export const timeAgo = (value?: string) => {
  if (!value) return 'just now'
  return formatDistanceToNow(new Date(value), { addSuffix: true })
}

export const assetUrl = (path?: string) => {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000'}${path}`
}

const ordinal = (value: number) => {
  if (value === 1) return 'st'
  if (value === 2) return 'nd'
  if (value === 3) return 'rd'
  return 'th'
}
