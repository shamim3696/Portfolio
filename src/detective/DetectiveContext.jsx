import React, { createContext, useCallback, useContext, useEffect, useState, useRef } from 'react'
import { SECTIONS } from './constants'

const Ctx = createContext(null)
const VISITED_KEY = 'det-visited'

function sectionFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '')
  return SECTIONS.some(s => s.id === id) ? id : null
}

// Returning visitors and direct section links skip the intro.
function shouldSkipIntro() {
  if (sectionFromHash()) return true
  try {
    return localStorage.getItem(VISITED_KEY) === '1'
  } catch {
    return false
  }
}

export function DetectiveProvider({ children }) {
  const [section,  setSectionState] = useState(() => sectionFromHash() ?? 'home')
  const [phase,    setPhase]        = useState(() => (shouldSkipIntro() ? 'active' : 'intro')) // 'intro' | 'entering' | 'active'
  const camTargetRef = useRef(phase === 'active' ? { x: 4.5, y: 2.8, z: 6 } : { x: 0, y: 3.5, z: 13 })

  const setSection = useCallback((id) => {
    setSectionState(id)
    if (sectionFromHash() !== id) window.location.hash = id
  }, [])

  // Keep the section in step with the browser's Back / Forward buttons
  useEffect(() => {
    const onHashChange = () => setSectionState(sectionFromHash() ?? 'home')
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (phase !== 'active') return
    try {
      localStorage.setItem(VISITED_KEY, '1')
    } catch { /* storage blocked: the intro simply plays again */ }
  }, [phase])

  return (
    <Ctx.Provider value={{ section, setSection, phase, setPhase, camTargetRef }}>
      {children}
    </Ctx.Provider>
  )
}

export const useDetective = () => useContext(Ctx)
