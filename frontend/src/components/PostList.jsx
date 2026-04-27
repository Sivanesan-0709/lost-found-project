import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Search, SlidersHorizontal, RefreshCw, MapPin, Grid, Bookmark, Flame } from 'lucide-react'
import PostCard from './PostCard'
import MatchModal from './MatchModal'
import MapView from './MapView'
import { getPosts } from '../api'
import { useToast } from '../context/ToastContext'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../utils/helpers'

const TYPES = [
  { value:'all',   label:'All',   emoji:'📋' },
  { value:'lost',  label:'Lost',  emoji:'🔴' },
  { value:'found', label:'Found', emoji:'🟢' },
]
const SORTS = [
  { value:'recent', label:'Recent' },
  { value:'hot',    label:'🔥 Hot'  },
]

function SkeletonCard() {
  return (
    <div className="glass rounded-3xl overflow-hidden">
      <div className="skeleton h-40" />
      <div className="p-5 space-y-3">
        <div className="flex gap-2"><div className="skeleton h-5 rounded-full w-16" /><div className="skeleton h-5 rounded-full w-12" /></div>
        <div className="skeleton h-5 rounded w-3/4" />
        <div className="skeleton h-3.5 rounded w-full" />
        <div className="skeleton h-3.5 rounded w-2/3" />
        <div className="skeleton h-9 rounded-xl w-full mt-4" />
      </div>
    </div>
  )
}

