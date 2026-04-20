import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, ThumbsUp, CheckCircle2, HelpCircle, X, Search, ChevronDown, Plus, ArrowLeft } from 'lucide-react'

import { questionsApi } from '../../api/endpoints'
import { timeAgo } from '../../lib/format'
import { useAuthStore } from '../../stores/authStore'
import type { Question, Answer } from '../../types'

type FilterType = 'all' | 'unresolved' | 'solved'
type SortType = 'latest' | 'answers' | 'upvotes'

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unresolved', label: 'Unresolved' },
  { value: 'solved', label: 'Solved' },
]

const SORT_OPTIONS: { value: SortType; label: string }[] = [
  { value: 'latest', label: 'Latest' },
  { value: 'answers', label: 'Most Answers' },
  { value: 'upvotes', label: 'Most Upvoted' },
]

const TAGS = ['DBMS', 'OS', 'CN', 'DSA', 'OOP', 'Web Dev', 'AI/ML', 'Math', 'Other']

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function StatusBadge({ isResolved }: { isResolved: boolean }) {
  return (
    <span className={`doubt-status ${isResolved ? 'solved' : 'open'}`}>
      {isResolved ? (
        <>
          <CheckCircle2 size={14} />
          Solved
        </>
      ) : (
        <>
          <HelpCircle size={14} />
          Unresolved
        </>
      )}
    </span>
  )
}

function DoubtCard({ question, index, onClick }: { question: Question; index: number; onClick: () => void }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      onClick={onClick}
      className="doubt-card"
    >
      <div className="doubt-card-content">
        <div className="doubt-header">
          <h3 className="doubt-title">{question.title}</h3>
          <StatusBadge isResolved={question.isResolved} />
        </div>

        <div className="doubt-tags">
          {question.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="doubt-tag">
              {tag}
            </span>
          ))}
          {question.tags.length > 3 && (
            <span className="doubt-tag more">+{question.tags.length - 3}</span>
          )}
        </div>

        <p className="doubt-preview">
          {question.description.slice(0, 120)}
          {question.description.length > 120 ? '...' : ''}
        </p>

        <div className="doubt-footer">
          <div className="doubt-meta">
            <span className="asked-by">by {question.askedBy?.name}</span>
            <span className="dot">•</span>
            <span className="time">{timeAgo(question.createdAt)}</span>
          </div>

          <div className="doubt-stats">
            <span className="stat">
              <ThumbsUp size={14} />
              {question.upvotesCount || 0}
            </span>
            <span className="stat">
              <MessageCircle size={14} />
              {question.answerCount}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

function AnswerCard({
  answer,
  isAccepted,
  isQuestionOwner,
  onUpvote,
  onAccept,
}: {
  answer: Answer
  isAccepted: boolean
  isQuestionOwner: boolean
  onUpvote: () => void
  onAccept: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`answer-card ${isAccepted ? 'accepted' : ''}`}
    >
      {isAccepted && (
        <div className="accepted-banner">
          <CheckCircle2 size={16} />
          Accepted Answer
        </div>
      )}

      <div className="answer-header">
        <div className="answerer-info">
          <div className="answerer-avatar">{getInitials(answer.answeredBy.name)}</div>
          <div>
            <p className="answerer-name">{answer.answeredBy.name}</p>
            <p className="answer-time">{timeAgo(answer.createdAt)}</p>
          </div>
        </div>
      </div>

      <p className="answer-content">{answer.content}</p>

      <div className="answer-actions">
        <motion.button
          className="upvote-btn"
          onClick={onUpvote}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ThumbsUp size={16} />
          <span>{answer.upvotes}</span>
        </motion.button>

        {isQuestionOwner && !isAccepted && (
          <motion.button
            className="accept-btn"
            onClick={onAccept}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <CheckCircle2 size={16} />
            Accept Answer
          </motion.button>
        )}
      </div>
    </motion.div>
  )
}

