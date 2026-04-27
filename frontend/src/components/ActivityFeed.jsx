import React, { useState, useEffect } from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import { getActivity } from '../api'
import { timeAgo } from '../utils/helpers'

const DOT = {
  lost:'bg-lost-500', found:'bg-found-500', match:'bg-brand-500',
  resolved:'bg-teal-500', deleted:'bg-slate-500', comment:'bg-purple-500', status:'bg-amber-500',
}

export default function ActivityFeed({ refresh }) {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try { const r = await getActivity(); setItems(r.data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [refresh])
  useEffect(() => { const iv = setInterval(load, 8000); return () => clearInterval(iv) }, [])

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor:'var(--border)' }}>
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-brand-400" />
          <span className="font-display font-bold text-sm" style={{ color:'var(--text)' }}>Live Activity</span>
          <span className="w-2 h-2 rounded-full bg-found-500 animate-pulse" />
        </div>
        <button onClick={load} style={{ color:'var(--muted)' }} className="hover:text-slate-300 transition-colors">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto divide-y" style={{ borderColor:'var(--border)' }}>
        {loading && [...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-3 items-start p-3.5">
            <div className="w-2 h-2 mt-1.5 rounded-full skeleton shrink-0" />
            <div className="flex-1 space-y-2"><div className="h-3 skeleton rounded w-full" /><div className="h-2 skeleton rounded w-2/5" /></div>
          </div>
        ))}
        {!loading && items.length === 0 && <div className="p-8 text-center text-sm" style={{ color:'var(--muted)' }}>No activity yet</div>}
        {!loading && items.map((item, i) => (
          <div key={item.id} className="flex gap-3 items-start px-4 py-3 hover:bg-white/3 transition-colors animate-act-in" style={{ animationDelay:`${i * .04}s` }}>
            <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${DOT[item.type] || 'bg-slate-500'}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs leading-relaxed line-clamp-2" style={{ color:'var(--text)' }}>{item.message}</p>
              <p className="text-xs mt-0.5" style={{ color:'var(--muted)' }}>{timeAgo(item.createdAt)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}