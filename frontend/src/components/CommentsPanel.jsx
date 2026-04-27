import React, { useState, useEffect, useRef } from 'react'
import { X, MessageSquare, Send, Trash2 } from 'lucide-react'
import { getComments, addComment, deleteComment } from '../api'
import { timeAgo } from '../utils/helpers'

export default function CommentsPanel({ postId, postTitle, onClose }) {
  const [comments, setComments] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [text,     setText]     = useState('')
  const [author,   setAuthor]   = useState('')
  const [sending,  setSending]  = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    getComments(postId)
      .then(r => setComments(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [postId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments])

  const handleSend = async () => {
    if (!text.trim()) return
    setSending(true)
    try {
      const r = await addComment(postId, { text: text.trim(), author: author.trim() || 'Anonymous' })
      setComments(p => [...p, r.data])
      setText('')
    } catch {}
    finally { setSending(false) }
  }

  const handleDelete = async (cid) => {
    await deleteComment(postId, cid)
    setComments(p => p.filter(c => c.id !== cid))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[85vh] flex flex-col animate-slide-up">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <MessageSquare size={17} className="text-brand-400" />
            <span className="font-display font-bold" style={{ color: 'var(--text)' }}>Comments</span>
            <span className="text-xs bg-brand-500/15 text-brand-400 border border-brand-500/30 px-2 py-0.5 rounded-full">
              {comments.length}
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/8 transition-colors" style={{ color: 'var(--muted)' }}>
            <X size={17} />
          </button>
        </div>

        {postTitle && (
          <div className="px-5 py-2 border-b text-xs" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
            On: <span style={{ color: 'var(--text)' }}>{postTitle}</span>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {!loading && comments.length === 0 && (
            <div className="text-center py-10">
              <div className="text-4xl mb-2">💬</div>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>No comments yet. Be the first!</p>
            </div>
          )}
          {!loading && comments.map(c => (
            <div key={c.id} className="glass rounded-2xl p-3.5 group animate-fade-in">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{c.author}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>{timeAgo(c.createdAt)}</span>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-lost-400 hover:text-lost-300"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{c.text}</p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 pb-4 pt-3 border-t space-y-2 shrink-0" style={{ borderColor: 'var(--border)' }}>
          <input
            className="input-field text-sm"
            placeholder="Your name (optional)"
            value={author}
            onChange={e => setAuthor(e.target.value)}
          />
          <div className="flex gap-2">
            <input
              className="input-field text-sm flex-1"
              placeholder="Write a comment…"
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
            />
            <button
              onClick={handleSend}
              disabled={sending || !text.trim()}
              className="btn-primary px-4 py-2.5 flex items-center gap-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={14} />
              {sending ? '…' : 'Send'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
