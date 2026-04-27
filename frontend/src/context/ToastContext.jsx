import React, { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, AlertCircle, Info, Link2, X } from 'lucide-react'

const Ctx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 5000, onClick = null) => {
    const id = Date.now() + Math.random()
    setToasts(p => [...p, { id, message, type, leaving: false, onClick }])
    setTimeout(() => {
      setToasts(p => p.map(t => t.id === id ? { ...t, leaving: true } : t))
      setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 350)
    }, duration)
  }, [])

  const remove = useCallback((id) => {
    setToasts(p => p.map(t => t.id === id ? { ...t, leaving: true } : t))
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 350)
  }, [])

  return (
    <Ctx.Provider value={{ addToast }}>
      {children}
      <div className="fixed top-5 right-5 z-[999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map(t => <Toast key={t.id} t={t} onRemove={remove} />)}
      </div>
    </Ctx.Provider>
  )
}

function Toast({ t, onRemove }) {
  const icons = {
    success: <CheckCircle size={17} className="text-found-400 shrink-0" />,
    error:   <AlertCircle size={17} className="text-lost-400 shrink-0" />,
    match:   <Link2      size={17} className="text-brand-400 shrink-0" />,
    info:    <Info       size={17} className="text-slate-400 shrink-0" />,
  }
  const borders = { success:'border-found-500/35', error:'border-lost-500/35', match:'border-brand-500/35', info:'border-white/10' }

  return (
    <div
      onClick={() => { if (t.onClick) { t.onClick(); onRemove(t.id) } }}
      className={`pointer-events-auto glass rounded-2xl px-4 py-3.5 flex items-start gap-3 border shadow-2xl
        ${borders[t.type] || 'border-white/10'}
        ${t.leaving ? 'animate-toast-out' : 'animate-toast-in'}
        ${t.onClick ? 'cursor-pointer hover:brightness-110 active:scale-[.98] transition-all' : ''}`}
    >
      {icons[t.type]}
      <div className="flex-1">
        <p className="text-sm leading-relaxed" style={{ color:'var(--text)' }}>{t.message}</p>
        {t.onClick && <p className="text-xs text-brand-400 mt-1 font-semibold">👆 Tap to view →</p>}
      </div>
      <button
        onClick={e => { e.stopPropagation(); onRemove(t.id) }}
        className="text-slate-500 hover:text-slate-300 transition-colors shrink-0 mt-0.5"
      >
        <X size={13} />
      </button>
    </div>
  )
}

export const useToast = () => useContext(Ctx)
