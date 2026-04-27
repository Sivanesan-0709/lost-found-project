import { useState, useEffect } from 'react'
import { timeAgo } from '../utils/helpers'

// Re-renders every 60s so "X minutes ago" stays live
export default function useLiveTime(dateStr) {
  const [label, setLabel] = useState(() => timeAgo(dateStr))
  useEffect(() => {
    setLabel(timeAgo(dateStr))
    const iv = setInterval(() => setLabel(timeAgo(dateStr)), 60000)
    return () => clearInterval(iv)
  }, [dateStr])
  return label
}
