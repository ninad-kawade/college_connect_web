import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { authApi } from '../api/endpoints'
import { useAuthStore } from '../stores/authStore'
import type { Role } from '../types'

export function RequireRole({ roles }: { roles: Role[] }) {
  const location = useLocation()
  const token = useAuthStore((state) => state.token)
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)

  const { isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const freshUser = await authApi.me()
      setUser(freshUser)
      return freshUser
    },
    enabled: Boolean(token) && !user,
    retry: false,
  })

  if (!token) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }

  if (isLoading) {
    return <div className="app content">Restoring your campus session...</div>
  }

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
