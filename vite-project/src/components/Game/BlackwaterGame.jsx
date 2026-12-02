import { useEffect, useRef, useState } from 'react'
import { Flame, Link2, Play } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const BW_DIFFS = {
  squire: { label: 'Squire (Easy)', speedMult: 0.65, spawnEvery: 68, gateHp: 5, fireEvery: 14 },
  knight: { label: 'Knight (Normal)', speedMult: 0.92, spawnEvery: 50, gateHp: 4, fireEvery: 16 },
  lord: { label: 'Lord (Hard)', speedMult: 1.22, spawnEvery: 36, gateHp: 3, fireEvery: 18 },
  king: { label: 'King (Extreme)', speedMult: 1.5, spawnEvery: 26, gateHp: 2, fireEvery: 20 },
}

export default function BlackwaterGame() {
  const canvasRef = useRef(null)
  const [difficulty, setDifficulty] = useState('squire')
  const [playing, setPlaying] = useState(false)
  const [over, setOver] = useState(false)
  const [hud, setHud] = useState({ score: 0, sunk: 0, gateHp: 5, maxHp: 5, chainCd: 0 })

  const stateRef = useRef(null)
  const targetXRef = useRef(340)
  const { chronicle, recordGameResult, unlockAchievement } = useRealm()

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
    }
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const loop = () => {
      if (!active || !stateRef.current) return
      const st = stateRef.current
      const cfg = st.cfg
      st.frame++

      if (st.chainTimer > 0) st.chainTimer--
      if (st.chainCd > 0) st.chainCd--

      if (keys.left) targetXRef.current = Math.max(44, targetXRef.current - 8)
      if (keys.right) targetXRef.current = Math.min(636, targetXRef.current + 8)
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
    <div className="manuscript-panel" style={{ borderColor: 'rgba(62, 240, 117, 0.35)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <span className="canon-badge" style={{ borderColor: '#3ef075', color: '#8affad' }}>NEW NAVAL ARCADE SHOOTER</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginTop: 6 }}>
            Blackwater Wildfire
          </h2>
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, color: '#8affad' }}>
          SCORE: {hud.score} · SHIPS SUNK: {hud.sunk} · GATE: {hud.gateHp}/{hud.maxHp} · BEST: {chronicle.gameScores.blackwaterBest || 0}
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: 12 }}>
        {Object.entries(BW_DIFFS).map(([k, d]) => (
          <button key={k} type="button" disabled={playing} className={`filter-pill ${difficulty === k ? 'active' : ''}`} onClick={() => setDifficulty(k)}>
            {d.label}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative', maxWidth: 680, margin: '0 auto 12px' }}>
        <canvas
          ref={canvasRef}
          width={680}
          height={360}
          onMouseMove={moveBarge}
          onTouchStart={(e) => { if (e.touches[0]) moveBarge(e.touches[0]) }}
          onTouchMove={(e) => { if (e.touches[0]) moveBarge(e.touches[0]) }}
          style={{ width: '100%', height: 'auto', display: 'block', border: '1px solid rgba(62,240,117,0.35)', cursor: playing ? 'ew-resize' : 'default', userSelect: 'none', touchAction: 'none' }}
        />

        {!playing && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,10,8,0.84)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, textAlign: 'center' }}>
            <Flame size={34} color="#3ef075" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)' }}>
              {over ? `Blackwater Defended — ${hud.sunk} Ships Sunk` : 'Defend Blackwater Bay!'}
            </h3>
            <p style={{ color: 'var(--ash)', maxWidth: 440, fontSize: 14.5 }}>
              Slide your mouse (or ← / → keys) to steer Tyrion’s Wildfire Barge! Wildfire jars auto-launch to sink Stannis’s fleet before they reach the Mud Gate.
            </p>
            <button type="button" className="btn-forged" onClick={startGame}>
              <Play size={15} /> {over ? 'Sail Again' : 'Ignite the Wildfire'}
            </button>
          </div>
        )}
      </div>

      {playing && (
        <div style={{ textAlign: 'center' }}>
          <button type="button" className="btn-oath" disabled={hud.chainCd > 0} onClick={raiseChain}>
            <Link2 size={14} /> {hud.chainCd > 0 ? `Harbor Chain Recharging (${hud.chainCd}s)` : 'Raise Great Harbor Chain (Freeze Fleet 4s)'}
          </button>
        </div>
      )}
    </div>
  )
}
