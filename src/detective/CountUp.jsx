import React, { useEffect, useState } from 'react'
import { prefersReducedMotion } from './motion'

const DURATION_MS = 900

// Counts up to values such as "10+", keeping the suffix.
export default function CountUp({ value }) {
  const target = parseInt(value, 10)
  const suffix = value.replace(/^\d+/, '')
  const [count, setCount] = useState(() => (prefersReducedMotion() ? target : 0))

  useEffect(() => {
    if (prefersReducedMotion()) return
    let raf
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min(Math.max((now - start) / DURATION_MS, 0), 1)
      setCount(Math.round(target * progress))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])

  return <>{count}{suffix}</>
}
