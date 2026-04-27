import React, { useRef } from 'react'
import { X, Printer } from 'lucide-react'

export default function PrintModal({ post, onClose }) {
  const printRef = useRef(null)

  const handlePrint = () => {
    const content = printRef.current.innerHTML
    const win = window.open('', '_blank')
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Lost Notice — ${post.itemName}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Arial', sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
            .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; }
            .badge-lost  { background: #fff1f2; color: #e11d48; border: 1px solid #fecdd3; }
            .badge-found { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
            h1 { font-size: 28px; font-weight: 900; margin: 12px 0 8px; color: #0f172a; }
            .meta { font-size: 14px; color: #475569; margin: 4px 0; }
            .desc { font-size: 14px; color: #334155; margin: 16px 0; line-height: 1.6; border-left: 3px solid #0ea5e9; padding-left: 12px; }
            .contact-box { background: #f8fafc; border: 2px solid #0ea5e9; border-radius: 8px; padding: 16px; margin-top: 20px; }
            .contact-box h2 { font-size: 16px; color: #0f172a; margin-bottom: 8px; }
            .contact-box p { font-size: 18px; font-weight: 700; color: #0ea5e9; }
            img { width: 100%; max-height: 220px; object-fit: cover; border-radius: 8px; margin: 12px 0; }
            .footer { margin-top: 24px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); win.close() }, 400)
  }

  const isLost = post.type === 'lost'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">

        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Printer size={17} className="text-brand-400" />
            <span className="font-display font-bold" style={{ color: 'var(--text)' }}>Print Lost Notice</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/8 transition-colors" style={{ color: 'var(--muted)' }}>
            <X size={17} />
          </button>
        </div>

        {/* Preview */}
        <div className="p-5">
          <div ref={printRef} className="bg-white text-gray-900 rounded-xl p-6 text-sm shadow-inner">
            <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
              {isLost ? '🔴 LOST ITEM' : '🟢 FOUND ITEM'}
            </span>
            <h1 className="font-bold text-2xl text-gray-900 mt-3 mb-1">{post.itemName}</h1>
            <p className="meta">📦 Category: {post.category}</p>
            <p className="meta">📍 Location: {post.location}</p>
            <p className="meta">🕐 Reported: {new Date(post.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</p>
            {post.imageUrl && <img src={`http://localhost:5000${post.imageUrl}`} alt={post.itemName} />}
            {post.description && <p className="desc">{post.description}</p>}
            <div className="contact-box">
              <h2>📞 If you have information, please contact:</h2>
              <p>{post.contact || 'See original post'}</p>
            </div>
            <p className="footer">Posted on Lost &amp; Found Local • Please share this notice to help reunite this item with its owner.</p>
          </div>

          <button onClick={handlePrint} className="btn-primary w-full mt-4 flex items-center justify-center gap-2">
            <Printer size={16} /> Print / Save as PDF
          </button>
        </div>

      </div>
    </div>
  )
}
