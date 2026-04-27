import React, { useState } from 'react'
import {
  MapPin, Phone, Eye, EyeOff, MessageCircle, Trash2, CheckCircle2,
  Link2, Zap, ThumbsUp, ThumbsDown, ChevronDown, ChevronUp,
  Share2, Copy, Check, BarChart2, Flame, Bookmark, BookmarkCheck,
  MessageSquare, User, Printer
} from 'lucide-react'
import { resolvePost, deletePost, votePost, urgentPost, savePost } from '../api'
import { useToast } from '../context/ToastContext'
import { useApp } from '../context/AppContext'
import { getScoreStyle, CATEGORY_EMOJI, timeAgo } from '../utils/helpers'
import Confetti from './Confetti'
import CommentsPanel from './CommentsPanel'
import StatusPipeline from './StatusPipeline'
import PrintModal from './PrintModal'
import useLiveTime from '../hooks/useTimestamps'

function MatchBar({ score, onClick }) {
  const s = getScoreStyle(score)
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border mb-3 hover:brightness-110 transition-all group ${s.bg} ${s.border}`}
    >
      <Link2 size={12} className={s.text} />
      <span className={`text-xs font-bold ${s.text}`}>🔗 {s.label}</span>
      <div className="flex-1 h-1.5 rounded-full overflow-hidden mx-1" style={{ background: 'rgba(255,255,255,.08)' }}>
        <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${score}%` }} />
      </div>
      <span className={`text-xs font-mono font-bold ${s.text}`}>{score}%</span>
      <span className="text-xs text-slate-600 group-hover:text-slate-400 transition-colors">View →</span>
    </button>
  )
}

