import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { chatApi } from '../../api/endpoints'
import { getSocket } from '../../lib/socket'
import { initials, timeAgo } from '../../lib/format'
import { useToast } from '../../hooks/use-toast'
import { useAuthStore } from '../../stores/authStore'
import type { Message } from '../../types'

export function ChatPage() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const user = useAuthStore((state) => state.user)
  const [content, setContent] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const branchId = user?.branch?._id || ''
  const year = user?.currentYear || 0

  const messages = useQuery({
    queryKey: ['chat', branchId, year],
    queryFn: () => chatApi.messages(branchId, year),
    enabled: Boolean(branchId && year),
  })

  const send = useMutation({
    mutationFn: () => chatApi.send({ branchId, year, content }),
    onSuccess: () => {
      setContent('')
    },
    onError: (err) => {
      toast({
        title: 'Failed to send message',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'destructive',
      })
    },
  })

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.data])

  useEffect(() => {
    if (!branchId || !year) return undefined
    const socket = getSocket()
    socket.connect()
    socket.emit('join_section', { branchId, year })
    socket.on('receive_message', (message: Message) => {
      queryClient.setQueryData<Message[]>(['chat', branchId, year], (old = []) => [...old, message])
    })
    return () => {
      socket.off('receive_message')
    }
  }, [branchId, queryClient, year])

  return (
    <div className="chat-layout">
      <section className="panel" style={{ overflow: 'hidden' }}>
        <div className="chat-timeline" style={{ padding: '1rem' }}>
          {messages.isLoading ? (
            <div className="chat-skeleton">
              {[1, 2, 3].map((i) => (
                <div key={i} className="message-skeleton">
                  <div className="skeleton-avatar" />
                  <div className="skeleton-content">
                    <div className="skeleton-line short" />
                    <div className="skeleton-line" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {(messages.data || []).map((message) => (
                <article className="message" key={message._id}>
                  <span className="avatar">{initials(message.sender?.name)}</span>
                  <div>
                    <div className="row">
                      <strong>{message.sender?.name}</strong>
                      <small className="muted">{timeAgo(message.createdAt)}</small>
                    </div>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}
              {!messages.data?.length && (
                <div className="empty-chat">
                  <p className="muted">No messages yet. Start the conversation!</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault()
            if (content.trim() && !send.isPending) send.mutate()
          }}
        >
          <input
            className="field"
            placeholder="Message your section..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={send.isPending}
          />
          <button className="btn btn-primary" disabled={send.isPending || !content.trim()}>
            {send.isPending ? <Loader2 size={17} className="spin" /> : <Send size={17} />}
          </button>
        </form>
      </section>

      <aside className="panel" style={{ padding: '1rem' }}>
        <h2>Pinned Context</h2>
        <p className="muted">Pinned announcements and section resources will live here as chat grows.</p>
      </aside>
    </div>
  )
}
