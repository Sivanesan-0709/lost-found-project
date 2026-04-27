import React, { useState, useEffect } from 'react'

import Login from "./components/Login";
import Signup from "./components/Signup";

import {
  Plus,
  LayoutDashboard,
  List,
  Activity,
  Sparkles,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react'

import PostForm from './components/PostForm'
import PostList from './components/PostList'
import AdminDashboard from './components/AdminDashboard'
import ActivityFeed from './components/ActivityFeed'

import { ToastProvider, useToast } from './context/ToastContext'
import { AppProvider, useApp } from './context/AppContext'

/* ── Translations ─────────────────────────────────────────── */
const I18N = {
  en: {
    title: 'Lost & Found',
    sub: 'Local Community Board',
    posts: 'Posts',
    dashboard: 'Dashboard',
    activity: 'Activity',
    report: 'Report Item',
    pressN: 'Press N to report',
    login: 'Login',
    signup: 'Signup',

    heroTitle1: 'Reconnecting',
    heroTitle2: 'Lost Items',
    heroTitle3: 'with Their Owners',

    heroSub:
      'Report a lost or found item. Our intelligent matching engine instantly detects potential matches and connects the right people.',

    lostBtn: '🔴 I Lost Something',
    foundBtn: '🟢 I Found Something',

    features: [
      'Smart AI Matching',
      'Match Score Breakdown',
      'Live Map View',
      'Comments',
      'Bookmarks',
      'Status Pipeline',
      'Print Notice',
      'Language Toggle',
      'WhatsApp Contact',
      'CSV Export',
      'Confetti 🎉',
    ],
  },

  ta: {
    title: 'தொலைந்தது & கிடைத்தது',
    sub: 'உள்ளூர் சமூக பலகை',
    posts: 'பதிவுகள்',
    dashboard: 'டாஷ்போர்டு',
    activity: 'நடவடிக்கை',
    report: 'புகாரளிக்கவும்',
    pressN: 'N அழுத்தவும்',
    login: 'உள்நுழை',
    signup: 'பதிவு செய்',

    heroTitle1: 'மீண்டும் இணைக்கிறது',
    heroTitle2: 'தொலைந்த பொருட்களை',
    heroTitle3: 'அவற்றின் உரிமையாளர்களுடன்',

    heroSub:
      'தொலைந்த அல்லது கண்டுபிடிக்கப்பட்ட பொருளை புகாரளிக்கவும். எங்கள் AI பொருத்தக் கண்டறிதல் உடனடியாக சாத்தியமான பொருத்தங்களைக் கண்டறிகிறது.',

    lostBtn: '🔴 என்னுடையது தொலைந்தது',
    foundBtn: '🟢 நான் ஒன்று கண்டேன்',

    features: [
      'AI பொருத்தம்',
      'பொருத்த மதிப்பெண்',
      'நேரடி வரைபடம்',
      'கருத்துகள்',
      'புக்மார்க்குகள்',
      'நிலை குழாய்',
      'அச்சு அறிவிப்பு',
      'மொழி மாற்றம்',
      'WhatsApp',
      'CSV ஏற்றுமதி',
    ],
  },
}

/* ── Header ───────────────────────────────────────────────── */
function Header({
  tab,
  setTab,
  onReport,
  postCount,
  mobileOpen,
  setMobileOpen,
  setShowLogin,
  setShowSignup
}) {

  const { darkMode, setDarkMode, lang, setLang } = useApp()

  const T = I18N[lang]

  const user = JSON.parse(localStorage.getItem("user"))

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    window.location.reload()
  }

  const TABS = [
    { id: 'posts', label: T.posts, icon: <List size={15} /> },
    { id: 'dashboard', label: T.dashboard, icon: <LayoutDashboard size={15} /> },
    { id: 'activity', label: T.activity, icon: <Activity size={15} /> },
  ]

  return (
    <header className="sticky top-0 z-30 glass border-b" style={{ borderColor: 'var(--border)' }}>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">

        {/* Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lost-500 via-brand-500 to-found-500 flex items-center justify-center shadow-lg text-lg">
            🔍
          </div>

          <div className="hidden sm:block">
            <p className="font-display font-extrabold text-lg leading-none" style={{ color: 'var(--text)' }}>
              {T.title.split('&')[0]}
              <span className="text-brand-400">&</span>
              {T.title.split('&')[1]}
            </p>

            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {T.sub}
            </p>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">

          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                tab === t.id
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                  : 'hover:bg-white/5'
              }`}
              style={tab !== t.id ? { color: 'var(--muted)' } : {}}
            >

              {t.icon}
              {t.label}

              {t.id === 'posts' && postCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                  {postCount > 9 ? '9+' : postCount}
                </span>
              )}
            </button>
          ))}

        </nav>

        {/* Right */}
        <div className="flex items-center gap-2">

          {/* AUTH */}

          {!user ? (
            <>
              <button
                onClick={() => setShowLogin(true)}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-semibold"
              >
                {T.login}
              </button>

              <button
                onClick={() => setShowSignup(true)}
                className="px-4 py-2 rounded-xl bg-pink-500 text-white font-semibold"
              >
                {T.signup}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">

              <div className="text-sm text-white hidden sm:block">
                👋 {user.name}
              </div>

              <button
                onClick={logout}
                className="px-4 py-2 rounded-xl bg-red-500 text-white font-semibold"
              >
                Logout
              </button>

            </div>
          )}

          {/* Language toggle */}
          <button
            onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all hover:bg-white/8"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            {lang === 'en' ? 'தமிழ்' : 'ENG'}
          </button>

          {/* Dark/light */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl hover:bg-white/8 transition-colors"
            style={{ color: 'var(--muted)' }}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Report */}
          <button
            onClick={onReport}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus size={15} />

            <span className="hidden sm:inline">
              {T.report}
            </span>

            <span className="sm:hidden">+</span>
          </button>

          {/* Mobile */}
          <button
            className="md:hidden p-2 rounded-xl hover:bg-white/8 transition-colors"
            style={{ color: 'var(--muted)' }}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>

        </div>
      </div>
    </header>
  )
}

