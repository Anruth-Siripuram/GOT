import { useEffect, useRef, useState } from 'react'
import { Flame, Shield, Snowflake, Swords } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const WALL_DIFFS = {
  squire: { label: 'Squire (Easy)', speedMult: 0.65, spawnBase: 92, startVolley: 2, cdMult: 0.7, hitPad: 15 },
  knight: { label: 'Knight (Normal)', speedMult: 0.9, spawnBase: 76, startVolley: 1, cdMult: 1.0, hitPad: 11 },
  lord: { label: 'Lord (Hard)', speedMult: 1.2, spawnBase: 58, startVolley: 1, cdMult: 1.2, hitPad: 8 },
  king: { label: 'King (Extreme)', speedMult: 1.48, spawnBase: 44, startVolley: 1, cdMult: 1.4, hitPad: 6 },
}

export default function HoldTheWallGame() {
  const canvasRef = useRef(null)
  const [difficulty, setDifficulty] = useState('squire')
  const [playing, setPlaying] = useState(false)
  const [over, setOver] = useState(false)
  const [hud, setHud] = useState({
    wave: 1,
    wallHp: 100,
    kills: 0,
    shards: 0,
    volleyLvl: 2,
    wildfireCd: 0,
    scytheCd: 0,
    hornCd: 0,
  })

  const stateRef = useRef(null)
  const pointerDownRef = useRef(false)
  const pointerPosRef = useRef({ x: 360, y: 170 })
  const { chronicle, recordGameResult, unlockAchievement } = useRealm()

  const initGame = () => {
    const cfg = WALL_DIFFS[difficulty]
    soundEngine.playSword()
    stateRef.current = {
      cfg,
      frame: 0,
      wave: 1,
      wallHp: 100,
      kills: 0,
      shards: 0,
      volleyLvl: cfg.startVolley,
      wildfireCd: 0,
      scytheCd: 0,
      hornCd: 0,
      scytheAnim: 0,
      wildfireAnim: 0,
      enemies: [],
      arrows: [],
      particles: [],
      snow: Array.from({ length: 44 }, () => ({ x: Math.random() * 700, y: Math.random() * 340, r: 1 + Math.random() * 2, vx: -0.7 - Math.random(), vy: 0.7 + Math.random() * 1.1 })),
    }
    setOver(false)
    setHud({ wave: 1, wallHp: 100, kills: 0, shards: 0, volleyLvl: cfg.startVolley, wildfireCd: 0, scytheCd: 0, hornCd: 0 })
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

    const burst = (x, y, col, n = 10) => {
      const st = stateRef.current
      for (let i = 0; i < n; i++) {
        st.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 5.5,
          vy: (Math.random() - 0.5) * 5.5,
          life: 16 + Math.random() * 14,
          r: 2 + Math.random() * 2.5,
          col,
        })
      }
    }

    const shootAt = (tx, ty) => {
      const st = stateRef.current
      if (!st) return
      const startX = 62
      const startY = Math.max(40, Math.min(300, ty))
      const dx = Math.max(40, tx - startX)
      const dy = ty - startY
      const baseAngle = Math.atan2(dy, dx)
      const count = st.volleyLvl
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.09
        const ang = baseAngle + spread
        st.arrows.push({ x: startX, y: startY, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14 })
      }
    }

    const loop = () => {
      if (!active || !stateRef.current) return
      const st = stateRef.current
      const cfg = st.cfg
      st.frame++

      if (st.wildfireCd > 0) st.wildfireCd--
      if (st.scytheCd > 0) st.scytheCd--
      if (st.hornCd > 0) st.hornCd--
      if (st.scytheAnim > 0) st.scytheAnim--
      if (st.wildfireAnim > 0) st.wildfireAnim--

      // Smooth hold-to-fire Dragonglass arrows!
      if (pointerDownRef.current && st.frame % 11 === 0) {
        soundEngine.playClick()
        shootAt(pointerPosRef.current.x, pointerPosRef.current.y)
      }

      const spawnEvery = Math.max(28, cfg.spawnBase - st.wave * 6)
      if (st.frame % spawnEvery === 0) {
        const roll = Math.random()
        let enemy
        if (st.wave >= 3 && roll < 0.14) {
          enemy = { type: 'Undead Giant', hp: 5, maxHp: 5, x: 710, y: 55 + Math.random() * 230, r: 22, speed: 0.45 * cfg.speedMult, dmg: 18, reward: 25, col: '#7da5c4' }
        } else if (st.wave >= 2 && roll < 0.35) {
          enemy = { type: 'White Walker', hp: 3, maxHp: 3, x: 710, y: 45 + Math.random() * 250, r: 16, speed: (0.68 + st.wave * 0.05) * cfg.speedMult, dmg: 12, reward: 16, col: '#9fd8ff' }
        } else if (roll < 0.54) {
          enemy = { type: 'Ice Spider', hp: 1, maxHp: 1, x: 710, y: 40 + Math.random() * 260, r: 11, speed: (1.28 + st.wave * 0.06) * cfg.speedMult, dmg: 5, reward: 8, col: '#cdeeff' }
        } else {
          enemy = { type: 'Wight', hp: 1, maxHp: 1, x: 710, y: 40 + Math.random() * 260, r: 13, speed: (0.85 + st.wave * 0.06) * cfg.speedMult, dmg: 7, reward: 7, col: '#8ca2b5' }
        }
        st.enemies.push(enemy)
      }

      const bg = ctx.createLinearGradient(0, 0, 700, 0)
      bg.addColorStop(0, '#10263b')
      bg.addColorStop(0.18, '#0b1826')
      bg.addColorStop(1, '#04080f')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 700, 340)

      const wallGrad = ctx.createLinearGradient(0, 0, 62, 0)
      wallGrad.addColorStop(0, '#ccecff')
      wallGrad.addColorStop(0.7, '#7cb4db')
      wallGrad.addColorStop(1, '#3c6e91')
      ctx.fillStyle = wallGrad
      ctx.fillRect(0, 0, 62, 340)

      if (st.wildfireAnim > 0) {
        ctx.fillStyle = `rgba(60, 224, 110, ${(st.wildfireAnim / 30) * 0.45})`
        ctx.fillRect(64, 0, 340, 340)
      }
      if (st.scytheAnim > 0) {
        const yPos = ((24 - st.scytheAnim) / 24) * 340
        ctx.strokeStyle = '#e8f4ff'
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.moveTo(62, yPos)
        ctx.lineTo(190, yPos - 18)
        ctx.stroke()
      }

      for (let i = st.arrows.length - 1; i >= 0; i--) {
        const a = st.arrows[i]
        a.x += a.vx
        a.y += a.vy
        ctx.strokeStyle = '#9fe2ff'
        ctx.lineWidth = 2.6
        ctx.beginPath()
        ctx.moveTo(a.x - a.vx * 1.4, a.y - a.vy * 1.4)
        ctx.lineTo(a.x, a.y)
        ctx.stroke()

        let hit = false
        for (let j = st.enemies.length - 1; j >= 0; j--) {
          const e = st.enemies[j]
          if (Math.hypot(a.x - e.x, a.y - e.y) <= e.r + cfg.hitPad) {
            e.hp--
            hit = true
            burst(e.x, e.y, e.type === 'White Walker' ? '#8ce0ff' : '#c8d6e5', 7)
            if (e.hp <= 0) {
              st.kills++
              st.shards += e.reward
              st.wave = 1 + Math.floor(st.kills / 10)
              burst(e.x, e.y, '#9fd8ff', 13)
              st.enemies.splice(j, 1)
            }
            break
          }
        }
        if (hit || a.x > 710 || a.y < -10 || a.y > 350) st.arrows.splice(i, 1)
      }

      for (let i = st.enemies.length - 1; i >= 0; i--) {
        const e = st.enemies[i]
        e.x -= e.speed
        ctx.fillStyle = e.type === 'White Walker' ? '#1c3b57' : e.type === 'Undead Giant' ? '#25313d' : '#16202b'
        ctx.strokeStyle = e.col
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#5cd6ff'
        ctx.fillRect(e.x - 5, e.y - 3, 3, 3)
        ctx.fillRect(e.x + 1, e.y - 3, 3, 3)

        if (e.maxHp > 1) {
          ctx.fillStyle = '#111'
          ctx.fillRect(e.x - 16, e.y - e.r - 8, 32, 4)
          ctx.fillStyle = '#8ce0ff'
          ctx.fillRect(e.x - 16, e.y - e.r - 8, (e.hp / e.maxHp) * 32, 4)
        }

        if (e.x - e.r <= 62) {
          st.wallHp = Math.max(0, st.wallHp - e.dmg)
          soundEngine.playBell()
          burst(66, e.y, '#ff6b6b', 14)
          st.enemies.splice(i, 1)
          if (st.wallHp <= 0) {
            active = false
            pointerDownRef.current = false
            setPlaying(false)
            setOver(true)
            setHud({ wave: st.wave, wallHp: 0, kills: st.kills, shards: st.shards, volleyLvl: st.volleyLvl, wildfireCd: 0, scytheCd: 0, hornCd: 0 })
            if (st.wave >= 2 || st.kills >= 12) unlockAchievement('white-walker-mode')
            recordGameResult('holdTheWallBest', st.kills, st.kills >= 10, Math.min(220, 40 + st.kills * 5))
            return
          }
        }
      }

      ctx.fillStyle = 'rgba(220,242,255,0.42)'
      for (const s of st.snow) {
        s.x += s.vx
        s.y += s.vy
        if (s.x < 0) s.x = 700
        if (s.y > 340) s.y = 0
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i]
        p.x += p.vx
        p.y += p.vy
        p.life--
        ctx.globalAlpha = Math.max(0, p.life / 28)
        ctx.fillStyle = p.col
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        if (p.life <= 0) st.particles.splice(i, 1)
      }
      ctx.globalAlpha = 1

      if (st.frame % 5 === 0) {
        setHud({
          wave: st.wave,
          wallHp: st.wallHp,
          kills: st.kills,
          shards: st.shards,
          volleyLvl: st.volleyLvl,
          wildfireCd: Math.ceil(st.wildfireCd / 60),
          scytheCd: Math.ceil(st.scytheCd / 60),
          hornCd: Math.ceil(st.hornCd / 60),
        })
      }
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => {
      active = false
      pointerDownRef.current = false
      cancelAnimationFrame(rafId)
    }
  }, [playing, recordGameResult, unlockAchievement])

  const updatePointer = (e) => {
    if (!canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    pointerPosRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 700,
      y: ((e.clientY - rect.top) / rect.height) * 340,
    }
  }

  const triggerWildfire = () => {
    const st = stateRef.current
    if (!st || st.wildfireCd > 0) return
    soundEngine.playFire()
    st.wildfireCd = Math.round(300 * st.cfg.cdMult)
    st.wildfireAnim = 30
    let killed = 0
    st.enemies = st.enemies.filter((e) => {
      if (e.x < 420) {
        killed++
        st.shards += e.reward
        return false
      }
      return true
    })
    st.kills += killed
    st.wave = 1 + Math.floor(st.kills / 10)
  }

  const triggerScythe = () => {
    const st = stateRef.current
    if (!st || st.scytheCd > 0) return
    soundEngine.playSword()
    st.scytheCd = Math.round(200 * st.cfg.cdMult)
    st.scytheAnim = 24
    let killed = 0
    st.enemies = st.enemies.filter((e) => {
      if (e.x < 220) {
        killed++
        st.shards += e.reward
        return false
      }
      return true
    })
    st.kills += killed
    st.wave = 1 + Math.floor(st.kills / 10)
  }

  const triggerHorn = () => {
    const st = stateRef.current
    if (!st || st.hornCd > 0) return
    soundEngine.playAchievement()
    st.hornCd = Math.round(340 * st.cfg.cdMult)
    st.wallHp = Math.min(100, st.wallHp + 25)
    st.enemies.forEach((e) => { e.speed *= 0.65 })
  }

  const upgradeVolley = () => {
    const st = stateRef.current
    const cost = st ? st.volleyLvl * 30 : 30
    if (!st || st.shards < cost || st.volleyLvl >= 5) return
    soundEngine.playAchievement()
    st.shards -= cost
    st.volleyLvl++
    setHud((h) => ({ ...h, shards: st.shards, volleyLvl: st.volleyLvl }))
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(159,216,255,0.45)', background: 'radial-gradient(circle at 50% 0%, rgba(44,108,162,0.22), rgba(5,10,16,0.96) 75%)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <span className="canon-badge canon-badge--book">CASTLE BLACK ARCHER DEFENSE</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#e6f5ff', marginTop: 6 }}>
            Hold the Wall
          </h2>
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, color: '#9fd8ff' }}>
          WAVE {hud.wave} · SLAIN: {hud.kills} · SHARDS: {hud.shards} · BEST: {chronicle.gameScores.holdTheWallBest || 0}
        </div>
      </div>

      {/* Difficulty Selector */}
      <div className="filter-bar" style={{ marginBottom: 12 }}>
        {Object.entries(WALL_DIFFS).map(([k, d]) => (
          <button key={k} type="button" disabled={playing} className={`filter-pill ${difficulty === k ? 'active' : ''}`} onClick={() => setDifficulty(k)}>
            {d.label}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-heading)', color: '#b7d4e8', marginBottom: 5 }}>
          <span>THE WALL INTEGRITY</span>
          <span>{hud.wallHp}%</span>
        </div>
        <div className="stat-bar-track">
          <div className="stat-bar-fill" style={{ width: `${hud.wallHp}%`, background: hud.wallHp < 35 ? '#d95b5b' : '#8ec8eb' }} />
        </div>
      </div>

      <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto 14px' }}>
        <canvas
          ref={canvasRef}
          width={700}
          height={340}
          onMouseDown={(e) => {
            if (!playing) return
            updatePointer(e)
            pointerDownRef.current = true
          }}
          onMouseMove={updatePointer}
          onMouseUp={() => { pointerDownRef.current = false }}
          onMouseLeave={() => { pointerDownRef.current = false }}
          onTouchStart={(e) => {
            if (!playing || !e.touches[0]) return
            updatePointer(e.touches[0])
            pointerDownRef.current = true
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) updatePointer(e.touches[0])
          }}
          onTouchEnd={() => { pointerDownRef.current = false }}
          style={{ width: '100%', height: 'auto', display: 'block', border: '1px solid rgba(159,216,255,0.35)', cursor: playing ? 'crosshair' : 'default', userSelect: 'none', touchAction: 'none' }}
        />
        {!playing && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(4,9,16,0.84)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, textAlign: 'center' }}>
            <Snowflake size={34} color="#9fd8ff" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: over ? '#f08a8a' : '#e6f5ff' }}>
              {over ? `The Wall Fell on Wave ${hud.wave}` : 'Defend Castle Black!'}
            </h3>
            <p style={{ color: '#b7d4e8', maxWidth: 480, fontSize: 14.5 }}>
              {over
                ? `You shattered ${hud.kills} undead across ${hud.wave} waves!`
                : 'Simply hold mouse or touch anywhere on the snowfield to fire continuous Dragonglass arrow volleys — no frantic clicking required!'}
            </p>
            <button type="button" className="btn-forged" onClick={initGame}>
              <Shield size={15} /> {over ? 'Stand Watch Again' : 'Man the Parapets'}
            </button>
          </div>
        )}
      </div>

      {playing && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <button type="button" className="btn-blood" disabled={hud.wildfireCd > 0} onClick={triggerWildfire}>
            <Flame size={14} /> {hud.wildfireCd > 0 ? `Wildfire (${hud.wildfireCd}s)` : 'Wildfire Barrels'}
          </button>
          <button type="button" className="btn-oath" disabled={hud.scytheCd > 0} onClick={triggerScythe}>
            <Swords size={14} /> {hud.scytheCd > 0 ? `Ice Scythe (${hud.scytheCd}s)` : 'Drop Giant Scythe'}
          </button>
          <button type="button" className="btn-oath" disabled={hud.hornCd > 0} onClick={triggerHorn}>
            <Shield size={14} /> {hud.hornCd > 0 ? `Rally Horn (${hud.hornCd}s)` : 'Rally & Repair (+25)'}
          </button>
          <button type="button" className="btn-forged" disabled={hud.volleyLvl >= 5 || hud.shards < hud.volleyLvl * 30} onClick={upgradeVolley}>
            {hud.volleyLvl >= 5 ? 'Max Volley (5 Arrows)' : `Upgrade Volley (${hud.volleyLvl * 30} Shards)`}
          </button>
        </div>
      )}
    </div>
  )
}
