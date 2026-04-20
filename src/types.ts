export type Role = 'student' | 'superadmin' | 'alumni'

export type Branch = {
  _id: string
  name: string
  code: string
  totalYears: number
  isActive?: boolean
}

export type AcademicYear = {
  _id: string
  yearNumber: number
  label: string
  isActive?: boolean
}

export type User = {
  _id: string
  name: string
  email: string
  role: Role
  status: string
  branch: Branch | null
  currentYear: number | null
  totalYears: number | null
  bio?: string
  profileImage?: string
  reputationPoints?: number
  doubtsSolvedCount?: number
  notesSharedCount?: number
  upvotesReceivedCount?: number
  createdAt?: string
}

export type Announcement = {
  _id: string
  title: string
  content: string
  visibility: 'public' | 'section'
  branch?: Branch | null
  year?: number | null
  createdBy?: Pick<User, 'name' | 'role'>
  isPinned: boolean
  createdAt: string
}

export type Material = {
  _id: string
  title: string
  subject: string
  description?: string
  branch: Branch
  year: number
  semester?: number
  fileUrl: string
  fileName: string
  uploadedBy: Pick<User, 'name' | 'email'>
  downloadCount: number
  upvotesCount?: number
  createdAt: string
}

export type Question = {
  _id: string
  title: string
  description: string
  branch: Branch
  year: number
  askedBy: Pick<User, 'name' | 'email' | '_id'>
  tags: string[]
  isResolved: boolean
  answerCount: number
  upvotesCount?: number
  createdAt: string
}

export type Answer = {
  _id: string
  answeredBy: Pick<User, 'name' | 'email'>
  content: string
  upvotes: number
  isAccepted: boolean
  createdAt: string
}

export type Message = {
  _id: string
  sender: Pick<User, '_id' | 'name' | 'email' | 'role'>
  content: string
  type: 'text' | 'file'
  fileUrl?: string
  fileName?: string
  createdAt: string
}

export type LeaderboardEntry = {
  rank: number
  userId: string
  name: string
  role: Role
  branch: Branch | null
  doubtsSolved: number
  notesShared: number
  upvotesReceived: number
  score: number
}

export type PublicHomepageStats = {
  onlineNow: number
  students: number
  notesShared: number
  doubtsSolved: number
  colleges: number
  activeStudents: number
  acceptedAnswers: number
}
