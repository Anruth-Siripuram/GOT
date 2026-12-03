import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Flame, Link2, Play } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import { useResponsiveCanvas } from './useResponsiveCanvas'

const LOGICAL_W = 680
const LOGICAL_H = 360

const BW_DIFFS = {
  squire: { label: 'Squire (Easy)', speedMult: 0.65, spawnEvery: 68, gateHp: 5, fireEvery: 14 },
  knight: { label: 'Knight (Normal)', speedMult: 0.92, spawnEvery: 50, gateHp: 4, fireEvery: 16 },
  lord: { label: 'Lord (Hard)', speedMult: 1.22, spawnEvery: 36, gateHp: 3, fireEvery: 18 },
  king: { label: 'King (Extreme)', speedMult: 1.5, spawnEvery: 26, gateHp: 2, fireEvery: 20 },
}

export default function BlackwaterGame({ paused = false, onHudChange }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const [difficulty, setDifficulty] = useState('squire')
  const [playing, setPlaying] = useState(false)
  const [over, setOver] = useState(false)
  const [hud, setHud] = useState({ score: 0, sunk: 0, gateHp: 5, maxHp: 5, chainCd: 0 })

  const stateRef = useRef(null)
  const pausedRef = useRef(paused)
  const targetXRef = useRef(340)
  const touchSteerRef = useRef({ left: false, right: false })
  const { chronicle, recordGameResult, unlockAchievement, navigateRealm } = useRealm()

  useResponsiveCanvas(stageRef, canvasRef, LOGICAL_W, LOGICAL_H)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    onHudChange?.({
      score: hud.score,
      statusBadge: playing ? `SUNK ${hud.sunk} · MUD GATE ${hud.gateHp}/${hud.maxHp}` : 'BLACKWATER BAY',
      canPause: playing,
    })
  }, [hud.score, hud.sunk, hud.gateHp, hud.maxHp, playing, onHudChange])

  const startGame = () => {
    const cfg = BW_DIFFS[difficulty]
    soundEngine.playFire()
    targetXRef.current = 340
    stateRef.current = {
      cfg,
      frame: 0,
      bargeX: 340,
      score: 0,
      sunk: 0,
      gateHp: cfg.gateHp,
      maxHp: cfg.gateHp,
      chainTimer: 0,
      chainCd: 0,
      shots: [],
      ships: [],
      blasts: [],
    }
    setHud({ score: 0, sunk: 0, gateHp: cfg.gateHp, maxHp: cfg.gateHp, chainCd: 0 })
    setOver(false)
    setPlaying(true)
  }

  useEffect(() => {
    if (!playing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let active = true
    let rafId = 0
    const keys = { left: false, right: false }

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true
      if (e.key === ' ') {
        e.preventDefault()
        const st = stateRef.current
        if (st && st.chainCd <= 0 && !pausedRef.current) {
          soundEngine.playSword()
          st.chainTimer = 240
          st.chainCd = 480
        }
      }
    }
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const loop = () => {
      if (!active || !stateRef.current) return
      if (pausedRef.current) {
        rafId = requestAnimationFrame(loop)
        return
      }
      ctx.setTransform(canvas.width / LOGICAL_W, 0, 0, canvas.height / LOGICAL_H, 0, 0)
      const st = stateRef.current
      const cfg = st.cfg
      st.frame++

      if (st.chainTimer > 0) st.chainTimer--
      if (st.chainCd > 0) st.chainCd--

      if (keys.left || touchSteerRef.current.left) targetXRef.current = Math.max(44, targetXRef.current - 8)
      if (keys.right || touchSteerRef.current.right) targetXRef.current = Math.min(636, targetXRef.current + 8)
      st.bargeX += (targetXRef.current - st.bargeX) * 0.22

      // Auto-launch blazing emerald Wildfire jars upward!
      if (st.frame % cfg.fireEvery === 0) {
        st.shots.push({ x: st.bargeX, y: 312, vy: -8.5 })
      }

      // Spawn Stannis's Baratheon warships
      const rate = Math.max(24, cfg.spawnEvery - Math.floor(st.sunk / 6))
      if (st.frame % rate === 0) {
        const heavy = st.sunk >= 5 && Math.random() < 0.25
        st.ships.push({
          x: 48 + Math.random() * 584,
          y: -26,
          hp: heavy ? 3 : 1,
          maxHp: heavy ? 3 : 1,
          w: heavy ? 46 : 32,
          speed: (heavy ? 0.85 : 1.35 + Math.random() * 0.45) * cfg.speedMult,
          pts: heavy ? 60 : 25,
        })
      }

      // Draw Blackwater Bay night waters
      const bay = ctx.createLinearGradient(0, 0, 0, 360)
      bay.addColorStop(0, '#070f18')
      bay.addColorStop(0.75, '#0c1c28')
      bay.addColorStop(1, '#1a140e')
      ctx.fillStyle = bay
      ctx.fillRect(0, 0, 680, 360)

      // Great Harbor Chain visual when active
      if (st.chainTimer > 0) {
        ctx.strokeStyle = '#e8c97a'
        ctx.lineWidth = 4
        ctx.setLineDash([10, 6])
        ctx.beginPath()
        ctx.moveTo(0, 265)
        ctx.lineTo(680, 265)
        ctx.stroke()
        ctx.setLineDash([])
      }

      // Mud Gate wall along bottom
      ctx.fillStyle = '#241e18'
      ctx.fillRect(0, 336, 680, 24)
      ctx.fillStyle = '#c9a84c'
      ctx.fillRect(0, 335, 680, 2)

      // Update & draw Wildfire Jars
      for (let i = st.shots.length - 1; i >= 0; i--) {
        const sh = st.shots[i]
        sh.y += sh.vy
        ctx.fillStyle = '#3ef075'
        ctx.beginPath()
        ctx.arc(sh.x, sh.y, 5.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#c2ffd6'
        ctx.beginPath()
        ctx.arc(sh.x, sh.y, 2.5, 0, Math.PI * 2)
        ctx.fill()

        let hit = false
        for (let j = st.ships.length - 1; j >= 0; j--) {
          const ship = st.ships[j]
          if (Math.abs(sh.x - ship.x) < ship.w * 0.65 && Math.abs(sh.y - ship.y) < 22) {
            ship.hp--
            hit = true
            st.blasts.push({ x: sh.x, y: sh.y, r: 8, maxR: ship.hp <= 0 ? 44 : 20, alpha: 1 })
            if (ship.hp <= 0) {
              soundEngine.playFire()
              st.score += ship.pts
              st.sunk++
              st.ships.splice(j, 1)
            } else {
              soundEngine.playClick()
            }
            break
          }
        }
        if (hit || sh.y < -15) st.shots.splice(i, 1)
      }

      // Update & draw incoming Baratheon Fleet
      for (let i = st.ships.length - 1; i >= 0; i--) {
        const s = st.ships[i]
        if (st.chainTimer === 0) s.y += s.speed

        // Hull
        ctx.fillStyle = s.maxHp > 1 ? '#3a2b18' : '#2a2117'
        ctx.beginPath()
        ctx.moveTo(s.x, s.y + 18)
        ctx.lineTo(s.x - s.w / 2, s.y - 8)
        ctx.lineTo(s.x + s.w / 2, s.y - 8)
        ctx.closePath()
        ctx.fill()
        // Golden Baratheon sail
        ctx.fillStyle = s.maxHp > 1 ? '#e8c97a' : '#c9a84c'
        ctx.fillRect(s.x - s.w * 0.34, s.y - 6, s.w * 0.68, 9)

        if (s.maxHp > 1) {
          ctx.fillStyle = '#111'
          ctx.fillRect(s.x - 16, s.y - 18, 32, 4)
          ctx.fillStyle = '#52e07c'
          ctx.fillRect(s.x - 16, s.y - 18, (s.hp / s.maxHp) * 32, 4)
        }

        if (s.y >= 324) {
          st.gateHp--
          soundEngine.playBell()
          st.blasts.push({ x: s.x, y: 330, r: 10, maxR: 38, alpha: 1, red: true })
          st.ships.splice(i, 1)
          if (st.gateHp <= 0) {
            active = false
            setPlaying(false)
            setOver(true)
            setHud({ score: st.score, sunk: st.sunk, gateHp: 0, maxHp: st.maxHp, chainCd: 0 })
            if (st.sunk >= 8) unlockAchievement('kingslayer')
            recordGameResult('blackwaterBest', st.score, st.sunk >= 8, Math.min(200, 45 + st.sunk * 5))
            return
          }
        }
      }

      // Draw Tyrion's Wildfire Barge
      ctx.fillStyle = '#5c1818'
      ctx.beginPath()
      ctx.moveTo(st.bargeX - 28, 332)
      ctx.lineTo(st.bargeX + 28, 332)
      ctx.lineTo(st.bargeX + 20, 314)
      ctx.lineTo(st.bargeX - 20, 314)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#3ef075'
      ctx.beginPath()
      ctx.arc(st.bargeX, 314, 7, 0, Math.PI * 2)
      ctx.fill()

      // Wildfire explosion rings
      for (let i = st.blasts.length - 1; i >= 0; i--) {
        const b = st.blasts[i]
        b.r += 2.2
        b.alpha -= 0.055
        if (b.alpha <= 0) {
          st.blasts.splice(i, 1)
          continue
        }
        ctx.strokeStyle = b.red ? `rgba(235, 76, 76, ${b.alpha})` : `rgba(62, 240, 117, ${b.alpha})`
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.stroke()
      }

      if (st.frame % 4 === 0) {
        setHud({ score: st.score, sunk: st.sunk, gateHp: st.gateHp, maxHp: st.maxHp, chainCd: Math.ceil(st.chainCd / 60) })
      }
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => {
      active = false
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [playing, recordGameResult, unlockAchievement])

  const moveBarge = (e) => {
    if (!playing || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    targetXRef.current = Math.max(36, Math.min(644, ((e.clientX - rect.left) / rect.width) * 680))
  }

  const raiseChain = () => {
    const st = stateRef.current
    if (!st || st.chainCd > 0) return
    soundEngine.playSword()
    st.chainTimer = 240
    st.chainCd = 480
  }

  return (
    <div className="arena-game-root">
      <div className="arena-toolbar">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(BW_DIFFS).map(([k, d]) => (
            <button key={k} type="button" disabled={playing} className={`filter-pill ${difficulty === k ? 'active' : ''}`} style={{ padding: '6px 11px', fontSize: 9 }} onClick={() => setDifficulty(k)}>
              {d.label}
            </button>
          ))}
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10.5, color: '#8affad' }}>
          SHIPS SUNK: {hud.sunk} · MUD GATE: {hud.gateHp}/{hud.maxHp}
        </div>
      </div>

      <div ref={stageRef} className="arena-canvas-stage" style={{ borderColor: 'rgba(62,240,117,0.4)' }}>
        <canvas
          ref={canvasRef}
          className="arena-canvas-el"
          onMouseMove={(e) => { if (!paused) moveBarge(e) }}
          onTouchStart={(e) => { if (!paused && e.touches[0]) moveBarge(e.touches[0]) }}
          onTouchMove={(e) => { if (!paused && e.touches[0]) moveBarge(e.touches[0]) }}
          style={{ cursor: playing ? 'ew-resize' : 'default' }}
        />

        {!playing && (
          <div className="arena-overlay-card">
            <div className="arena-overlay-rule" />
            <Flame size={38} color="#3ef075" />
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: '#8affad', margin: 0 }}>
              {over ? 'GREEN FIRE ON THE WATER' : "KING'S LANDING · MUD GATE HARBOR"}
            </p>
            <h2 className="arena-overlay-title">
              {over ? `${hud.score.toLocaleString()} POINTS` : 'Defend Blackwater Bay'}
            </h2>
            {over && (
              <div className="arena-overlay-stats">
                <span>SHIPS SUNK: {hud.sunk}</span>
                <span>BEST: {(chronicle.gameScores.blackwaterBest || 0).toLocaleString()}</span>
              </div>
            )}
            <p style={{ color: 'var(--ash)', maxWidth: 460, fontSize: 14.5, margin: 0 }}>
              {over
                ? `Tyrion’s wildfire barge sent ${hud.sunk} of Stannis’s warships to the bottom of Blackwater Bay.`
                : 'Steer with Touch Drag, Mouse, A/D, Arrows, or the Port/Starboard buttons below. Emerald wildfire auto-launches; raise the Great Harbor Chain to freeze the fleet!'}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
              <button type="button" className="btn-forged" onClick={startGame}>
                <Play size={15} /> {over ? 'PLAY AGAIN' : 'IGNITE THE WILDFIRE'}
              </button>
              {over && (
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/games')}>
                  <ArrowLeft size={14} /> RETURN TO GAMES
                </button>
              )}
            </div>
            <div className="arena-overlay-rule" />
          </div>
        )}
      </div>

      {/* Dedicated Mobile & Desktop Steering + Harbor Chain Dock */}
      <div className="arena-touch-dock">
        <div className="arena-dpad-group">
          <button
            type="button"
            className="arena-touch-btn"
            aria-label="Steer Barge Port Left"
            onPointerDown={() => { touchSteerRef.current.left = true }}
            onPointerUp={() => { touchSteerRef.current.left = false }}
            onPointerLeave={() => { touchSteerRef.current.left = false }}
            onPointerCancel={() => { touchSteerRef.current.left = false }}
          >
            <ArrowLeft size={17} /> PORT
          </button>
          <button
            type="button"
            className="arena-touch-btn"
            aria-label="Steer Barge Starboard Right"
            onPointerDown={() => { touchSteerRef.current.right = true }}
            onPointerUp={() => { touchSteerRef.current.right = false }}
            onPointerLeave={() => { touchSteerRef.current.right = false }}
            onPointerCancel={() => { touchSteerRef.current.right = false }}
          >
            STARBOARD <ArrowRight size={17} />
          </button>
        </div>

        <button
          type="button"
          className="arena-touch-btn"
          style={{ borderColor: '#3ef075', color: '#8affad', minWidth: 180 }}
          disabled={!playing || paused || hud.chainCd > 0}
          onClick={raiseChain}
        >
          <Link2 size={15} /> {hud.chainCd > 0 ? `Chain (${hud.chainCd}s)` : 'RAISE HARBOR CHAIN'}
        </button>
      </div>
    </div>
  )
}
