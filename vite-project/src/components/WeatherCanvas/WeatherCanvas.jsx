import { useEffect, useRef } from 'react'
import { useRealm } from '../../systems/RealmContext'

// Lightweight single-canvas atmospheric weather engine
// Supports: snow, embers, storm, dust, petals, smoke, mist
// Automatically pauses when tab is hidden or when particles/reducedMotion disabled.

export default function WeatherCanvas() {
  const canvasRef = useRef(null)
  const { activeWeather, chronicle, globalMode } = useRealm()

  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const enabled =
    !prefersReduced &&
    chronicle.settings.particles &&
    !chronicle.settings.reducedMotion &&
    chronicle.settings.animations !== 'low'

  useEffect(() => {
    if (!enabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const mode = globalMode === 'white-walker' ? 'snow' : globalMode === 'dragon' ? 'embers' : activeWeather
    const isMobile = width < 768
    const baseCount = mode === 'storm' ? 68 : mode === 'snow' ? 54 : mode === 'embers' ? 42 : 28
    const count = isMobile ? Math.max(12, Math.round(baseCount * 0.45)) : baseCount

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r:
        mode === 'snow'
          ? 1.2 + Math.random() * 2.5
          : mode === 'embers'
          ? 1.1 + Math.random() * 2.2
          : mode === 'petals'
          ? 2.2 + Math.random() * 2.4
          : 1 + Math.random() * 1.8,
      vx:
        mode === 'storm'
          ? -3.5 - Math.random() * 2
          : mode === 'snow'
          ? -0.5 + Math.random() * 1.2
          : mode === 'embers'
          ? -0.6 + Math.random() * 1.2
          : -0.3 + Math.random() * 0.6,
      vy:
        mode === 'storm'
          ? 9 + Math.random() * 6
          : mode === 'embers'
          ? -(0.8 + Math.random() * 1.7)
          : mode === 'smoke' || mode === 'mist'
          ? -(0.25 + Math.random() * 0.5)
          : 0.45 + Math.random() * 1.1,
      alpha: 0.16 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }))

    let rafId = 0
    const render = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render)
        return
      }
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.phase += 0.015
        p.x += p.vx + (mode === 'snow' || mode === 'petals' ? Math.sin(p.phase) * 0.4 : 0)
        p.y += p.vy

        if (p.y > height + 12) {
          p.y = -12
          p.x = Math.random() * width
        } else if (p.y < -12) {
          p.y = height + 12
          p.x = Math.random() * width
        }
        if (p.x > width + 12) p.x = -12
        if (p.x < -12) p.x = width + 12

        ctx.save()
        if (mode === 'storm') {
          ctx.strokeStyle = `rgba(175, 200, 220, ${p.alpha * 0.7})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x - 4, p.y + 14)
          ctx.stroke()
        } else if (mode === 'embers') {
          ctx.fillStyle = `rgba(235, 96, 30, ${p.alpha * 0.28})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 2.4, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = `rgba(245, 138, 52, ${p.alpha})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else if (mode === 'snow') {
          ctx.fillStyle = `rgba(210, 232, 248, ${p.alpha})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else if (mode === 'petals') {
          ctx.fillStyle = `rgba(218, 178, 84, ${p.alpha * 0.65})`
          ctx.translate(p.x, p.y)
          ctx.rotate(p.phase)
          ctx.beginPath()
          ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.65, 0, 0, Math.PI * 2)
          ctx.fill()
        } else if (mode === 'smoke' || mode === 'mist') {
          ctx.fillStyle = `rgba(200, 190, 175, ${p.alpha * 0.2})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r * 7, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // warm dust motes
          ctx.fillStyle = `rgba(201, 168, 76, ${p.alpha * 0.55})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [activeWeather, enabled, globalMode])

  if (!enabled) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 15,
      }}
    />
  )
}
