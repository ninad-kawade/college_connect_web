import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Navigate, Route, Routes } from 'react-router-dom'

import { Toaster } from './components/ui/toaster'
import { AdminShell } from './components/layout/AdminShell'
import { PublicLobby } from './features/auth/PublicLobby'
import { AdminAnnouncementsPage } from './features/admin/AdminAnnouncementsPage'
import { AdminBranchPage } from './features/admin/AdminBranchPage'
import { AdminOverviewPage } from './features/admin/AdminOverviewPage'
import { AdminStudentsPage } from './features/admin/AdminStudentsPage'
import { AdminYearPage } from './features/admin/AdminYearPage'
import { ActivityFeedPage } from './features/student/ActivityFeedPage'
import { ChatPage } from './features/student/ChatPage'
import { DoubtsPage } from './features/student/DoubtsPage'
import { LeaderboardPage } from './features/student/LeaderboardPage'
import { StudyMaterialsPage } from './features/student/StudyMaterialsPage'
import { ProfilePage } from './features/student/ProfilePage'
import { RequireRole } from './app/RequireRole'
import { StudentShell } from './components/layout/StudentShell'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Routes>
      <Route path="/" element={<PublicLobby />} />
      <Route path="/login" element={<PublicLobby initialMode="login" />} />
      <Route path="/signup" element={<PublicLobby initialMode="signup" />} />

      <Route element={<RequireRole roles={['student', 'alumni']} />}>
        <Route path="/student" element={<StudentShell />}>
          <Route index element={<Navigate to="/student/feed" replace />} />
          <Route path="feed" element={<ActivityFeedPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="notes" element={<StudyMaterialsPage />} />
          <Route path="doubts" element={<DoubtsPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>
      <Route path="/app/*" element={<Navigate to="/student/feed" replace />} />

      <Route element={<RequireRole roles={['superadmin']} />}>
        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="students" element={<AdminStudentsPage />} />
          <Route path="announcements" element={<AdminAnnouncementsPage />} />
          <Route path="branches" element={<AdminBranchPage />} />
          <Route path="years" element={<AdminYearPage />} />
          <Route path="config" element={<Navigate to="/admin/branches" replace />} />
          <Route path="settings" element={<AdminOverviewPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </QueryClientProvider>
  )
}
