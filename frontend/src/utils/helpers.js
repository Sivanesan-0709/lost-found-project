export const CATEGORIES = ['Electronics','Documents','Pets','Accessories','Clothing','Keys','Bags','Others']

export const CATEGORY_EMOJI = {
  Electronics:'📱', Documents:'📄', Pets:'🐾', Accessories:'👜',
  Clothing:'👕', Keys:'🔑', Bags:'🎒', Others:'📦',
}

export const STATUS_PIPELINE = [
  { key:'reported',   label:'Reported',   color:'#64748b' },
  { key:'matched',    label:'Matched',    color:'#0ea5e9' },
  { key:'in-contact', label:'In Contact', color:'#f59e0b' },
  { key:'resolved',   label:'Resolved',   color:'#22c55e' },
]

export function getScoreStyle(score) {
  if (score >= 80) return { text:'text-found-400', bg:'bg-found-500/10', border:'border-found-500/30', bar:'bg-found-500',  label:'Strong Match'   }
  if (score >= 50) return { text:'text-amber-400',  bg:'bg-amber-500/10', border:'border-amber-500/30', bar:'bg-amber-500',  label:'Possible Match' }
  return               { text:'text-lost-400',   bg:'bg-lost-500/10',  border:'border-lost-500/25',  bar:'bg-lost-400',   label:'Weak Match'     }
}

export function timeAgo(dateStr) {
  try {
    const diff = Date.now() - new Date(dateStr).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 1)  return 'just now'
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
  } catch { return '' }
}

export function extractCity(loc) {
  if (!loc) return 'Unknown'
  const parts = loc.split(',')
  return (parts[parts.length - 1] || parts[0] || 'Unknown').trim()
}

export function generateUserId() {
  return 'user_' + Math.random().toString(36).slice(2, 9)
}
