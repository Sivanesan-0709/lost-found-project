import React, { useState, useEffect } from 'react'
import { RefreshCw, Download, MapPin, Zap, TrendingUp } from 'lucide-react'
import { getStats, exportCSV } from '../api'
import { getScoreStyle, CATEGORY_EMOJI } from '../utils/helpers'
import MatchModal from './MatchModal'
import ActivityFeed from './ActivityFeed'
import MapView from './MapView'

const CAT_COLORS = {
  Electronics:'bg-blue-500', Documents:'bg-yellow-500', Pets:'bg-pink-500',
  Accessories:'bg-purple-500', Clothing:'bg-orange-400', Keys:'bg-cyan-500',
  Bags:'bg-teal-500', Others:'bg-slate-500',
}

const TABS = [
  { id:'overview',  label:'📊 Overview'  },
  { id:'matches',   label:'🔗 Matches'   },
  { id:'hot',       label:'🔥 Hot Items' },
  { id:'locations', label:'📍 Locations' },
  { id:'activity',  label:'⚡ Activity'  },
]

function StatCard({ label, value, icon, sub, border }) {
  return (
    <div className={`glass rounded-2xl p-5 border flex items-center gap-4 hover:-translate-y-0.5 transition-transform ${border || ''}`}
      style={!border ? { borderColor: 'var(--border)' } : {}}>
      <div className="text-2xl shrink-0">{icon}</div>
      <div>
        <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--muted)' }}>{label}</p>
        <p className="font-display font-bold text-3xl mt-0.5" style={{ color: 'var(--text)' }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{sub}</p>}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('overview')
  const [modal,   setModal]   = useState(null)
  const [actKey,  setActKey]  = useState(0)

  const load = async () => {
    setLoading(true)
    try { const r = await getStats(); setStats(r.data) }
    catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-9 h-9 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!stats) return <div className="text-center py-20" style={{ color: 'var(--muted)' }}>Could not load stats.</div>

  const resolvedRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0
  const maxCat = Math.max(...Object.values(stats.categories || {}), 1)

  // Build posts array for map (use matchList data + hotItems)
  const mapPosts = [
    ...(stats.hotItems || []),
    ...(stats.matchList || []).flatMap(m => [m.post1, m.post2]),
  ].filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i && p.lat && p.lng)

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>Admin Dashboard</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>Real-time platform analytics</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { load(); setActKey(k => k + 1) }} className="btn-ghost flex items-center gap-2 text-sm">
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border bg-found-500/10 border-found-500/25 text-found-400 hover:bg-found-500/20">
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      {/* Weekly Summary */}
      {stats.thisWeek && (
        <div className="glass rounded-2xl p-4 border border-brand-500/20" style={{ background: 'rgba(14,165,233,.05)' }}>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-2">📅 This Week</p>
          <div className="flex gap-6 flex-wrap">
            <div><span className="font-display font-bold text-2xl text-white">{stats.thisWeek.reported}</span><span className="text-xs ml-1" style={{ color: 'var(--muted)' }}>reported</span></div>
            <div><span className="font-display font-bold text-2xl text-brand-400">{stats.thisWeek.matches}</span><span className="text-xs ml-1" style={{ color: 'var(--muted)' }}>matches</span></div>
            <div><span className="font-display font-bold text-2xl text-found-400">{stats.thisWeek.resolved}</span><span className="text-xs ml-1" style={{ color: 'var(--muted)' }}>reunited</span></div>
          </div>
        </div>
      )}

      {/* Tab nav */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${tab === t.id ? 'bg-brand-500/15 text-brand-400 border-brand-500/35' : 'hover:border-white/20'}`}
            style={tab !== t.id ? { borderColor: 'var(--border)', color: 'var(--muted)' } : {}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            <StatCard label="Total Posts"  value={stats.total}      icon="📋" />
            <StatCard label="Lost Items"   value={stats.lost}       icon="🔴" border="border-lost-500/20" />
            <StatCard label="Found Items"  value={stats.found}      icon="🟢" border="border-found-500/20" />
            <StatCard label="Resolved"     value={stats.resolved}   icon="✅" border="border-teal-500/20" sub={`${resolvedRate}% rate`} />
            <StatCard label="Urgent"       value={stats.urgent}     icon="⚡" border="border-amber-500/20" />
            <StatCard label="Match Pairs"  value={stats.matchPairs} icon="🔗" border="border-brand-500/20" sub="≥60% confidence" />
          </div>

          {/* Status pipeline counts */}
          {stats.statusCounts && (
            <div className="glass rounded-2xl p-5">
              <h3 className="font-display font-bold mb-4" style={{ color: 'var(--text)' }}>Status Pipeline</h3>
              <div className="flex gap-2">
                {[
                  { key:'reported',   label:'Reported',   color:'#64748b' },
                  { key:'matched',    label:'Matched',    color:'#0ea5e9' },
                  { key:'in-contact', label:'In Contact', color:'#f59e0b' },
                  { key:'resolved',   label:'Resolved',   color:'#22c55e' },
                ].map((s, i, arr) => {
                  const count = stats.statusCounts[s.key] || 0
                  const pct   = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                  return (
                    <React.Fragment key={s.key}>
                      <div className="flex-1 text-center">
                        <div className="h-10 rounded-xl flex items-center justify-center font-display font-bold text-white text-sm"
                          style={{ background: s.color + '33', border: `1px solid ${s.color}55`, color: s.color }}>
                          {count}
                        </div>
                        <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{s.label}</p>
                        <p className="text-xs font-mono" style={{ color: s.color }}>{pct}%</p>
                      </div>
                      {i < arr.length - 1 && <div className="flex items-center text-slate-600 text-xs mt-1">→</div>}
                    </React.Fragment>
                  )
                })}
              </div>
            </div>
          )}

          {/* Resolution bar */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold" style={{ color: 'var(--text)' }}>Resolution Rate</h3>
              <span className="font-mono font-bold text-found-400 text-2xl">{resolvedRate}%</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.07)' }}>
              <div className="h-full bg-gradient-to-r from-found-700 to-found-400 rounded-full transition-all duration-1000" style={{ width: `${resolvedRate}%` }} />
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
              {stats.resolved} of {stats.total} resolved · {stats.totalViews} total views · {stats.totalVotes} upvotes
            </p>
          </div>

          {/* Lost vs Found */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-display font-bold mb-4" style={{ color: 'var(--text)' }}>Lost vs Found</h3>
            <div className="flex h-10 rounded-xl overflow-hidden">
              <div className="bg-gradient-to-r from-lost-700 to-lost-500 flex items-center justify-center text-xs font-bold text-white"
                style={{ width: stats.total > 0 ? `${(stats.lost / stats.total) * 100}%` : '50%' }}>
                {stats.total > 0 ? Math.round((stats.lost / stats.total) * 100) : 0}%
              </div>
              <div className="bg-gradient-to-r from-found-600 to-found-400 flex items-center justify-center text-xs font-bold text-white flex-1">
                {stats.total > 0 ? Math.round((stats.found / stats.total) * 100) : 0}%
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-lost-400 text-xs font-semibold">🔴 Lost ({stats.lost})</span>
              <span className="text-found-400 text-xs font-semibold">🟢 Found ({stats.found})</span>
            </div>
          </div>

          {/* Categories */}
          {Object.keys(stats.categories || {}).length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h3 className="font-display font-bold mb-4" style={{ color: 'var(--text)' }}>By Category</h3>
              <div className="space-y-3">
                {Object.entries(stats.categories).sort(([, a], [, b]) => b - a).map(([cat, count]) => (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-sm w-6">{CATEGORY_EMOJI[cat] || '📦'}</span>
                    <span className="text-sm w-24 shrink-0" style={{ color: 'var(--text)' }}>{cat}</span>
                    <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,.07)' }}>
                      <div className={`h-full rounded-full transition-all duration-700 ${CAT_COLORS[cat] || 'bg-slate-500'}`} style={{ width: `${(count / maxCat) * 100}%` }} />
                    </div>
                    <span className="text-sm font-mono w-5 text-right" style={{ color: 'var(--muted)' }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MATCHES ── */}
      {tab === 'matches' && (
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--muted)' }}>{stats.matchList?.length || 0} match pairs with ≥60% confidence</p>
          {(!stats.matchList || stats.matchList.length === 0) && (
            <div className="glass rounded-2xl p-12 text-center">
              <div className="text-5xl mb-3">🔗</div>
              <p style={{ color: 'var(--muted)' }}>No high-confidence matches yet.</p>
            </div>
          )}
          {stats.matchList?.map((m, i) => {
            const s = getScoreStyle(m.score)
            return (
              <div key={i} className={`glass rounded-2xl p-4 border transition-all hover:brightness-105 ${s.border}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-bold text-sm px-2.5 py-1 rounded-full border ${s.bg} ${s.border} ${s.text}`}>{m.score}%</span>
                    <span className={`text-xs font-semibold ${s.text}`}>{s.label}</span>
                  </div>
                  <button onClick={() => setModal({ id: m.post1.id, otherId: m.post2.id })}
                    className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors font-semibold">
                    <TrendingUp size={12} /> Full Analysis →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  {[m.post1, m.post2].map((p, j) => (
                    <div key={j} className={`p-3 rounded-xl border ${p.type === 'lost' ? 'bg-lost-500/8 border-lost-500/20' : 'bg-found-500/8 border-found-500/20'}`}>
                      <span className={`text-xs font-bold ${p.type === 'lost' ? 'text-lost-400' : 'text-found-400'}`}>{p.type === 'lost' ? '🔴 LOST' : '🟢 FOUND'}</span>
                      <p className="font-display font-bold text-sm mt-1 leading-tight" style={{ color: 'var(--text)' }}>{p.itemName}</p>
                      <p className="text-xs flex items-center gap-1 mt-1" style={{ color: 'var(--muted)' }}><MapPin size={9} />{p.location}</p>
                    </div>
                  ))}
                </div>
                {m.commonKeywords?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.commonKeywords.map(k => (
                      <span key={k} className="bg-brand-500/12 border border-brand-500/25 text-brand-300 text-xs px-2 py-0.5 rounded-full">{k}</span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── HOT ITEMS ── */}
      {tab === 'hot' && (
        <div className="space-y-3">
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Ranked by views + community votes</p>
          {stats.hotItems?.map((item, i) => (
            <div key={item.id} className="glass rounded-2xl p-4 flex items-center gap-4">
              <span className="font-display font-extrabold text-3xl w-8 shrink-0" style={{ color: 'rgba(255,255,255,.12)' }}>#{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>{item.type === 'lost' ? '🔴' : '🟢'} {item.type}</span>
                  {item.isUrgent && <span className="badge-urgent"><Zap size={10} />URGENT</span>}
                </div>
                <p className="font-display font-bold" style={{ color: 'var(--text)' }}>{item.itemName}</p>
                <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: 'var(--muted)' }}><MapPin size={10} />{item.location}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-orange-400 font-display font-bold text-xl">{item.hotScore}</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>hot score</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{item.views || 0}v · {item.upvotes || 0}👍</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── LOCATIONS ── */}
      {tab === 'locations' && (
        <div className="space-y-5">
          {mapPosts.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <h3 className="font-display font-bold mb-3" style={{ color: 'var(--text)' }}>Map Overview</h3>
              <MapView posts={mapPosts} />
            </div>
          )}
          <div className="space-y-3">
            {Object.entries(stats.locationGroups || {}).sort(([, a], [, b]) => b.total - a.total).map(([city, d]) => (
              <div key={city} className="glass rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="text-brand-400" />
                    <span className="font-display font-bold" style={{ color: 'var(--text)' }}>{city}</span>
                  </div>
                  <span className="text-sm" style={{ color: 'var(--muted)' }}>{d.total} posts</span>
                </div>
                <div className="flex h-6 rounded-xl overflow-hidden">
                  {d.lost  > 0 && <div className="bg-lost-500/70 flex items-center justify-center text-xs font-bold text-white" style={{ width: `${(d.lost / d.total) * 100}%` }}>{d.lost}</div>}
                  {d.found > 0 && <div className="bg-found-500/70 flex items-center justify-center text-xs font-bold text-white flex-1">{d.found}</div>}
                </div>
                <div className="flex justify-between mt-1.5">
                  <span className="text-lost-400 text-xs font-semibold">{d.lost} lost</span>
                  <span className="text-found-400 text-xs font-semibold">{d.found} found</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── ACTIVITY ── */}
      {tab === 'activity' && (
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Live event log · auto-refreshes every 8 seconds</p>
          <ActivityFeed refresh={actKey} />
        </div>
      )}

      {modal && <MatchModal post1Id={modal.id} post2Id={modal.otherId} onClose={() => setModal(null)} />}
    </div>
  )
}
