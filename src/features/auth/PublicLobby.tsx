import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'

import { authApi, publicApi } from '../../api/endpoints'
import { useToast } from '../../hooks/use-toast'
import { useAuthStore } from '../../stores/authStore'
import PublicHomepage from '../public/PublicHomepage'

type AuthMode = 'login' | 'signup' | 'admin' | null

export function PublicLobby({ initialMode = null }: { initialMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const announcements = useQuery({ queryKey: ['public-announcements'], queryFn: publicApi.announcements })
  const branches = useQuery({ queryKey: ['public-branches'], queryFn: publicApi.branches })
  const years = useQuery({ queryKey: ['public-years'], queryFn: publicApi.academicYears })
  const homepageStats = useQuery({ queryKey: ['public-homepage-stats'], queryFn: publicApi.homepageStats })

  return (
    <main>
      <PublicHomepage
        stats={homepageStats.data}
        announcements={announcements.data || []}
        branches={branches.data || []}
        years={years.data || []}
        onLogin={() => setMode('login')}
        onSignup={() => setMode('signup')}
        onAdminLogin={() => setMode('admin')}
      />
      {mode && <AuthPanel mode={mode} onClose={() => setMode(null)} />}
    </main>
  )
}

function AuthPanel({ mode, onClose }: { mode: Exclude<AuthMode, null>; onClose: () => void }) {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const { toast } = useToast()
  const branches = useQuery({ queryKey: ['public-branches'], queryFn: publicApi.branches })
  const years = useQuery({ queryKey: ['public-years'], queryFn: publicApi.academicYears })
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    branchId: '',
    year: '',
  })

  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === 'signup') {
        return authApi.signup({ ...form, year: Number(form.year) })
      }
      if (mode === 'admin') {
        return authApi.adminLogin({ email: form.email, password: form.password })
      }
      return authApi.login({ email: form.email, password: form.password })
    },
    onSuccess: (data) => {
      setAuth(data)
      toast({
        title: mode === 'signup' ? 'Account created!' : 'Welcome back!',
        description: `Logged in as ${data.user.name}`,
        variant: 'success',
      })
      navigate(data.user.role === 'superadmin' ? '/admin' : '/student/feed')
    },
    onError: (err) => {
      const message = err instanceof Error ? err.message : 'Unable to continue'
      setError(message)
      toast({
        title: 'Authentication failed',
        description: message,
        variant: 'destructive',
      })
    },
  })

  return (
    <div className="auth-overlay">
      <form
        className="auth-panel"
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate()
        }}
      >
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ margin: 0 }}>{mode === 'signup' ? 'Create account' : mode === 'admin' ? 'Admin login' : 'Student login'}</h2>
            <p className="muted">Use your campus identity to enter College Connect.</p>
          </div>
          <button 
            className="btn btn-ghost" 
            onClick={onClose} 
            type="button"
            style={{ padding: '0.25rem', minWidth: 'auto', minHeight: 'auto' }}
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        <div style={{ display: 'grid', gap: '.8rem', marginTop: '1rem' }}>
          {mode === 'signup' && (
            <label>
              <span className="label">Name</span>
              <input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
          )}
          <label>
            <span className="label">Email</span>
            <input className="field" required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label>
            <span className="label">Password</span>
            <input className="field" required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          {mode === 'signup' && (
            <div className="grid-2">
              <label>
                <span className="label">Branch</span>
                <select className="select" required value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
                  <option value="">Select branch</option>
                  {(branches.data || []).map((branch) => (
                    <option key={branch._id} value={branch._id}>
                      {branch.code} - {branch.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="label">Year</span>
                <select className="select" required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                  <option value="">Select year</option>
                  {(years.data || []).map((year) => (
                    <option key={year._id} value={year.yearNumber}>
                      {year.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
          <button className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Please wait...' : 'Continue'}
          </button>
        </div>
      </form>
    </div>
  )
}
