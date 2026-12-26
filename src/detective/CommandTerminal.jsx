import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDetective } from './DetectiveContext'
import { SECTIONS, RESUME_URL } from './constants'

const HELP = [
  'ls               list case files',
  'open <file>      open a file, e.g. open projects',
  'whoami           subject summary',
  'resume           open the resume',
  'hire             make contact',
  'clear            clear the screen',
  'exit             close the terminal',
]

const WELCOME = [{ type: 'out', text: "SECURE LINE OPEN. Type 'help' for commands." }]

function findSection(name) {
  return SECTIONS.find(s => s.id === name || s.label.toLowerCase() === name || s.code.toLowerCase() === name)
}

function isTyping(target) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

export default function CommandTerminal() {
  const { phase, setSection } = useDetective()
  const [open,    setOpen]    = useState(false)
  const [lines,   setLines]   = useState(WELCOME)
  const [input,   setInput]   = useState('')
  const [history, setHistory] = useState([])
  const [cursor,  setCursor]  = useState(0)
  const inputRef  = useRef(null)
  const outputRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === '/' && phase === 'active' && !isTyping(e.target)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [lines, open])

  function openSection(name) {
    const target = findSection(name)
    if (!target) return [`FILE NOT FOUND: ${name || '(none)'}. Try 'ls'.`]
    setSection(target.id)
    return [`OPENING ${target.code} · ${target.label.toUpperCase()}...`]
  }

  function execute(command) {
    const [name, ...args] = command.toLowerCase().split(/\s+/)
    switch (name) {
      case 'help':   return HELP
      case 'ls':     return SECTIONS.map(s => `${s.code}  ${s.id}`)
      case 'open':
      case 'cd':     return openSection(args.join(' '))
      case 'whoami': return ['Shamim Al Mamun · Backend Software Engineer', 'NestJS · Kafka · Redis · PostgreSQL · AWS']
      case 'resume':
        window.open(RESUME_URL, '_blank', 'noopener,noreferrer')
        return ['RESUME OPENED IN A NEW TAB.']
      case 'hire':   return ['EXCELLENT DECISION, DETECTIVE.', ...openSection('contact')]
      case 'sudo':   return ["ACCESS GRANTED. Just kidding. Try 'hire'."]
      default:       return openSectionOrFail(name)
    }
  }

  function openSectionOrFail(name) {
    return findSection(name) ? openSection(name) : [`UNKNOWN COMMAND: ${name}. Type 'help'.`]
  }

  function handleSubmit(e) {
    e.preventDefault()
    const command = input.trim()
    if (!command) return
    const nextHistory = [...history, command]
    setHistory(nextHistory)
    setCursor(nextHistory.length)
    setInput('')

    if (command.toLowerCase() === 'clear') return setLines([])
    if (command.toLowerCase() === 'exit')  return setOpen(false)

    const output = execute(command).map(text => ({ type: 'out', text }))
    setLines(l => [...l, { type: 'cmd', text: command }, ...output])
  }

  function handleHistory(e) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const next = Math.min(Math.max(cursor + (e.key === 'ArrowUp' ? -1 : 1), 0), history.length)
    setCursor(next)
    setInput(history[next] ?? '')
  }

  if (phase !== 'active') return null

  return (
    <>
      {!open && (
        <button className="det-term-toggle" onClick={() => setOpen(true)} aria-label="Open command terminal">
          {'>_'} <span className="det-term-hint">PRESS /</span>
        </button>
      )}
      <AnimatePresence>
        {open && (
          <motion.div
            className="det-term"
            role="dialog"
            aria-label="Command terminal"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
          >
            <div className="det-term-bar">
              <span>AGENCY TERMINAL</span>
              <button onClick={() => setOpen(false)} aria-label="Close terminal">✕</button>
            </div>
            <div className="det-term-output" ref={outputRef} aria-live="polite">
              {lines.map((l, i) => (
                <div key={i} className={`det-term-line det-term-line--${l.type}`}>
                  {l.type === 'cmd' && '> '}{l.text}
                </div>
              ))}
            </div>
            <form className="det-term-form" onSubmit={handleSubmit}>
              <span>{'>'}</span>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleHistory}
                aria-label="Command"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
