import React, { useEffect, useRef } from 'react'

export default function Confetti({ trigger }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!trigger) return
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ['#f43f5e','#22c55e','#0ea5e9','#f59e0b','#a855f7','#ec4899','#14b8a6','#fbbf24']
    const pieces = Array.from({ length: 200 }, () => ({
      x:  Math.random() * canvas.width,
      y:  -(Math.random() * 400),
      w:  Math.random() * 12 + 4,
      h:  Math.random() * 7  + 3,
      c:  colors[Math.floor(Math.random() * colors.length)],
      r:  Math.random() * 360,
      rs: (Math.random() - .5) * 9,
      sx: (Math.random() - .5) * 3.5,
      sy: Math.random() * 4 + 2,
      op: 1,
    }))

    let raf
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let alive = false
      pieces.forEach(p => {
        p.y += p.sy; p.x += p.sx; p.r += p.rs
        if (p.y > canvas.height * .65) p.op -= .022
        if (p.op > 0) alive = true
        ctx.save()
        ctx.globalAlpha = Math.max(0, p.op)
        ctx.translate(p.x, p.y)
        ctx.rotate(p.r * Math.PI / 180)
        ctx.fillStyle = p.c
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      })
      if (alive) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { if (raf) cancelAnimationFrame(raf) }
  }, [trigger])

  if (!trigger) return null
  return <canvas ref={ref} className="fixed inset-0 pointer-events-none z-[9999]" style={{ width:'100vw', height:'100vh' }} />
}
