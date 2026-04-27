import React, { createContext, useContext, useState, useEffect } from 'react'
import { generateUserId } from '../utils/helpers'

const Ctx = createContext(null)

export function AppProvider({ children }) {
  const [darkMode,  setDarkMode]  = useState(true)
  const [savedIds,  setSavedIds]  = useState([])
  const [userId]                  = useState(generateUserId)
  const [lang,      setLang]      = useState('en')   // 'en' | 'ta'

  useEffect(() => {
    document.body.classList.toggle('light', !darkMode)
    document.body.style.backgroundColor = darkMode ? '#080c18' : '#f0f4fc'
  }, [darkMode])

  const toggleSave = (id) =>
    setSavedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  return (
    <Ctx.Provider value={{ darkMode, setDarkMode, savedIds, toggleSave, userId, lang, setLang }}>
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)
