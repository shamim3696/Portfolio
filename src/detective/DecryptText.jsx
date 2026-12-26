import React, { useEffect, useState } from 'react'
import { prefersReducedMotion } from './motion'

const GLYPHS = '█▓▒#%&@$01XZ'
const STEP_MS = 32

function scramble(text, revealed) {
  return [...text].map((ch, i) =>
    i < revealed || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
  ).join('')
}

export default function DecryptText({ text }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text : scramble(text, 0)))

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(text)
      return
    }
    let revealed = 0
    const timer = setInterval(() => {
      revealed += 0.8
      setShown(scramble(text, revealed))
      if (revealed >= text.length) clearInterval(timer)
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [text])

  return (
    <>
      <span className="det-sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </>
  )
}
