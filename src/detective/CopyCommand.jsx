import React, { useState } from 'react'

export default function CopyCommand({ command }) {
  const [label, setLabel] = useState('COPY')

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setLabel('COPIED')
    } catch {
      setLabel('SELECT TO COPY')
    }
    setTimeout(() => setLabel('COPY'), 1800)
  }

  return (
    <div className="det-copy">
      <code>$ {command}</code>
      <button onClick={copy} aria-live="polite">{label}</button>
    </div>
  )
}
