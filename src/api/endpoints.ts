import type {
  AcademicYear,
  Announcement,
  Answer,
  Branch,
  LeaderboardEntry,
  Material,
  Message,
  PublicHomepageStats,
  Question,
  User,
} from '../types'
import { apiFetch } from './client'

const queryString = (params: Record<string, string | number | boolean | undefined | null>) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })
  const value = query.toString()
  return value ? `?${value}` : ''
}

export type AuthResponse = {
  user: User
  token: string
}

export const authApi = {
  me: () => apiFetch<User>('/auth/me'),
  login: (body: { email: string; password: string }) =>
    apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body: { email: string; password: string }) =>
    apiFetch<AuthResponse>('/auth/admin/login', { method: 'POST', body: JSON.stringify(body) }),
  signup: (body: { name: string; email: string; password: string; branchId: string; year: number }) =>
    apiFetch<AuthResponse>('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
}

export const publicApi = {
  announcements: () => apiFetch<Announcement[]>('/public/announcements'),
  branches: () => apiFetch<Branch[]>('/public/branches'),
  academicYears: () => apiFetch<AcademicYear[]>('/public/academic-years'),
  homepageStats: () => apiFetch<PublicHomepageStats>('/public/homepage-stats'),
}

export const studentApi = {
  dashboard: () =>
    apiFetch<{
      profile: User
      stats: Record<string, number>
      recentMaterials: Material[]
    }>('/users/dashboard'),
  profile: () => apiFetch<User>('/users/profile'),
  updateProfile: (body: Pick<User, 'name' | 'bio' | 'profileImage'>) =>
    apiFetch<User>('/users/profile', { method: 'PUT', body: JSON.stringify(body) }),
  uploadPhoto: (file: File) => {
    const formData = new FormData()
    formData.append('photo', file)
    return apiFetch<User>('/users/profile/photo', { method: 'PUT', body: formData, formData: true })
  },
}

export const announcementsApi = {
  list: (params = '') => apiFetch<Announcement[]>(`/announcements${params}`),
  create: (body: Partial<Announcement> & { branchId?: string }) =>
    apiFetch<Announcement>('/announcements', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Announcement> & { branchId?: string }) =>
    apiFetch<Announcement>(`/announcements/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id: string) => apiFetch(`/announcements/${id}`, { method: 'DELETE' }),
}

export const materialsApi = {
  list: (params: { branchId?: string; year?: number; subject?: string } = {}) =>
    apiFetch<Material[]>(`/materials${queryString(params)}`),
  create: (formData: FormData) =>
    apiFetch<Material>('/materials', { method: 'POST', body: formData, formData: true }),
  remove: (id: string) => apiFetch(`/materials/${id}`, { method: 'DELETE' }),
}

export const questionsApi = {
  list: (params: { branchId?: string; year?: number; resolved?: boolean } = {}) =>
    apiFetch<Question[]>(`/questions${queryString(params)}`),
  detail: (id: string) => apiFetch<{ question: Question; answers: Answer[] }>(`/questions/${id}`),
  create: (body: { title: string; description: string; branchId: string; year: number; tags: string[] }) =>
    apiFetch<Question>('/questions', { method: 'POST', body: JSON.stringify(body) }),
  answer: (questionId: string, content: string) =>
    apiFetch<Answer>(`/questions/${questionId}/answers`, { method: 'POST', body: JSON.stringify({ content }) }),
  upvote: (answerId: string) => apiFetch<Answer>(`/answers/${answerId}/upvote`, { method: 'PATCH' }),
  accept: (answerId: string) => apiFetch<Answer>(`/answers/${answerId}/accept`, { method: 'PATCH' }),
}

export const chatApi = {
  messages: (branchId: string, year: number) => apiFetch<Message[]>(`/chat/messages?branchId=${branchId}&year=${year}`),
  send: (body: { branchId: string; year: number; content: string }) =>
    apiFetch<Message>('/chat/messages', { method: 'POST', body: JSON.stringify(body) }),
}

export const leaderboardApi = {
  list: (params: { scope: 'global' | 'section'; period?: 'weekly' | 'monthly' | 'all-time' }) =>
    apiFetch<LeaderboardEntry[]>(`/leaderboard${queryString(params)}`),
}

export const adminApi = {
  overview: () =>
    apiFetch<{
      totals: { students: number; branches: number; academicYears: number; announcements: number }
      latestSignups: User[]
      recentAnnouncements: Announcement[]
      activity: { materials: number; questions: number; messages: number }
    }>('/admin/overview'),
  users: (params = '') => apiFetch<User[]>(`/admin/users${params}`),
  updateUserSection: (userId: string, body: { branchId: string; currentYear: number }) =>
    apiFetch<User>(`/admin/users/${userId}/section`, { method: 'PUT', body: JSON.stringify(body) }),
  updateUserStatus: (userId: string, status: string) =>
    apiFetch<User>(`/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  branches: () => apiFetch<Branch[]>('/admin/branches'),
  createBranch: (body: { name: string; code: string; totalYears: number }) =>
    apiFetch<Branch>('/admin/branches', { method: 'POST', body: JSON.stringify(body) }),
  updateBranch: (branchId: string, body: Partial<Pick<Branch, 'name' | 'code' | 'totalYears'>>) =>
    apiFetch<Branch>(`/admin/branches/${branchId}`, { method: 'PUT', body: JSON.stringify(body) }),
  updateBranchStatus: (branchId: string, isActive: boolean) =>
    apiFetch<Branch>(`/admin/branches/${branchId}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
  academicYears: () => apiFetch<AcademicYear[]>('/admin/academic-years'),
  createAcademicYear: (body: { yearNumber: number; label: string }) =>
    apiFetch<AcademicYear>('/admin/academic-years', { method: 'POST', body: JSON.stringify(body) }),
  updateAcademicYear: (id: string, body: Partial<Pick<AcademicYear, 'yearNumber' | 'label'>>) =>
    apiFetch<AcademicYear>(`/admin/academic-years/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  updateAcademicYearStatus: (id: string, isActive: boolean) =>
    apiFetch<AcademicYear>(`/admin/academic-years/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  promoteStudents: (force = false) =>
    apiFetch('/admin/promote-students', { method: 'POST', body: JSON.stringify({ force }) }),
}
