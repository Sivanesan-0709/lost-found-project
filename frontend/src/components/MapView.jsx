import React, { useEffect, useRef } from 'react'

export default function MapView({ posts }) {
  const mapRef    = useRef(null)
  const instanceRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!window.L) return
    const L = window.L

    if (instanceRef.current) {
      instanceRef.current.remove()
      instanceRef.current = null
    }

    const map = L.map(mapRef.current, { zoomControl: true, scrollWheelZoom: false }).setView([13.0827, 80.2707], 12)
    instanceRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    const validPosts = posts.filter(p => p.lat && p.lng)
    validPosts.forEach(post => {
      const isLost = post.type === 'lost'
      const color  = isLost ? '#f43f5e' : '#22c55e'

      const icon = L.divIcon({
        className: '',
        html: `<div style="
          width:32px;height:32px;border-radius:50% 50% 50% 0;
          background:${color};border:3px solid white;
          transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,.4);
          display:flex;align-items:center;justify-content:center;
        "><div style="transform:rotate(45deg);font-size:13px;">${isLost ? '🔴' : '🟢'}</div></div>`,
        iconSize:   [32, 32],
        iconAnchor: [16, 32],
        popupAnchor:[0, -32],
      })

      const waLink = post.contact?.replace(/\D/g,'').length >= 10
        ? `<a href="https://wa.me/91${post.contact.replace(/\D/g,'')}?text=${encodeURIComponent('Hi! I saw your post on Lost & Found Local about "' + post.itemName + '".')}" target="_blank" style="color:#25D366;font-weight:600;font-size:11px;">💬 WhatsApp</a>`
        : ''

      const popup = `
        <div style="min-width:180px;max-width:220px;font-family:'DM Sans',sans-serif;">
          <div style="font-weight:700;font-size:13px;margin-bottom:4px;color:var(--text,#e2e8f0)">${post.itemName}</div>
          <span style="background:${color}22;color:${color};border:1px solid ${color}44;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;text-transform:uppercase;">${post.type}</span>
          <div style="font-size:11px;color:#94a3b8;margin-top:6px;">📍 ${post.location}</div>
          ${post.contact ? `<div style="font-size:11px;color:#94a3b8;margin-top:2px;">📞 ${post.contact}</div>` : ''}
          ${waLink ? `<div style="margin-top:6px;">${waLink}</div>` : ''}
        </div>`

      L.marker([post.lat, post.lng], { icon }).addTo(map).bindPopup(popup)
    })

    if (validPosts.length > 0) {
      const group = L.featureGroup(validPosts.map(p => L.marker([p.lat, p.lng])))
      map.fitBounds(group.getBounds().pad(0.2))
    }

    return () => { if (instanceRef.current) { instanceRef.current.remove(); instanceRef.current = null } }
  }, [posts])

  // Load Leaflet JS if not present
  useEffect(() => {
    if (window.L) return
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => { /* trigger re-render on next mount */ }
    document.head.appendChild(script)
  }, [])

  const validCount = posts.filter(p => p.lat && p.lng).length

  return (
    <div className="space-y-2">
      <p className="text-xs" style={{ color:'var(--muted)' }}>
        Showing {validCount} of {posts.length} posts on map (posts with location coordinates)
      </p>
      <div ref={mapRef} className="w-full rounded-2xl border overflow-hidden" style={{ height:'420px', borderColor:'var(--border)' }} />
    </div>
  )
}