function Section({ label, labelClass, lineClass, children }) {
  return (
    <div className="space-y-4">
      {label && (
        <div className="flex items-center gap-2">
          <span className={`font-display font-bold text-sm uppercase tracking-widest ${labelClass}`}>{label}</span>
          <div className={`flex-1 h-px ${lineClass}`} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
        {children}
      </div>
    </div>
  )
}

export default function PostList({ refresh, highlightId }) {
  const { addToast } = useToast()
  const { savedIds } = useApp()

  const [posts,      setPosts]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [typeFilter, setType]       = useState('all')
  const [catFilter,  setCat]        = useState('all')
  const [sortBy,     setSort]       = useState('recent')
  const [hideRes,    setHideRes]    = useState(false)
  const [showSaved,  setShowSaved]  = useState(false)
  const [viewMode,   setViewMode]   = useState('grid')   // 'grid' | 'location' | 'map'
  const [showFilter, setShowFilter] = useState(false)
  const [matchModal, setMatchModal] = useState(null)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const r = await getPosts({ type: typeFilter, category: catFilter, search, hideResolved: hideRes ? 'true' : 'false', sortBy })
      setPosts(r.data)
    } catch {
      addToast('Cannot reach backend on port 5000.', 'error')
    } finally { setLoading(false) }
  }, [typeFilter, catFilter, search, hideRes, sortBy])

  useEffect(() => { fetchPosts() }, [fetchPosts, refresh])

  // Deep-link: ?post=id
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('post')
    if (!id) return
    const timer = setTimeout(() => {
      const el = document.getElementById(`post-${id}`)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el.classList.add('ring-2', 'ring-brand-400')
        setTimeout(() => el.classList.remove('ring-2', 'ring-brand-400'), 4000)
      }
    }, 700)
    return () => clearTimeout(timer)
  }, [posts])

  const updatePost = (u) => setPosts(p => p.map(x => x.id === u.id ? { ...x, ...u } : x))
  const removePost = (id) => setPosts(p => p.filter(x => x.id !== id))
  const cardProps  = (post) => ({ post, allPosts: posts, onUpdate: updatePost, onDelete: removePost, highlightId, onShowMatch: (a, b) => setMatchModal({ id: a, otherId: b }) })

  const displayed    = showSaved ? posts.filter(p => savedIds.includes(p.id)) : posts
  const urgentPosts  = displayed.filter(p => p.isUrgent && !p.isResolved)
  const hotPosts     = displayed.filter(p => !p.isUrgent && !p.isResolved && ((p.views||0)+(p.upvotes||0)*3) >= 20)
  const regularPosts = displayed.filter(p => !urgentPosts.includes(p) && !hotPosts.includes(p))
  const matchedCount = displayed.filter(p => p.topMatch && p.topMatch.score >= 50 && !p.isResolved).length

  const locGroups = {}
  displayed.forEach(p => {
    const city = (p.location?.split(',').pop()?.trim() || p.location || 'Unknown')
    if (!locGroups[city]) locGroups[city] = []
    locGroups[city].push(p)
  })

  return (
    <div className="space-y-5">

      {/* Search + filter bar */}
      <div className="glass rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input className="input-field pl-10" placeholder="Search item, location, description…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {TYPES.map(t => (
            <button key={t.value} onClick={() => setType(t.value)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border ${
                typeFilter === t.value
                  ? t.value === 'lost'  ? 'bg-lost-500/15 text-lost-400 border-lost-500/35'
                  : t.value === 'found' ? 'bg-found-500/15 text-found-400 border-found-500/35'
                  :                       'bg-brand-500/15 text-brand-400 border-brand-500/35'
                  : 'hover:border-white/20'
              }`}
              style={typeFilter !== t.value ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
              {t.emoji} {t.label}
            </button>
          ))}
          {SORTS.map(s => (
            <button key={s.value} onClick={() => setSort(s.value)}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all border ${sortBy === s.value ? 'bg-brand-500/15 text-brand-400 border-brand-500/35' : 'hover:border-white/20'}`}
              style={sortBy !== s.value ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
              {s.label}
            </button>
          ))}

          <div className="flex-1" />

          {/* Saved */}
          <button onClick={() => setShowSaved(!showSaved)}
            className={`p-2 rounded-xl border transition-all ${showSaved ? 'bg-brand-500/15 text-brand-400 border-brand-500/35' : 'hover:border-white/20'}`}
            style={!showSaved ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
            <Bookmark size={14} />
          </button>

          {/* View mode */}
          <div className="flex items-center border rounded-xl overflow-hidden" style={{ borderColor: 'var(--border)' }}>
            {[
              { v:'grid',     icon:<Grid size={13}/> },
              { v:'location', icon:<MapPin size={13}/> },
              { v:'map',      icon:<span className="text-xs">🗺</span> },
            ].map(m => (
              <button key={m.v} onClick={() => setViewMode(m.v)}
                className={`px-3 py-2 transition-all ${viewMode === m.v ? 'bg-brand-500/20 text-brand-400' : ''}`}
                style={viewMode !== m.v ? { color: 'var(--muted)' } : {}}>
                {m.icon}
              </button>
            ))}
          </div>

          {/* Filters */}
          <button onClick={() => setShowFilter(!showFilter)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm border transition-all ${showFilter ? 'bg-brand-500/15 text-brand-400 border-brand-500/35' : 'hover:border-white/20'}`}
            style={!showFilter ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
            <SlidersHorizontal size={13} />
          </button>

          <button onClick={fetchPosts} className="btn-ghost p-2">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {showFilter && (
          <div className="pt-3 border-t space-y-3 animate-fade-in" style={{ borderColor: 'var(--border)' }}>
            <div className="flex flex-wrap gap-2">
              {['all', ...CATEGORIES].map(c => (
                <button key={c} onClick={() => setCat(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${catFilter === c ? 'bg-brand-500/15 text-brand-400 border-brand-500/35' : 'hover:border-white/20'}`}
                  style={catFilter !== c ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
                  {c}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <button onClick={() => setHideRes(!hideRes)}
                className={`relative w-10 h-5 rounded-full transition-all ${hideRes ? 'bg-brand-500' : 'bg-white/10'}`}>
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${hideRes ? 'translate-x-5' : ''}`} />
              </button>
              <span className="text-sm" style={{ color: 'var(--muted)' }}>Hide resolved</span>
            </label>
          </div>
        )}
      </div>

      {/* Stats */}
      {!loading && displayed.length > 0 && (
        <div className="flex items-center gap-4 flex-wrap text-sm" style={{ color: 'var(--muted)' }}>
          <span>{displayed.length} post{displayed.length !== 1 ? 's' : ''}</span>
          {matchedCount > 0 && <span className="text-brand-400 font-semibold">🔗 {matchedCount} match{matchedCount !== 1 ? 'es' : ''}</span>}
          {urgentPosts.length > 0 && <span className="text-amber-400 font-semibold">⚡ {urgentPosts.length} urgent</span>}
          {hotPosts.length > 0    && <span className="text-orange-400 font-semibold">🔥 {hotPosts.length} hot</span>}
          {showSaved              && <span className="text-brand-400 font-semibold">🔖 Saved only</span>}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Empty */}
      {!loading && displayed.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-7xl mb-4">{showSaved ? '🔖' : '🔍'}</div>
          <h3 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--text)' }}>
            {showSaved ? 'No saved posts' : 'No posts found'}
          </h3>
          <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
            {showSaved ? 'Bookmark posts using the 🔖 icon.' : search ? `No results for "${search}".` : 'Be the first to report a lost or found item!'}
          </p>
        </div>
      )}

      {/* Map view */}
      {!loading && displayed.length > 0 && viewMode === 'map' && (
        <MapView posts={displayed} />
      )}

      {/* Grid view */}
      {!loading && displayed.length > 0 && viewMode === 'grid' && (
        <div className="space-y-6">
          {urgentPosts.length > 0 && (
            <Section label="⚡ Urgent" labelClass="text-amber-400" lineClass="bg-amber-500/20">
              {urgentPosts.map(p => <PostCard key={p.id} {...cardProps(p)} />)}
            </Section>
          )}
          {hotPosts.length > 0 && (
            <Section label="🔥 Hot Items" labelClass="text-orange-400" lineClass="bg-orange-500/20">
              {hotPosts.map(p => <PostCard key={p.id} {...cardProps(p)} />)}
            </Section>
          )}
          {regularPosts.length > 0 && (
            <Section
              label={urgentPosts.length > 0 || hotPosts.length > 0 ? 'All Posts' : ''}
              labelClass="text-slate-500" lineClass="bg-white/8">
              {regularPosts.map(p => <PostCard key={p.id} {...cardProps(p)} />)}
            </Section>
          )}
        </div>
      )}

      {/* Location view */}
      {!loading && displayed.length > 0 && viewMode === 'location' && (
        <div className="space-y-8">
          {Object.entries(locGroups).sort(([, a], [, b]) => b.length - a.length).map(([city, grp]) => (
            <div key={city}>
              <div className="flex items-center gap-2 mb-4">
                <MapPin size={14} className="text-brand-400 shrink-0" />
                <span className="font-display font-bold" style={{ color: 'var(--text)' }}>{city}</span>
                <span className="text-xs px-2 py-0.5 rounded-full border" style={{ color: 'var(--muted)', borderColor: 'var(--border)', background: 'var(--input-bg)' }}>
                  {grp.length} post{grp.length !== 1 ? 's' : ''}
                </span>
                <span className="text-xs text-lost-400">{grp.filter(p => p.type === 'lost').length} lost</span>
                <span className="text-xs text-found-400">{grp.filter(p => p.type === 'found').length} found</span>
                <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
                {grp.map(p => <PostCard key={p.id} {...cardProps(p)} />)}
              </div>
            </div>
          ))}
        </div>
      )}

      {matchModal && (
        <MatchModal post1Id={matchModal.id} post2Id={matchModal.otherId} onClose={() => setMatchModal(null)} />
      )}
    </div>
  )
}
