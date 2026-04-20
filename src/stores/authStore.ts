import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { User } from '../types'

type AuthState = {
  token: string | null
  user: User | null
  setAuth: (payload: { token: string; user: User }) => void
  setUser: (user: User | null) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: ({ token, user }) => set({ token, user }),
      setUser: (user) => set({ user }),
      clearAuth: () => set({ token: null, user: null }),
    }),
    {
      name: 'college-connect-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
)