function QuestionDetail({
  question,
  onBack,
}: {
  question: Question
  onBack: () => void
}) {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [answerText, setAnswerText] = useState('')

  const detail = useQuery({
    queryKey: ['question', question._id],
    queryFn: () => questionsApi.detail(question._id),
  })

  const addAnswer = useMutation({
    mutationFn: () => questionsApi.answer(question._id, answerText),
    onSuccess: () => {
      setAnswerText('')
      queryClient.invalidateQueries({ queryKey: ['question', question._id] })
      queryClient.invalidateQueries({ queryKey: ['questions'] })
    },
  })

  const upvoteAnswer = async (answerId: string) => {
    await questionsApi.upvote(answerId)
    queryClient.invalidateQueries({ queryKey: ['question', question._id] })
  }

  const acceptAnswer = async (answerId: string) => {
    await questionsApi.accept(answerId)
    queryClient.invalidateQueries({ queryKey: ['question', question._id] })
    queryClient.invalidateQueries({ queryKey: ['questions'] })
  }

  const isQuestionOwner = user?._id === question.askedBy?._id
  const answers = detail.data?.answers || []
  const acceptedAnswer = answers.find((a) => a.isAccepted)
  const otherAnswers = answers.filter((a) => !a.isAccepted)

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="question-detail"
    >
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to questions
      </button>

      <div className="question-detail-card">
        <div className="question-detail-header">
          <h1 className="question-detail-title">{question.title}</h1>
          <div className="question-detail-tags">
            {question.tags.map((tag) => (
              <span key={tag} className="doubt-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="question-detail-meta">
          <div className="asker-info">
            <div className="asker-avatar">{getInitials(question.askedBy?.name || 'Unknown')}</div>
            <div>
              <p className="asker-name">{question.askedBy?.name}</p>
              <p className="ask-time">Asked {timeAgo(question.createdAt)}</p>
            </div>
          </div>
          <StatusBadge isResolved={question.isResolved} />
        </div>

        <p className="question-description">{question.description}</p>
      </div>

      <div className="answers-section">
        <h2 className="answers-heading">
          {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
        </h2>

        {acceptedAnswer && (
          <AnswerCard
            answer={acceptedAnswer}
            isAccepted={true}
            isQuestionOwner={isQuestionOwner}
            onUpvote={() => upvoteAnswer(acceptedAnswer._id)}
            onAccept={() => {}}
          />
        )}

        {otherAnswers.map((answer) => (
          <AnswerCard
            key={answer._id}
            answer={answer}
            isAccepted={false}
            isQuestionOwner={isQuestionOwner}
            onUpvote={() => upvoteAnswer(answer._id)}
            onAccept={() => acceptAnswer(answer._id)}
          />
        ))}

        {answers.length === 0 && (
          <div className="no-answers">
            <HelpCircle size={48} style={{ color: '#4d5580' }} />
            <h3>No answers yet</h3>
            <p>Be the first to help out!</p>
          </div>
        )}
      </div>

      <div className="add-answer-section">
        <h3>Add Your Answer</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            addAnswer.mutate()
          }}
        >
          <textarea
            className="answer-textarea"
            placeholder="Share your knowledge..."
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            rows={4}
          />
          <motion.button
            type="submit"
            className="post-answer-btn"
            disabled={addAnswer.isPending || !answerText.trim()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {addAnswer.isPending ? (
              <span className="loading-spinner-small" />
            ) : (
              <>
                <MessageCircle size={18} />
                Post Answer
              </>
            )}
          </motion.button>
        </form>
      </div>
    </motion.div>
  )
}

function AskDoubtModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [form, setForm] = useState({ title: '', description: '', tags: [] as string[] })
  const [tagInput, setTagInput] = useState('')

  const createQuestion = useMutation({
    mutationFn: () =>
      questionsApi.create({
        title: form.title,
        description: form.description,
        tags: form.tags,
        branchId: user?.branch?._id || '',
        year: user?.currentYear || 0,
      }),
    onSuccess: () => {
      setForm({ title: '', description: '', tags: [] })
      onClose()
      queryClient.invalidateQueries({ queryKey: ['questions'] })
    },
  })

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim()] })
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter((t) => t !== tag) })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="doubt-modal-overlay"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="ask-doubt-modal"
          >
            <div className="doubt-modal-header">
              <h2>Ask a Doubt</h2>
              <button onClick={onClose} className="doubt-modal-close">
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                createQuestion.mutate()
              }}
              className="ask-doubt-form"
            >
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  required
                  placeholder="What's your question?"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="doubt-form-input"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  required
                  placeholder="Explain your doubt in detail..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="doubt-form-textarea"
                  rows={5}
                />
              </div>

              <div className="form-group">
                <label>Tags</label>
                <div className="tag-input-wrapper">
                  <input
                    type="text"
                    placeholder="Add a tag and press Enter"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      }
                    }}
                    className="doubt-form-input"
                  />
                  <button type="button" onClick={addTag} className="add-tag-btn">
                    Add
                  </button>
                </div>
                <div className="suggested-tags">
                  {TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (!form.tags.includes(tag)) {
                          setForm({ ...form, tags: [...form.tags, tag] })
                        }
                      }}
                      className={`suggested-tag ${form.tags.includes(tag) ? 'selected' : ''}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                {form.tags.length > 0 && (
                  <div className="selected-tags">
                    {form.tags.map((tag) => (
                      <span key={tag} className="selected-tag">
                        {tag}
                        <button type="button" onClick={() => removeTag(tag)}>
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Section</label>
                <div className="section-display">
                  {user?.branch?.code} · {user?.currentYear}
                  {user?.currentYear === 1 ? 'st' : user?.currentYear === 2 ? 'nd' : user?.currentYear === 3 ? 'rd' : 'th'} Year
                </div>
              </div>

              <div className="doubt-modal-actions">
                <button type="button" onClick={onClose} className="btn-cancel-doubt">
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  className="btn-post-doubt"
                  disabled={createQuestion.isPending}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {createQuestion.isPending ? (
                    <span className="loading-spinner-small" />
                  ) : (
                    <>
                      <Plus size={18} />
                      Post Question
                    </>
                  )}
                </motion.button>
              </div>

              {createQuestion.isError && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="doubt-error">
                  Failed to post question. Please try again.
                </motion.p>
              )}
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function DoubtsPage() {
  const user = useAuthStore((state) => state.user)
  const [filter, setFilter] = useState<FilterType>('all')
  const [sort, setSort] = useState<SortType>('latest')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)
  const [isAskModalOpen, setIsAskModalOpen] = useState(false)

  const questions = useQuery({
    queryKey: ['questions', filter],
    queryFn: () =>
      questionsApi.list({
        resolved: filter === 'all' ? undefined : filter === 'solved',
      }),
  })

  const filteredQuestions =
    questions.data?.filter((q: Question) => {
      const matchesSearch =
        searchQuery === '' ||
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchesSearch
    }) || []

  const sortedQuestions = [...filteredQuestions].sort((a: Question, b: Question) => {
    if (sort === 'latest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
    if (sort === 'answers') {
      return b.answerCount - a.answerCount
    }
    if (sort === 'upvotes') {
      return (b.upvotesCount || 0) - (a.upvotesCount || 0)
    }
    return 0
  })

  return (
    <div className="doubts-page">
      <div className="doubts-header">
        <div className="doubts-header-content">
          <div>
            <h1 className="doubts-title">Doubts & Discussions</h1>
            <p className="doubts-subtitle">Ask questions and help your classmates</p>
          </div>
          <div className="section-badge-doubts">
            {user?.branch?.code} · {user?.currentYear}
            {user?.currentYear === 1 ? 'st' : user?.currentYear === 2 ? 'nd' : user?.currentYear === 3 ? 'rd' : 'th'} Year
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {selectedQuestion ? (
          <QuestionDetail
            key="detail"
            question={selectedQuestion}
            onBack={() => setSelectedQuestion(null)}
          />
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="doubts-filter-bar">
              <div className="search-wrapper-doubts">
                <Search size={18} className="search-icon-doubts" />
                <input
                  type="text"
                  placeholder="Search questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input-doubts"
                />
              </div>

              <div className="filter-controls">
                <div className="filter-pills">
                  {FILTER_OPTIONS.map((option) => (
                    <motion.button
                      key={option.value}
                      onClick={() => setFilter(option.value)}
                      className={`filter-pill ${filter === option.value ? 'active' : ''}`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {option.label}
                    </motion.button>
                  ))}
                </div>

                <div className="sort-dropdown">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortType)}
                    className="sort-select"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="sort-chevron" />
                </div>
              </div>
            </div>

            <div className="doubts-feed">
              {questions.isLoading ? (
                <div className="doubts-loading">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="doubt-skeleton"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                    />
                  ))}
                </div>
              ) : sortedQuestions.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="doubts-empty"
                >
                  <div className="empty-icon-doubts">
                    <HelpCircle size={56} style={{ color: '#4d5580' }} />
                  </div>
                  <h3>No questions found</h3>
                  <p>Be the first to ask a question!</p>
                  <motion.button
                    className="ask-doubt-btn-empty"
                    onClick={() => setIsAskModalOpen(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Plus size={18} />
                    Ask a Doubt
                  </motion.button>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {sortedQuestions.map((question: Question, index: number) => (
                    <DoubtCard
                      key={question._id}
                      question={question}
                      index={index}
                      onClick={() => setSelectedQuestion(question)}
                    />
                  ))}
                </AnimatePresence>
              )}
            </div>

            <motion.button
              className="fab-ask-doubt"
              onClick={() => setIsAskModalOpen(true)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              <Plus size={24} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AskDoubtModal isOpen={isAskModalOpen} onClose={() => setIsAskModalOpen(false)} />
    </div>
  )
}
