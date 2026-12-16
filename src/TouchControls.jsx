import { useEffect, useRef, useState } from 'react'

const input = () => (window.MG && window.MG.input) || null

// Phone controls: left joystick = move, right side drag = look, buttons = interact / drop / photo / run / pause.
// Shown only on touch devices; hidden again as soon as a real mouse moves (desktop).
export default function TouchControls() {
  const [on, setOn] = useState(() => window.matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window)
  const [run, setRun] = useState(false)
  const base = useRef(null), knob = useRef(null), joy = useRef(null), look = useRef(null)

  useEffect(() => {
    const h = (e) => {
      if (e.pointerType === 'touch') setOn(true)
      else if (e.pointerType === 'mouse') setOn(false)
    }
    window.addEventListener('pointerdown', h, true)
    window.addEventListener('pointermove', h, true)
    return () => { window.removeEventListener('pointerdown', h, true); window.removeEventListener('pointermove', h, true) }
  }, [])
  useEffect(() => { const t = setInterval(() => { const i = input(); if (i) { i.setTouch(on); clearInterval(t) } }, 200); const i = input(); if (i) i.setTouch(on); return () => clearInterval(t) }, [on])

  const jMove = (e) => {
    if (joy.current !== e.pointerId) return
    const r = base.current.getBoundingClientRect()
    let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l }
    knob.current.style.transform = `translate(${dx * 38}px,${dy * 38}px)`
    const i = input(); if (i) { i.joy.x = dx; i.joy.y = dy }
  }
  const jEnd = (e) => {
    if (joy.current !== e.pointerId) return
    joy.current = null; knob.current.style.transform = 'translate(0,0)'
    const i = input(); if (i) { i.joy.x = 0; i.joy.y = 0 }
  }
  const lDown = (e) => { look.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }
  const lMove = (e) => {
    const l = look.current; if (!l || l.id !== e.pointerId) return
    const i = input(); if (i) i.look(e.clientX - l.x, e.clientY - l.y)
    l.x = e.clientX; l.y = e.clientY
  }
  const lEnd = () => { look.current = null }
  const tap = (fn) => (e) => { e.preventDefault(); const i = input(); if (i) fn(i) }

  if (!on) return null
  return (
    <div className="touch-ui">
      <div className="t-look" onPointerDown={lDown} onPointerMove={lMove} onPointerUp={lEnd} onPointerCancel={lEnd} />
      <div className="t-joy" ref={base}
        onPointerDown={(e) => { joy.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); jMove(e) }}
        onPointerMove={jMove} onPointerUp={jEnd} onPointerCancel={jEnd}>
        <div className="t-knob" ref={knob} />
      </div>
      <button className="t-btn" style={{ right: 24, bottom: 40, width: 76, height: 76 }} onPointerDown={tap((i) => i.interact())}>E</button>
      <button className="t-btn" style={{ right: 112, bottom: 24 }} onPointerDown={tap((i) => i.drop())}>✋</button>
      <button className="t-btn" style={{ right: 24, bottom: 128 }} onPointerDown={tap((i) => i.photo())}>📷</button>
      <button className="t-btn" style={{ right: 112, bottom: 100, background: run ? 'var(--ac)' : undefined }} onPointerDown={tap((i) => { i.run = !i.run; setRun(i.run) })}>⚡</button>
      <button className="t-btn" style={{ left: '50%', top: 12, width: 48, height: 48, marginLeft: -24, fontSize: 18 }} onPointerDown={tap((i) => i.pause())}>⏸</button>
    </div>
  )
}
