import React, { useEffect, useState } from 'react'

const STEP_MS = 750

function buildFrames({ steps, fault }, withFault) {
  const frames = steps.map((s, node) => ({ node, state: 'ok', log: s.log }))
  if (!withFault) return frames

  const failed = { node: fault.at, state: 'fail', log: fault.log }
  if (!fault.recovery) return [...frames.slice(0, fault.at), failed]
  const recovered = { node: fault.at, state: 'recovered', log: fault.recovery }
  return [...frames.slice(0, fault.at), failed, recovered, ...frames.slice(fault.at + 1)]
}

function resultText(frames) {
  if (frames.at(-1).state === 'fail') return 'STOPPED SAFELY'
  return frames.some(f => f.state === 'recovered') ? 'RECOVERED · COMPLETE' : 'COMPLETE'
}

function FlowRunner({ flow }) {
  const [frames, setFrames] = useState([])
  const [shown,  setShown]  = useState(0)
  const running = shown < frames.length

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setShown(n => n + 1), STEP_MS)
    return () => clearTimeout(timer)
  }, [running, shown])

  function run(withFault) {
    setFrames(buildFrames(flow, withFault))
    setShown(1)
  }

  const visible = frames.slice(0, shown)
  const current = visible.at(-1)
  const stateOf = node => visible.findLast(f => f.node === node)?.state ?? 'idle'

  return (
    <>
      <ol className="det-flow-track">
        {flow.steps.map((s, i) => (
          <li
            key={s.label}
            className={`det-flow-node det-flow-node--${stateOf(i)} ${running && current?.node === i ? 'det-flow-node--current' : ''}`}
          >
            {s.label}
          </li>
        ))}
      </ol>

      <div className="det-flow-log" aria-live="polite">
        {visible.length === 0 && <div>Run it, or break it and see what the system does.</div>}
        {visible.map((f, i) => (
          <div key={i} className={`det-flow-log--${f.state}`}>{'>'} {f.log}</div>
        ))}
        {frames.length > 0 && !running && <div className="det-flow-result">{resultText(frames)}</div>}
      </div>

      <div className="det-flow-actions">
        <button className="det-flow-btn" disabled={running} onClick={() => run(false)}>▶ Run</button>
        <button className="det-flow-btn det-flow-btn--fault" disabled={running} onClick={() => run(true)}>⚡ {flow.fault.button}</button>
      </div>
    </>
  )
}

export default function CaseFlow({ flows }) {
  const [active, setActive] = useState(0)
  const flow = flows[active]

  return (
    <div className="det-flow">
      <div className="det-evidence-label">SIMULATION{flows.length === 1 && ` · ${flow.title}`}</div>
      {flows.length > 1 && (
        <div className="det-filter-row det-flow-tabs" role="group" aria-label="Choose a simulation">
          {flows.map((f, i) => (
            <button key={f.title} className="det-filter" aria-pressed={i === active} onClick={() => setActive(i)}>
              {f.title}
            </button>
          ))}
        </div>
      )}
      {/* The key resets the run when another simulation is chosen */}
      <FlowRunner key={flow.title} flow={flow} />
    </div>
  )
}
