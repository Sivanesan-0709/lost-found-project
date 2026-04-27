import React, { useState, useEffect } from 'react'
import { X, Link2, MapPin, Tag, Phone, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { getMatchDetail } from '../api'
import { getScoreStyle, CATEGORY_EMOJI } from '../utils/helpers'

function ScoreBar({ label, value }) {
  const s = getScoreStyle(value)
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span style={{ color: 'var(--muted)' }}>{label}</span>
        <span className={`font-mono font-bold ${s.text}`}>{value}%</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.07)' }}>
        <div className={`h-full rounded-full transition-all duration-700 ${s.bar}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function highlight(text, keywords) {
  if (!text || !keywords?.length) return text
  const re = new RegExp(
    `(${keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi'
  )
  return text.split(re).map((part, i) =>
    keywords.some(k => k.toLowerCase() === part.toLowerCase())
      ? <mark key={i} className="bg-brand-500/30 text-brand-300 rounded px-0.5 not-italic">{part}</mark>
      : part
  )
}

function PostPane({ post, label, keywords }) {
  const isLost  = post.type === 'lost'
  const phone   = post.contact?.replace(/\D/g, '')
  const isPhone = phone?.length >= 10
  const waLink  = `https://wa.me/91${phone}?text=${encodeURIComponent(`Hi! I saw your "${post.itemName}" post on Lost & Found Local.`)}`

  return (
    <div className={`flex-1 rounded-2xl p-4 border-2 ${isLost ? 'border-lost-500/35 bg-lost-500/5' : 'border-found-500/35 bg-found-500/5'}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className={isLost ? 'badge-lost' : 'badge-found'}>{isLost ? '🔴 LOST' : '🟢 FOUND'}</span>
        <span className="text-xs ml-auto" style={{ color: 'var(--muted)' }}>{label}</span>
      </div>
      {post.imageUrl && (
        <img src={post.imageUrl} alt="" className="w-full h-24 object-cover rounded-xl mb-3" />
      )}
      <h3 className="font-display font-bold text-base leading-tight mb-2" style={{ color: 'var(--text)' }}>
        {highlight(post.itemName, keywords)}
      </h3>
      <div className="space-y-1 mb-3 text-xs" style={{ color: 'var(--muted)' }}>
        <div className="flex items-center gap-1.5">
          <Tag size={11} />
          <span>{post.category}</span>
        </div>
        <div className="flex items-start gap-1.5">
          <MapPin size={11} className="shrink-0 mt-0.5" />
          <span>{highlight(post.location, keywords)}</span>
        </div>
      </div>
      {post.description && (
        <p className="text-xs leading-relaxed mb-3 line-clamp-3" style={{ color: 'var(--muted)' }}>
          {highlight(post.description, keywords)}
        </p>
      )}
      {post.contact && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs">
            <Phone size={11} style={{ color: 'var(--muted)' }} />
            <span className="font-mono" style={{ color: 'var(--text)' }}>{post.contact}</span>
          </div>
          {isPhone && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 justify-center w-full bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/35 text-[#25D366] rounded-xl px-3 py-2 text-xs font-semibold transition-all"
            >
              <MessageCircle size={13} /> WhatsApp
            </a>
          )}
        </div>
      )}
    </div>
  )
}

export default function MatchModal({ post1Id, post2Id, onClose }) {
  const [data,    setData]   = useState(null)
  const [loading, setLoad]   = useState(true)

  useEffect(() => {
    getMatchDetail(post1Id, post2Id)
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoad(false))
  }, [post1Id, post2Id])

  const score = data?.score ?? 0
  const s     = getScoreStyle(score)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">

        {/* Header */}
        <div
          className="sticky top-0 glass rounded-t-3xl px-6 py-4 border-b z-10 flex items-center justify-between"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-3">
            <Link2 size={19} className="text-brand-400" />
            <div>
              <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>Match Analysis</h2>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>AI-powered similarity breakdown</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/8 transition-colors" style={{ color: 'var(--muted)' }}>
            <X size={19} />
          </button>
        </div>

        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data ? (
          <div className="p-6 space-y-5">

            {/* Score banner */}
            <div className={`rounded-2xl p-5 text-center border-2 ${s.border} ${s.bg}`}>
              <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--muted)' }}>Overall Match Score</p>
              <p className={`font-display font-extrabold text-6xl ${s.text}`}>{score}%</p>
              <p className={`text-sm font-semibold mt-1 ${s.text}`}>{s.label}</p>
            </div>

            {/* Breakdown */}
            <div className="glass rounded-2xl p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Score Breakdown</p>
              <ScoreBar label="Item Name Similarity"   value={data.breakdown?.name     ?? 0} />
              <ScoreBar label="Keywords & Description" value={data.breakdown?.keywords ?? 0} />
              <ScoreBar label="Location Match"         value={data.breakdown?.location ?? 0} />
              <ScoreBar label="Category Match"         value={data.breakdown?.category ?? 0} />
            </div>

            {/* Common keywords */}
            {data.commonKeywords?.length > 0 && (
              <div className="glass rounded-2xl p-4">
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--muted)' }}>Shared Keywords</p>
                <div className="flex flex-wrap gap-2">
                  {data.commonKeywords.map(k => (
                    <span key={k} className="bg-brand-500/15 border border-brand-500/35 text-brand-300 text-sm px-3 py-1 rounded-full">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Side-by-side */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--muted)' }}>Side-by-Side Comparison</p>
              <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                <PostPane post={data.post1} label="Post A" keywords={data.commonKeywords} />
                <div className="flex items-center justify-center shrink-0">
                  <div className="w-8 h-8 rounded-full bg-brand-500/15 border border-brand-500/35 flex items-center justify-center text-brand-400 font-bold text-xs">
                    ↔
                  </div>
                </div>
                <PostPane post={data.post2} label="Post B" keywords={data.commonKeywords} />
              </div>
            </div>

          </div>
        ) : (
          <div className="p-12 text-center" style={{ color: 'var(--muted)' }}>Failed to load match data.</div>
        )}
      </div>
    </div>
  )
}