export default function PostCard({ post, allPosts = [], onUpdate, onDelete, highlightId, onShowMatch }) {
  const { addToast }                      = useToast()
  const { userId, savedIds, toggleSave }  = useApp()

  const [local,        setLocal]      = useState(post)
  const [showContact,  setContact]    = useState(false)
  const [expanded,     setExpanded]   = useState(false)
  const [loading,      setLoading]    = useState(false)
  const [confetti,     setConfetti]   = useState(false)
  const [copied,       setCopied]     = useState(false)
  const [showComments, setComments]   = useState(false)
  const [showPrint,    setPrint]      = useState(false)

  const liveTime     = useLiveTime(local.createdAt)
  const isLost       = local.type === 'lost'
  const isHighlighted = local.id === highlightId
  const isSaved      = savedIds.includes(local.id)
  const topMatchPost = local.topMatch ? allPosts.find(p => p.id === local.topMatch.id) : null
  const hotScore     = (local.views || 0) + (local.upvotes || 0) * 3
  const isHot        = hotScore >= 20
  const phone        = local.contact?.replace(/\D/g, '')
  const isPhone      = phone?.length >= 10
  const waMsg        = encodeURIComponent(`Hi! I saw your "${local.itemName}" post on Lost & Found Local. Can we connect?`)
  const waLink       = `https://wa.me/91${phone}?text=${waMsg}`

  const sync = (data) => { setLocal(data); onUpdate?.(data) }

  const handleResolve = async () => {
    setLoading(true)
    try {
      const r = await resolvePost(local.id)
      sync(r.data)
      if (r.data.isResolved) {
        setConfetti(true)
        addToast('🎉 Item marked as resolved!', 'success')
        setTimeout(() => setConfetti(false), 5000)
      } else {
        addToast('🔄 Post reopened.', 'info')
      }
    } catch { addToast('Failed to update', 'error') }
    finally { setLoading(false) }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this post permanently?')) return
    try { await deletePost(local.id); onDelete?.(local.id); addToast('Post deleted.', 'info') }
    catch { addToast('Failed to delete', 'error') }
  }

  const handleVote = async (v) => {
    try { const r = await votePost(local.id, v); sync(r.data) }
    catch {}
  }

  const handleUrgent = async () => {
    try {
      const r = await urgentPost(local.id); sync(r.data)
      addToast(r.data.isUrgent ? '⚡ Marked urgent!' : 'Urgency removed.', 'info')
    } catch {}
  }

  const handleSave = async () => {
    try {
      toggleSave(local.id)
      await savePost(local.id, userId)
      addToast(isSaved ? 'Removed from saved.' : '🔖 Post saved!', 'info')
    } catch {}
  }

  const handleShare = () => {
    const url = `${window.location.origin}?post=${local.id}`
    navigator.clipboard.writeText(url)
      .then(() => addToast('🔗 Link copied!', 'success'))
      .catch(() => addToast(`Share link: ${url}`, 'info'))
  }

  const handleCopyContact = () => {
    navigator.clipboard.writeText(local.contact).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
      addToast('📋 Contact copied!', 'success')
    })
  }

  return (
    <>
      <Confetti trigger={confetti} />

      <div
        id={`post-${local.id}`}
        className={`glass rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 animate-slide-up
          ${isLost ? 'card-lost' : 'card-found'}
          ${local.topMatch && local.topMatch.score >= 50 ? 'card-match' : ''}
          ${local.isResolved ? 'opacity-55' : ''}
          ${isHighlighted ? 'ring-2 ring-brand-400 ring-offset-2' : ''}`}
        style={isHighlighted ? { '--tw-ring-offset-color': 'var(--bg)' } : {}}
      >
        {/* Image */}
        {local.imageUrl && (
          <div className="relative h-44 overflow-hidden">
            <img src={local.imageUrl} alt={local.itemName} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {local.isUrgent && <span className="badge-urgent"><Zap size={10} />URGENT</span>}
              {isHot          && <span className="badge-hot"><Flame size={10} />HOT</span>}
            </div>
            <button onClick={handleSave} className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors text-white">
              {isSaved ? <BookmarkCheck size={15} className="text-brand-400" /> : <Bookmark size={15} />}
            </button>
          </div>
        )}

        <div className="p-5">
          {/* Match bar */}
          {local.topMatch && local.topMatch.score >= 30 && !local.isResolved && (
            <MatchBar score={local.topMatch.score} onClick={() => onShowMatch?.(local.id, local.topMatch.id)} />
          )}

          {/* Badges + time */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex flex-wrap gap-1.5">
              <span className={isLost ? 'badge-lost' : 'badge-found'}>{isLost ? '🔴' : '🟢'} {local.type}</span>
              {!local.imageUrl && local.isUrgent && <span className="badge-urgent"><Zap size={10} />URGENT</span>}
              {!local.imageUrl && isHot          && <span className="badge-hot"><Flame size={10} />HOT</span>}
              {local.isResolved                  && <span className="badge-resolved"><CheckCircle2 size={10} />RESOLVED</span>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {(local.views || 0) > 0 && (
                <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--muted)' }}>
                  <Eye size={10} />{local.views}
                </span>
              )}
              <span className="text-xs" style={{ color: 'var(--muted)' }}>{liveTime}</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-display font-bold text-lg leading-tight mb-2" style={{ color: 'var(--text)' }}>
            {local.itemName}
          </h3>

          {/* Meta */}
          <div className="space-y-1.5 mb-3">
            {local.authorName && local.authorName !== 'Anonymous' && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
                <User size={11} /><span>{local.authorName}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              <span>{CATEGORY_EMOJI[local.category] || '📦'}</span>
              <span>{local.category}</span>
            </div>
            <div className="flex items-start gap-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              <MapPin size={13} className="shrink-0 mt-0.5" />
              <span className="line-clamp-2">{local.location}</span>
            </div>
          </div>

          {/* Description */}
          {local.description && (
            <div className="mb-3">
              <p className={`text-sm leading-relaxed ${expanded ? '' : 'line-clamp-2'}`} style={{ color: 'var(--muted)' }}>
                {local.description}
              </p>
              {local.description.length > 100 && (
                <button onClick={() => setExpanded(!expanded)} className="text-brand-400 text-xs mt-1 flex items-center gap-1 hover:text-brand-300 transition-colors">
                  {expanded ? <><ChevronUp size={11} />Less</> : <><ChevronDown size={11} />Read more</>}
                </button>
              )}
            </div>
          )}

          {/* Status Pipeline */}
          <div className="mb-3">
            <StatusPipeline post={local} onUpdate={sync} />
          </div>

          {/* Match hint */}
          {local.topMatch && local.topMatch.score >= 30 && topMatchPost && (
            <button
              onClick={() => onShowMatch?.(local.id, local.topMatch.id)}
              className="w-full mb-3 p-3 rounded-xl text-left hover:brightness-110 transition-all group border border-brand-500/20"
              style={{ background: 'rgba(14,165,233,.06)' }}
            >
              <p className="text-brand-400 text-xs font-bold mb-0.5">🔗 Best match found:</p>
              <p className="text-xs" style={{ color: 'var(--text)' }}>"{topMatchPost.itemName}"</p>
              <p className="text-xs text-brand-400/60 group-hover:text-brand-400 transition-colors mt-0.5">Click for full analysis →</p>
            </button>
          )}

          {/* Contact */}
          {local.contact && (
            <div className="mb-4">
              {!showContact ? (
                <button onClick={() => setContact(true)} className="w-full btn-ghost flex items-center justify-center gap-2 text-sm py-2.5">
                  <Eye size={14} /> Show Contact Info
                </button>
              ) : (
                <div className="p-3 rounded-xl border space-y-2" style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <Phone size={13} style={{ color: 'var(--muted)' }} />
                    <span className="text-sm font-mono flex-1" style={{ color: 'var(--text)' }}>{local.contact}</span>
                    <button onClick={handleCopyContact} className="transition-colors hover:text-white" style={{ color: 'var(--muted)' }}>
                      {copied ? <Check size={13} className="text-found-400" /> : <Copy size={13} />}
                    </button>
                    <button onClick={() => setContact(false)} className="hover:text-slate-300 transition-colors" style={{ color: 'var(--muted)' }}>
                      <EyeOff size={13} />
                    </button>
                  </div>
                  {isPhone && (
                    <a href={waLink} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 justify-center bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/35 text-[#25D366] rounded-xl px-3 py-2 text-sm font-semibold transition-all">
                      <MessageCircle size={14} /> Chat on WhatsApp
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Votes */}
            <div className="flex gap-1">
              <button onClick={() => handleVote('up')}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-all bg-found-500/8 border-found-500/20 text-found-400 hover:bg-found-500/18">
                <ThumbsUp size={11} />{local.upvotes || 0}
              </button>
              <button onClick={() => handleVote('down')}
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-all bg-lost-500/8 border-lost-500/20 text-lost-400 hover:bg-lost-500/18">
                <ThumbsDown size={11} />{local.downvotes || 0}
              </button>
            </div>

            {/* Comments */}
            <button onClick={() => setComments(true)}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-all hover:bg-white/8"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
              <MessageSquare size={11} />{local.commentCount || 0}
            </button>

            <div className="flex-1" />

            {/* Save */}
            <button onClick={handleSave}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${isSaved ? 'bg-brand-500/15 border-brand-500/30 text-brand-400' : 'hover:bg-white/8'}`}
              style={!isSaved ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
              {isSaved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
            </button>

            {/* Print */}
            <button onClick={() => setPrint(true)}
              className="text-xs px-2.5 py-1.5 rounded-lg border transition-all hover:bg-white/8"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }} title="Print notice">
              <Printer size={13} />
            </button>

            {/* Share */}
            <button onClick={handleShare}
              className="text-xs px-2.5 py-1.5 rounded-lg border transition-all hover:text-brand-400 hover:border-brand-500/25 hover:bg-brand-500/8"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
              <Share2 size={13} />
            </button>

            {/* Match analysis */}
            {local.topMatch && (
              <button onClick={() => onShowMatch?.(local.id, local.topMatch.id)}
                className="text-xs px-2.5 py-1.5 rounded-lg border transition-all bg-brand-500/8 border-brand-500/20 text-brand-400 hover:bg-brand-500/18">
                <BarChart2 size={13} />
              </button>
            )}

            {/* Urgent */}
            <button onClick={handleUrgent}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${local.isUrgent ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' : 'hover:text-amber-400 hover:bg-amber-500/8'}`}
              style={!local.isUrgent ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
              <Zap size={13} />
            </button>

            {/* Resolve */}
            <button onClick={handleResolve} disabled={loading}
              className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${
                local.isResolved
                  ? 'bg-slate-500/15 border-slate-500/25 text-slate-400 hover:bg-slate-500/25'
                  : 'bg-found-500/8 border-found-500/20 text-found-400 hover:bg-found-500/18'
              }`}>
              <CheckCircle2 size={12} />{local.isResolved ? 'Reopen' : 'Resolve'}
            </button>

            {/* Delete */}
            <button onClick={handleDelete}
              className="text-xs px-2.5 py-1.5 rounded-lg border transition-all bg-lost-500/8 border-lost-500/20 text-lost-400 hover:bg-lost-500/18">
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>

      {showComments && <CommentsPanel postId={local.id} postTitle={local.itemName} onClose={() => setComments(false)} />}
      {showPrint    && <PrintModal    post={local}                                  onClose={() => setPrint(false)}  />}
    </>
  )
}
