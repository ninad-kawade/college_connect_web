import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Upload } from 'lucide-react'
import { useState } from 'react'

import { API_ORIGIN } from '../../api/client'
import { materialsApi } from '../../api/endpoints'
import { assetUrl, timeAgo } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'

export function NotesPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [subject, setSubject] = useState('')
  const [form, setForm] = useState({ title: '', subject: '', description: '', semester: '' })
  const [file, setFile] = useState<File | null>(null)
  const materials = useQuery({ queryKey: ['materials', subject], queryFn: () => materialsApi.list({ subject }) })
  const upload = useMutation({
    mutationFn: () => {
      const data = new FormData()
      data.append('title', form.title)
      data.append('subject', form.subject)
      data.append('description', form.description)
      data.append('branchId', user?.branch?._id || '')
      data.append('year', String(user?.currentYear || ''))
      if (form.semester) data.append('semester', form.semester)
      if (file) data.append('file', file)
      return materialsApi.create(data)
    },
    onSuccess: () => {
      setForm({ title: '', subject: '', description: '', semester: '' })
      setFile(null)
      queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })

  return (
    <div className="grid-2">
      <section style={{ display: 'grid', gap: '.75rem' }}>
        <input className="field" placeholder="Filter by subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
        {(materials.data || []).map((item) => (
          <article className="feed-card" key={item._id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="badge">{item.subject}</span>
              <small className="muted">{timeAgo(item.createdAt)}</small>
            </div>
            <h3>{item.title}</h3>
            <p className="muted">{item.description || item.fileName}</p>
            <div className="row">
              <span className="muted">By {item.uploadedBy?.name}</span>
              <a className="btn btn-secondary" href={assetUrl(item.fileUrl) || `${API_ORIGIN}${item.fileUrl}`} target="_blank">
                View file
              </a>
            </div>
          </article>
        ))}
      </section>
      <form
        className="panel"
        style={{ alignSelf: 'start', display: 'grid', gap: '.8rem', padding: '1rem' }}
        onSubmit={(event) => {
          event.preventDefault()
          upload.mutate()
        }}
      >
        <h2>Upload note</h2>
        <input className="field" required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input className="field" required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <textarea className="textarea" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input className="field" placeholder="Semester" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
        <input className="field" required type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="btn btn-primary">
          <Upload size={17} /> Upload
        </button>
      </form>
    </div>
  )
}