/* ── Hero ─────────────────────────────────────────────────── */
function Hero({ onReport }) {

  const { lang } = useApp()

  const T = I18N[lang]

  return (
    <div className="relative overflow-hidden rounded-3xl glass mb-8 px-6 py-10 sm:px-10 sm:py-14">

      <div className="relative z-10 max-w-2xl">

        <div className="flex flex-wrap items-center gap-2 mb-5">

          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-400 px-3 py-1.5 rounded-full border border-brand-500/25">
            <Sparkles size={11} />
            AI-Powered Matching
          </span>

        </div>

        <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.1] mb-4" style={{ color: 'var(--text)' }}>

          {T.heroTitle1}
          <span className="text-gradient"> {T.heroTitle2}</span>

          <br />

          {T.heroTitle3}

        </h1>

        <p className="text-base sm:text-lg leading-relaxed mb-6 max-w-xl" style={{ color: 'var(--muted)' }}>
          {T.heroSub}
        </p>

        <div className="flex flex-wrap gap-3 mb-6">

          <button
            onClick={() => onReport('lost')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-display font-bold text-white"
            style={{ background: 'linear-gradient(135deg,#be123c,#f43f5e)' }}
          >
            {T.lostBtn}
          </button>

          <button
            onClick={() => onReport('found')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-display font-bold text-white"
            style={{ background: 'linear-gradient(135deg,#15803d,#22c55e)' }}
          >
            {T.foundBtn}
          </button>

        </div>

      </div>
    </div>
  )
}

/* ── AppInner ─────────────────────────────────────────────── */
function AppInner() {

  const { addToast } = useToast()

  const { lang } = useApp()

  const T = I18N[lang]

  const [tab, setTab] = useState('posts')

  const [showForm, setShowForm] = useState(false)

  const [refresh, setRefresh] = useState(0)

  const [actRefresh, setActRefresh] = useState(0)

  const [highlight, setHighlight] = useState(null)

  const [postCount, setPostCount] = useState(0)

  const [mobileOpen, setMobile] = useState(false)

  const [showLogin, setShowLogin] = useState(false)

  const [showSignup, setShowSignup] = useState(false)

  useEffect(() => {

    const fn = (e) => {

      const tag = document.activeElement?.tagName

      if (
        (e.key === 'n' || e.key === 'N') &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        tag !== 'SELECT'
      ) {
        setShowForm(true)
      }

      if (e.key === 'Escape') {
        setShowForm(false)
      }
    }

    window.addEventListener('keydown', fn)

    return () => window.removeEventListener('keydown', fn)

  }, [])

  const handlePostCreated = () => {
    setRefresh(k => k + 1)
    setActRefresh(k => k + 1)
    setPostCount(c => c + 1)
    setTab('posts')
  }

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: 'var(--bg)' }}>

      <Header
        tab={tab}
        setTab={setTab}
        onReport={() => setShowForm(true)}
        postCount={postCount}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobile}
        setShowLogin={setShowLogin}
        setShowSignup={setShowSignup}
      />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {tab === 'posts' && (
          <div className="animate-fade-in">

            <Hero onReport={() => setShowForm(true)} />

            <PostList
              refresh={refresh}
              highlightId={highlight}
            />

          </div>
        )}

        {tab === 'dashboard' && (
          <AdminDashboard />
        )}

        {tab === 'activity' && (
          <div className="max-w-2xl mx-auto animate-fade-in space-y-5">

            <div>

              <h2 className="font-display font-bold text-2xl" style={{ color: 'var(--text)' }}>
                {T.activity} Feed
              </h2>

            </div>

            <ActivityFeed refresh={actRefresh} />

          </div>
        )}

      </main>

      {showForm && (
        <PostForm
          lang={lang}
          onPostCreated={handlePostCreated}
          onClose={() => setShowForm(false)}
        />
      )}

      {showLogin && (
        <Login onClose={() => setShowLogin(false)} />
      )}

      {showSignup && (
        <Signup onClose={() => setShowSignup(false)} />
      )}

    </div>
  )
}

/* ── Root ─────────────────────────────────────────────────── */
export default function App() {

  return (
    <AppProvider>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </AppProvider>
  )
}