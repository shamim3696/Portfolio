import React, { useEffect, useRef } from 'react'

// Warm torch beam that follows the mouse. Hidden on touch devices in CSS.
export default function Flashlight() {
  const ref = useRef(null)

  useEffect(() => {
    const onMove = (e) => {
      const el = ref.current
      if (!el || e.pointerType === 'touch') return
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      el.style.opacity = '1'
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return <div ref={ref} className="det-flashlight" aria-hidden="true" />
}
