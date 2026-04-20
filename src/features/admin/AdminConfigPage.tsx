import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { adminApi } from '../../api/endpoints'

export function AdminConfigPage({ area = 'branches' }: { area?: 'branches' | 'years' }) {
  const queryClient = useQueryClient()
  const branches = useQuery({ queryKey: ['admin-branches'], queryFn: adminApi.branches })
  const years = useQuery({ queryKey: ['admin-years'], queryFn: adminApi.academicYears })
  const [branchForm, setBranchForm] = useState({ name: '', code: '', totalYears: '4' })
  const [yearForm, setYearForm] = useState({ yearNumber: '', label: '' })
  const createBranch = useMutation({
    mutationFn: () => adminApi.createBranch({ ...branchForm, totalYears: Number(branchForm.totalYears) }),
    onSuccess: () => {
      setBranchForm({ name: '', code: '', totalYears: '4' })
      queryClient.invalidateQueries({ queryKey: ['admin-branches'] })
    },
  })
  const createYear = useMutation({
    mutationFn: () => adminApi.createAcademicYear({ yearNumber: Number(yearForm.yearNumber), label: yearForm.label }),
    onSuccess: () => {
      setYearForm({ yearNumber: '', label: '' })
      queryClient.invalidateQueries({ queryKey: ['admin-years'] })
    },
  })

  const branchesPanel = (
    <section style={{ display: 'grid', gap: '.75rem' }}>
      <h2>Branches</h2>
      {(branches.data || []).map((branch) => (
        <article className="feed-card" key={branch._id}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <strong>
              {branch.code} - {branch.name}
            </strong>
            <span className="badge">{branch.isActive ? 'Active' : 'Inactive'}</span>
          </div>
          <p className="muted">{branch.totalYears} total years</p>
          <button
            className="btn btn-secondary"
            onClick={() =>
              adminApi.updateBranchStatus(branch._id, !branch.isActive).then(() => queryClient.invalidateQueries({ queryKey: ['admin-branches'] }))
            }
          >
            Toggle status
          </button>
        </article>
      ))}
      <form
        className="panel"
        style={{ display: 'grid', gap: '.75rem', padding: '1rem' }}
        onSubmit={(event) => {
          event.preventDefault()
          createBranch.mutate()
        }}
      >
        <h3>Add branch</h3>
        <input className="field" placeholder="Name" value={branchForm.name} onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })} />
        <input className="field" placeholder="Code" value={branchForm.code} onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })} />
        <input className="field" placeholder="Total years" value={branchForm.totalYears} onChange={(e) => setBranchForm({ ...branchForm, totalYears: e.target.value })} />
        <button className="btn btn-primary">Add branch</button>
      </form>
    </section>
  )

  const yearsPanel = (
    <section style={{ display: 'grid', gap: '.75rem' }}>
      <h2>Academic Years</h2>
      {(years.data || []).map((year) => (
        <article className="feed-card" key={year._id}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <strong>{year.label}</strong>
            <span className="badge">{year.isActive ? 'Active' : 'Inactive'}</span>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() =>
              adminApi.updateAcademicYearStatus(year._id, !year.isActive).then(() => queryClient.invalidateQueries({ queryKey: ['admin-years'] }))
            }
          >
            Toggle status
          </button>
        </article>
      ))}
      <form
        className="panel"
        style={{ display: 'grid', gap: '.75rem', padding: '1rem' }}
        onSubmit={(event) => {
          event.preventDefault()
          createYear.mutate()
        }}
      >
        <h3>Add academic year</h3>
        <input className="field" placeholder="Year number" value={yearForm.yearNumber} onChange={(e) => setYearForm({ ...yearForm, yearNumber: e.target.value })} />
        <input className="field" placeholder="Label" value={yearForm.label} onChange={(e) => setYearForm({ ...yearForm, label: e.target.value })} />
        <button className="btn btn-primary">Add year</button>
      </form>
    </section>
  )

  return (
    <div className="grid-2">
      {area === 'branches' ? branchesPanel : yearsPanel}
      {area === 'branches' ? yearsPanel : branchesPanel}
    </div>
  )
}
