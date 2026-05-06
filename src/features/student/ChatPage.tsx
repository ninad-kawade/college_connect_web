import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, Loader2, Smile } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import EmojiPicker from 'emoji-picker-react'

import { chatApi } from '../../api/endpoints'
import { getSocket } from '../../lib/socket'
import { initials, timeAgo } from '../../lib/format'
import { useToast } from '../../hooks/use-toast'
import { useAuthStore } from '../../stores/authStore'
import type { Message } from '../../types'

interface MessageGroup {
  senderId: string
  senderName: string
  senderImage?: string
  messages: Message[]
}

export function ChatPage() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const user = useAuthStore((state) => state.user)
  const [content, setContent] = useState('')
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set())
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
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
      setShowEmojiPicker(false)
    },
    onError: (err) => {
      toast({
        title: 'Failed to send message',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'destructive',
      })
    },
  })

  // Group consecutive messages from same user
  const messageGroups: MessageGroup[] = (messages.data || []).reduce((groups, msg) => {
    const lastGroup = groups[groups.length - 1]
    if (lastGroup && lastGroup.senderId === msg.sender?._id) {
      lastGroup.messages.push(msg)
    } else {
      groups.push({
        senderId: msg.sender?._id || '',
        senderName: msg.sender?.name || 'Unknown',
        senderImage: msg.sender?.profileImage,
        messages: [msg],
      })
    }
    return groups
  }, [] as MessageGroup[])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
    return () => clearTimeout(timer)
  }, [messages.data])

  // Socket connection for real-time messages
  useEffect(() => {
    if (!branchId || !year) return undefined
    const socket = getSocket()
    socket.connect()
    socket.emit('join_section', { branchId, year })

    socket.on('receive_message', (message: Message) => {
      queryClient.setQueryData<Message[]>(['chat', branchId, year], (old = []) => [...old, message])
    })

    socket.on('user_typing', ({ userId, userName }: { userId: string; userName: string }) => {
      setTypingUsers((prev) => new Set([...prev, userId]))
      setTimeout(() => {
        setTypingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(userId)
          return newSet
        })
      }, 3000)
    })

    return () => {
      socket.off('receive_message')
      socket.off('user_typing')
    }
  }, [branchId, queryClient, year])

  const handleEmojiClick = (emojiObject: { emoji: string }) => {
    setContent((prev) => prev + emojiObject.emoji)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (content.trim() && !send.isPending) send.mutate()
    }
  }

  return (
    <div className="flex h-screen w-screen gap-4 lg:gap-6 overflow-hidden">
      {/* Main Chat Area */}
      <section className="flex flex-1 flex-col min-h-0 min-w-0 rounded-xl border border-white/5 bg-[linear-gradient(135deg,rgba(8,11,22,0.95),rgba(14,17,32,0.95))] shadow-xl overflow-hidden">
        {/* Messages Container - ONLY THIS SCROLLS */}
        <div
          ref={messagesContainerRef}
          className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4 scroll-smooth [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[rgba(99,102,241,0.3)] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[rgba(99,102,241,0.5)]"
        >
          {messages.isLoading ? (
            <LoadingSkeleton />
          ) : messageGroups.length === 0 ? (
            <EmptyChat />
          ) : (
            <AnimatePresence>
              {messageGroups.map((group, idx) => (
                <MessageGroupComponent key={`${group.senderId}-${idx}`} group={group} isCurrentUser={group.senderId === user?._id} />
              ))}
              {typingUsers.size > 0 && <TypingIndicator users={Array.from(typingUsers)} />}
              <div ref={messagesEndRef} />
            </AnimatePresence>
          )}
        </div>

        {/* Message Input */}
        <form
          className="border-t border-white/5 bg-[rgba(8,11,22,0.6)] px-6 py-4 backdrop-blur-sm"
          onSubmit={(e) => {
            e.preventDefault()
            if (content.trim() && !send.isPending) send.mutate()
          }}
        >
          <div className="relative flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[var(--text2)] transition hover:bg-white/10 hover:text-[var(--text)]"
                title="Add emoji"
              >
                <Smile size={18} />
              </button>
              {showEmojiPicker && (
                <div className="absolute bottom-12 left-0 z-50">
                  <EmojiPicker onEmojiClick={handleEmojiClick} theme="dark" />
                </div>
              )}
            </div>

            <input
              type="text"
              className="flex-1 rounded-lg border border-white/10 bg-[rgba(20,24,40,0.6)] px-4 py-2.5 text-sm text-[var(--text)] outline-none transition placeholder-[var(--text3)] focus:border-[rgba(99,102,241,0.5)] focus:bg-[rgba(20,24,40,0.9)]"
              placeholder="Message your section..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={send.isPending}
              maxLength={2000}
            />

            <button
              type="submit"
              disabled={send.isPending || !content.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand)] text-white transition disabled:opacity-50 hover:enabled:bg-[#5b5fde] active:enabled:scale-95"
              title="Send message"
            >
              {send.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>

          {content.length > 1900 && (
            <p className="mt-2 text-xs text-yellow-500">{2000 - content.length} characters remaining</p>
          )}
        </form>
      </section>

      {/* Sidebar - Pinned Context */}
      <aside className="hidden w-64 shrink-0 min-h-0 rounded-xl border border-white/5 bg-[linear-gradient(135deg,rgba(8,11,22,0.95),rgba(14,17,32,0.95))] p-5 shadow-xl overflow-y-auto lg:flex lg:flex-col [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[rgba(99,102,241,0.3)] [&::-webkit-scrollbar-thumb]:rounded-full">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[var(--text)]">Pinned</h3>
        <div className="space-y-3">
          <div className="rounded-lg border border-white/5 bg-white/5 p-3">
            <p className="text-xs text-[var(--text2)]">📌 Pinned announcements and section resources will appear here as chat grows.</p>
          </div>
          <div className="rounded-lg border border-white/5 bg-white/5 p-3">
            <p className="text-xs text-[var(--text2)]">💡 Keep important messages pinned for easy reference.</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

// Message Group Component
function MessageGroupComponent({
  group,
  isCurrentUser,
}: {
  group: MessageGroup
  isCurrentUser: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className={`flex-shrink-0 ${isCurrentUser ? 'order-last' : ''}`}>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--brand),#4f46e5)] text-xs font-bold text-white shadow-lg">
          {initials(group.senderName)}
        </div>
      </div>

      {/* Messages */}
      <div className={`flex flex-col gap-1 max-w-[70%] ${isCurrentUser ? 'items-end' : ''}`}>
        {/* Header - Name & Time */}
        <div className={`flex items-center gap-2 px-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
          <span className={`text-sm font-semibold ${isCurrentUser ? 'text-[var(--brand)]' : 'text-[var(--text)]'}`}>
            {isCurrentUser ? 'You' : group.senderName}
          </span>
          <span className="text-xs text-[var(--text3)]">{timeAgo(group.messages[0].createdAt)}</span>
        </div>

        {/* Messages */}
        <div className={`flex flex-col gap-1 ${isCurrentUser ? 'items-end' : ''}`}>
          {group.messages.map((message, idx) => (
            <motion.div
              key={message._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={`group relative rounded-2xl px-4 py-2 text-sm transition-all ${
                isCurrentUser
                  ? 'rounded-br-md bg-[var(--brand)] text-white shadow-md hover:bg-[#5b5fde] hover:shadow-lg'
                  : 'rounded-bl-md bg-[rgba(99,102,241,0.15)] text-[var(--text)] hover:bg-[rgba(99,102,241,0.25)]'
              }`}
            >
              {message.content}

              {/* Hover Actions */}
              <div
                className={`absolute -top-7 hidden gap-1 rounded-lg bg-[var(--bg4)] p-1 shadow-lg group-hover:flex ${
                  isCurrentUser ? '-left-20' : '-right-20'
                }`}
              >
                <button
                  title="React"
                  className="flex h-6 w-6 items-center justify-center rounded text-sm transition hover:bg-white/10"
                >
                  👍
                </button>
                {isCurrentUser && (
                  <>
                    <button
                      title="Edit"
                      className="flex h-6 w-6 items-center justify-center rounded text-xs transition hover:bg-white/10"
                    >
                      ✏️
                    </button>
                    <button
                      title="Delete"
                      className="flex h-6 w-6 items-center justify-center rounded text-xs transition hover:bg-red-500/20 hover:text-red-400"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// Typing Indicator Component
function TypingIndicator({ users }: { users: string[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-2 px-4 py-2"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(99,102,241,0.15)]">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.4, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]"
            />
          ))}
        </div>
      </div>
      <p className="text-sm text-[var(--text2)]">
        {users.length === 1 ? `${users[0]} is typing...` : `${users.slice(0, 2).join(', ')}${users.length > 2 ? ` +${users.length - 2}` : ''} are typing...`}
      </p>
    </motion.div>
  )
}

// Empty Chat State
function EmptyChat() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex h-full items-center justify-center"
    >
      <div className="text-center">
        <div className="mb-3 text-4xl">💬</div>
        <p className="text-sm text-[var(--text2)]">No messages yet</p>
        <p className="text-xs text-[var(--text3)]">Start the conversation!</p>
      </div>
    </motion.div>
  )
}

// Loading Skeleton
function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.1 }}
          className="flex gap-3"
        >
          <div className="h-10 w-10 rounded-full bg-[rgba(99,102,241,0.2)] animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-24 rounded bg-[rgba(99,102,241,0.2)] animate-pulse" />
            <div className="h-3 w-full rounded bg-[rgba(99,102,241,0.15)] animate-pulse" />
            <div className="h-3 w-3/4 rounded bg-[rgba(99,102,241,0.15)] animate-pulse" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}
