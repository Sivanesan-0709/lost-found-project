import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { STATUS_PIPELINE } from '../utils/helpers'
import { updateStatus } from '../api'
import { useToast } from '../context/ToastContext'

export default function StatusPipeline({ post, onUpdate }) {
  const { addToast } = useToast()
  const [open, setOpen] = useState(false)
  const currentIdx = STATUS_PIPELINE.findIndex(s => s.key === (post.status || 'reported'))

  const handleStep = async (key, idx) => {
    if (idx < currentIdx) return   // can't go backwards
    try {
      const r = await updateStatus(post.id, key)
      onUpdate?.(r.data)
      addToast(`📋 Status → ${key}`, 'success')
      setOpen(false)
    } catch { addToast('Failed to update status', 'error') }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border transition-all hover:brightness-110"
        style={{ borderColor:'var(--border)', background:'var(--input-bg)', color:'var(--text)' }}
      >
        <span style={{ color: STATUS_PIPELINE[currentIdx]?.color }}>●</span>
        {STATUS_PIPELINE[currentIdx]?.label || 'Reported'}
        <ChevronDown size={11} />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 glass rounded-xl overflow-hidden shadow-2xl z-20 w-40 animate-fade-in">
          {STATUS_PIPELINE.map((s, idx) => (
            <button
              key={s.key}
              onClick={() => handleStep(s.key, idx)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-left transition-all
                ${idx === currentIdx ? 'opacity-100' : idx < currentIdx ? 'opacity-40 cursor-not-allowed' : 'hover:brightness-110'}
              `}
              style={{ color: idx <= currentIdx ? s.color : 'var(--muted)' }}
            >
              <span>{idx < currentIdx ? '✓' : idx === currentIdx ? '●' : '○'}</span>
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
