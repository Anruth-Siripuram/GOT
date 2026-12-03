import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, Flame, Heart, Play } from 'lucide-react'
import { DRAGONS } from '../../data/dragons'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import { useResponsiveCanvas } from './useResponsiveCanvas'

const LOGICAL_W = 680
const LOGICAL_H = 340

const DIFFICULTIES = {
  squire: { label: 'Squire (Easy)', hpBonus: 2, speedMult: 0.72, spawnRate: 62, fireDrain: 0.65, rechargeMult: 1.5, scoreMult: 1.0 },
  knight: { label: 'Knight (Normal)', hpBonus: 1, speedMult: 0.92, spawnRate: 46, fireDrain: 1.0, rechargeMult: 1.15, scoreMult: 1.25 },
  lord: { label: 'Lord (Hard)', hpBonus: 0, speedMult: 1.15, spawnRate: 34, fireDrain: 1.35, rechargeMult: 0.95, scoreMult: 1.6 },
  king: { label: 'King (Extreme)', hpBonus: -1, speedMult: 1.38, spawnRate: 26, fireDrain: 1.65, rechargeMult: 0.8, scoreMult: 2.2 },
}

const DRAGON_PERKS = {
  balerion: { hp: 3, fireWidth: 1.5, recharge: 1.1, speed: 1.0, scoreMult: 1.1, perk: 'Wide Black Flame' },
  vhagar: { hp: 4, fireWidth: 1.25, recharge: 1.0, speed: 0.95, scoreMult: 1.0, perk: 'Extra Armor Scale' },
  drogon: { hp: 3, fireWidth: 1.2, recharge: 1.45, speed: 1.12, scoreMult: 1.15, perk: 'Fast Fire Recharge' },
  caraxes: { hp: 3, fireWidth: 1.1, recharge: 1.2, speed: 1.35, scoreMult: 1.1, perk: 'High Speed Agility' },
  sunfyre: { hp: 3, fireWidth: 1.1, recharge: 1.15, speed: 1.15, scoreMult: 1.4, perk: '1.4x Golden Score' },
  meleys: { hp: 3, fireWidth: 1.15, recharge: 1.25, speed: 1.3, scoreMult: 1.15, perk: 'Swift Dodger' },
}

const PLAYABLE_DRAGONS = DRAGONS.filter((d) => DRAGON_PERKS[d.id]).map((d) => ({
  ...d,
  ...DRAGON_PERKS[d.id],
}))

export default function DragonRiderGame({ paused = false, onHudChange }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const [difficulty, setDifficulty] = useState('squire')
  const [autoFire, setAutoFire] = useState(true)
  const [selectedDragon, setSelectedDragon] = useState(PLAYABLE_DRAGONS[2] || PLAYABLE_DRAGONS[0])
  const [running, setRunning] = useState(false)
  const [hud, setHud] = useState({ score: 0, hp: 5, maxHp: 5, fire: 100, combo: 1, burned: 0 })
  const [gameOver, setGameOver] = useState(false)

  const targetYRef = useRef(160)
  const breathingRef = useRef(false)
  const autoFireRef = useRef(true)
  const pausedRef = useRef(paused)
  const touchDirRef = useRef({ up: false, down: false })
  const { chronicle, recordGameResult, unlockAchievement, navigateRealm } = useRealm()

  useResponsiveCanvas(stageRef, canvasRef, LOGICAL_W, LOGICAL_H)

  useEffect(() => {
    autoFireRef.current = autoFire
  }, [autoFire])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    onHudChange?.({
      score: hud.score,
      statusBadge: running ? `SCALES ${hud.hp}/${hud.maxHp} · x${hud.combo}` : selectedDragon.name.toUpperCase(),
      canPause: running,
    })
  }, [hud.score, hud.hp, hud.maxHp, hud.combo, running, selectedDragon.name, onHudChange])

  useEffect(() => {
    if (!running) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const diff = DIFFICULTIES[difficulty]
    let active = true
    let frame = 0
    let score = 0
    const maxHp = selectedDragon.hp + diff.hpBonus
    let hp = maxHp
    let fireEnergy = 100
    let combo = 1
    let comboTimer = 0
    let burnedCount = 0
    let invuln = 0
    let shake = 0
    let dragonY = 160
    targetYRef.current = 160

    const obstacles = []
    const ships = []
    const collectibles = []
    const particles = []
    const popups = []

    const spawnParticles = (x, y, col, count = 10) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 5,
          life: 18 + Math.random() * 16,
          r: 2 + Math.random() * 3.5,
          col,
        })
      }
    }

    const addPopup = (x, y, text, col = '#ffd27a') => {
      popups.push({ x, y, text, col, life: 38 })
    }

    const keys = { up: false, down: false }
    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        keys.up = true
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        keys.down = true
      } else if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        if (!breathingRef.current && fireEnergy > 10) soundEngine.playFire()
        breathingRef.current = true
      }
    }
    const onKeyUp = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false
      else if (e.key === ' ' || e.key === 'f' || e.key === 'F') breathingRef.current = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    let rafId = 0
    const loop = () => {
      if (!active) return
      if (pausedRef.current) {
        rafId = requestAnimationFrame(loop)
        return
      }
      ctx.setTransform(canvas.width / LOGICAL_W, 0, 0, canvas.height / LOGICAL_H, 0, 0)
      frame++
      const baseSpeed = (2.8 + Math.min(3.2, score / 420)) * diff.speedMult

      if (keys.up || touchDirRef.current.up) targetYRef.current = Math.max(30, targetYRef.current - 7 * selectedDragon.speed)
      if (keys.down || touchDirRef.current.down) targetYRef.current = Math.min(285, targetYRef.current + 7 * selectedDragon.speed)
      dragonY += (targetYRef.current - dragonY) * (0.2 * selectedDragon.speed)

      if (invuln > 0) invuln--
      if (shake > 0) shake *= 0.86
      if (comboTimer > 0) {
        comboTimer--
        if (comboTimer === 0) combo = 1
      }

      // Easy-friendly auto-fire or manual hold fire
      const wantsFire = breathingRef.current || (autoFireRef.current && (obstacles.some((o) => o.x > 110 && o.x < 420 && Math.abs(o.y - dragonY) < 58) || ships.some((s) => s.x > 110 && s.x < 420 && Math.abs(s.y - dragonY) < 70)))
      const isFiring = wantsFire && fireEnergy > 4
      if (isFiring) {
        fireEnergy = Math.max(0, fireEnergy - diff.fireDrain)
        if (frame % 2 === 0) {
          particles.push({
            x: 122,
            y: dragonY + (Math.random() - 0.5) * 10,
            vx: 8 + Math.random() * 5,
            vy: (Math.random() - 0.5) * (2.6 * selectedDragon.fireWidth),
            life: 22 + Math.random() * 10,
            r: 5 + Math.random() * 6 * selectedDragon.fireWidth,
            col: Math.random() > 0.35 ? '#ff7b24' : '#ffe066',
          })
        }
      } else {
        fireEnergy = Math.min(100, fireEnergy + 0.65 * selectedDragon.recharge * diff.rechargeMult)
      }

      // Spawners tuned by difficulty
      const boltCadence = Math.max(24, diff.spawnRate - Math.floor(score / 260))
      if (frame % boltCadence === 0) {
        obstacles.push({ x: 700, y: 34 + Math.random() * 232, vx: baseSpeed * 1.25, vy: (Math.random() - 0.5) * 0.45 })
      }
      if (frame % Math.round(160 / diff.speedMult) === 0) {
        ships.push({ x: 720, y: 296, hp: difficulty === 'squire' ? 2 : 3, shootCd: difficulty === 'squire' ? 95 : 68 })
      }
      if (frame % 38 === 0) {
        const types = [
          { kind: '🔥', pts: 20, col: '#ff8a33', fireGain: 35 },
          { kind: '💎', pts: 35, col: '#84d9f5', fireGain: 15 },
          { kind: '⚔', pts: 25, col: '#f0cf7e', fireGain: 18 },
        ]
        const t = types[Math.floor(Math.random() * types.length)]
        collectibles.push({ x: 700, y: 36 + Math.random() * 224, ...t })
      }

      ctx.save()
      if (shake > 0.6) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
      }

      const sky = ctx.createLinearGradient(0, 0, 0, 340)
      sky.addColorStop(0, '#0f0608')
      sky.addColorStop(0.75, '#2b110a')
      sky.addColorStop(1, '#121c26')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, 680, 340)

      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      for (let m = 0; m < 7; m++) {
        const mx = ((m * 150 - frame * 0.85) % 1050 + 1050) % 1050 - 140
        ctx.beginPath()
        ctx.moveTo(mx, 295)
        ctx.lineTo(mx + 85, 210)
        ctx.lineTo(mx + 180, 295)
        ctx.fill()
      }

      ctx.fillStyle = '#0c1824'
      ctx.fillRect(0, 295, 680, 45)

      const flameReach = difficulty === 'squire' ? 320 : 285
      const flameHalfH = (difficulty === 'squire' ? 50 : 42) * selectedDragon.fireWidth
      if (isFiring) {
        const cone = ctx.createLinearGradient(115, dragonY, 115 + flameReach, dragonY)
        cone.addColorStop(0, 'rgba(255, 224, 102, 0.85)')
        cone.addColorStop(0.5, 'rgba(240, 88, 28, 0.45)')
        cone.addColorStop(1, 'rgba(190, 30, 15, 0)')
        ctx.fillStyle = cone
        ctx.beginPath()
        ctx.moveTo(116, dragonY - 6)
        ctx.lineTo(116 + flameReach, dragonY - flameHalfH)
        ctx.lineTo(116 + flameReach, dragonY + flameHalfH)
        ctx.lineTo(116, dragonY + 6)
        ctx.closePath()
        ctx.fill()
      }

      // Enemy Galleys
      for (let i = ships.length - 1; i >= 0; i--) {
        const s = ships[i]
        s.x -= baseSpeed * 0.55
        s.shootCd--
        if (s.shootCd <= 0 && s.x > 220 && s.x < 650) {
          s.shootCd = difficulty === 'squire' ? 115 : 80
          const dx = 98 - s.x
          const dy = dragonY - (s.y - 16)
          const mag = Math.hypot(dx, dy) || 1
          obstacles.push({ x: s.x, y: s.y - 18, vx: -(dx / mag) * (baseSpeed * 1.25), vy: (dy / mag) * (baseSpeed * 1.25), aimed: true })
        }

        if (isFiring && s.x > 110 && s.x < 116 + flameReach && Math.abs(s.y - 14 - dragonY) < flameHalfH + 20) {
          if (frame % 6 === 0) {
            s.hp--
            spawnParticles(s.x, s.y - 12, '#ff7b24', 6)
          }
          if (s.hp <= 0) {
            const pts = Math.round(80 * combo * selectedDragon.scoreMult * diff.scoreMult)
            score += pts
            burnedCount++
            combo = Math.min(5, combo + 1)
            comboTimer = 150
            soundEngine.playFire()
            spawnParticles(s.x, s.y - 10, '#ffae42', 16)
            addPopup(s.x, s.y - 26, `+${pts} GALLEY SUNK!`, '#ffae42')
            ships.splice(i, 1)
            continue
          }
        }

        ctx.fillStyle = '#2d241c'
        ctx.beginPath()
        ctx.moveTo(s.x - 28, s.y)
        ctx.lineTo(s.x + 28, s.y)
        ctx.lineTo(s.x + 18, s.y + 12)
        ctx.lineTo(s.x - 20, s.y + 12)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#8b1e24'
        ctx.fillRect(s.x - 10, s.y - 24, 18, 20)
        ctx.fillStyle = '#d4a84b'
        ctx.fillRect(s.x - 1, s.y - 28, 2, 28)

        if (s.x < -50) ships.splice(i, 1)
      }

      // Collectibles (with generous magnetic pull on Squire)
      const magnetDist = difficulty === 'squire' ? 46 : 34
      for (let i = collectibles.length - 1; i >= 0; i--) {
        const c = collectibles[i]
        c.x -= baseSpeed
        ctx.font = '21px serif'
        ctx.fillStyle = c.col
        ctx.fillText(c.kind, c.x - 10, c.y + 7)

        if (Math.abs(c.x - 98) < magnetDist && Math.abs(c.y - dragonY) < magnetDist) {
          const pts = Math.round(c.pts * combo * selectedDragon.scoreMult * diff.scoreMult)
          score += pts
          fireEnergy = Math.min(100, fireEnergy + c.fireGain)
          combo = Math.min(5, combo + 1)
          comboTimer = 140
          soundEngine.playClick()
          spawnParticles(c.x, c.y, c.col, 8)
          addPopup(c.x, c.y - 10, `+${pts}${combo > 1 ? ` x${combo}` : ''}`, c.col)
          collectibles.splice(i, 1)
          continue
        }
        if (c.x < -30) collectibles.splice(i, 1)
      }

      // Scorpion Bolts
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i]
        o.x -= o.vx
        o.y += o.vy

        if (isFiring && o.x > 110 && o.x < 116 + flameReach && Math.abs(o.y - dragonY) < flameHalfH) {
          const pts = Math.round(25 * combo * selectedDragon.scoreMult * diff.scoreMult)
          score += pts
          burnedCount++
          combo = Math.min(5, combo + 1)
          comboTimer = 130
          spawnParticles(o.x, o.y, '#ff8a33', 8)
          addPopup(o.x, o.y - 8, `+${pts} BURNED`, '#ff9c47')
          obstacles.splice(i, 1)
          continue
        }

        ctx.fillStyle = '#c8d2dc'
        ctx.fillRect(o.x, o.y - 2, 28, 4)
        ctx.fillStyle = o.aimed ? '#ff4444' : '#e05252'
        ctx.beginPath()
        ctx.moveTo(o.x, o.y - 6)
        ctx.lineTo(o.x - 10, o.y)
        ctx.lineTo(o.x, o.y + 6)
        ctx.fill()

        if (invuln === 0 && Math.abs(o.x - 96) < 20 && Math.abs(o.y - dragonY) < 17) {
          hp--
          invuln = 65
          shake = 12
          combo = 1
          soundEngine.playBell()
          spawnParticles(98, dragonY, '#e04242', 14)
          addPopup(98, dragonY - 22, 'STRUCK!', '#ff6b6b')
          obstacles.splice(i, 1)

          if (hp <= 0) {
            active = false
            setRunning(false)
            setGameOver(true)
            setHud({ score, hp: 0, maxHp, fire: Math.round(fireEnergy), combo: 1, burned: burnedCount })
            unlockAchievement('dragonrider')
            recordGameResult('dragonRiderBest', score, score >= 120, Math.min(240, 50 + Math.floor(score / 4)))
            ctx.restore()
            return
          }
          continue
        }
        if (o.x < -40 || o.y < -30 || o.y > 350) {
          score += 3
          obstacles.splice(i, 1)
        }
      }

      if (invuln % 6 < 4) {
        const wing = Math.sin(frame * 0.25) * 16
        ctx.save()
        ctx.translate(98, dragonY)
        ctx.fillStyle = selectedDragon.accent
        ctx.beginPath()
        ctx.moveTo(28, -2)
        ctx.lineTo(14, -9)
        ctx.lineTo(-14, -7)
        ctx.lineTo(-34, 2)
        ctx.lineTo(-12, 8)
        ctx.lineTo(16, 6)
        ctx.closePath()
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(8, -2)
        ctx.lineTo(-18, -28 + wing)
        ctx.lineTo(-6, 0)
        ctx.lineTo(-18, 26 - wing)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#ffe57f'
        ctx.beginPath()
        ctx.arc(19, -3, 2.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.life--
        ctx.globalAlpha = Math.max(0, p.life / 32)
        ctx.fillStyle = p.col
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        if (p.life <= 0) particles.splice(i, 1)
      }
      ctx.globalAlpha = 1

      ctx.font = 'bold 12px Cinzel, serif'
      for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i]
        pp.y -= 0.9
        pp.life--
        ctx.globalAlpha = Math.max(0, pp.life / 38)
        ctx.fillStyle = pp.col
        ctx.fillText(pp.text, pp.x, pp.y)
        if (pp.life <= 0) popups.splice(i, 1)
      }
      ctx.globalAlpha = 1
      ctx.restore()

      if (frame % 4 === 0) {
        setHud({ score, hp, maxHp, fire: Math.round(fireEnergy), combo, burned: burnedCount })
      }
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => {
      active = false
      breathingRef.current = false
      cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [running, selectedDragon, difficulty, recordGameResult, unlockAchievement])

  const handlePointerMove = (e) => {
    if (!running || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const relY = ((e.clientY - rect.top) / rect.height) * 340
    targetYRef.current = Math.max(26, Math.min(285, relY))
  }

  const startFlight = () => {
    soundEngine.playFire()
    const totalHp = selectedDragon.hp + DIFFICULTIES[difficulty].hpBonus
    setHud({ score: 0, hp: totalHp, maxHp: totalHp, fire: 100, combo: 1, burned: 0 })
    setGameOver(false)
    setRunning(true)
  }

  return (
    <div className="arena-game-root">
      {/* Compact Dragon, Difficulty & Flame Bar */}
      <div className="arena-toolbar">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {Object.entries(DIFFICULTIES).map(([k, d]) => (
            <button key={k} type="button" disabled={running} className={`filter-pill ${difficulty === k ? 'active' : ''}`} style={{ padding: '6px 11px', fontSize: 9 }} onClick={() => setDifficulty(k)}>
              {d.label}
            </button>
          ))}
          <button type="button" className={`filter-pill ${autoFire ? 'active' : ''}`} style={{ padding: '6px 11px', fontSize: 9 }} onClick={() => setAutoFire((v) => !v)}>
            Auto-Dracarys: {autoFire ? 'ON' : 'OFF'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {PLAYABLE_DRAGONS.map((d) => (
            <button key={d.id} type="button" disabled={running} className={`filter-pill ${selectedDragon.id === d.id ? 'active' : ''}`} style={{ padding: '6px 10px', fontSize: 9 }} onClick={() => setSelectedDragon(d)}>
              {d.name}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {Array.from({ length: hud.maxHp }).map((_, i) => (
              <Heart key={i} size={14} fill={i < hud.hp ? '#e04242' : 'transparent'} color={i < hud.hp ? '#e04242' : '#4a3d3d'} />
            ))}
          </div>
          <div style={{ width: 110 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8.5, fontFamily: 'var(--font-heading)', color: '#ff9c47', marginBottom: 3 }}>
              <span>FLAME</span>
              <span>{hud.fire}%</span>
            </div>
            <div className="stat-bar-track">
              <div className="stat-bar-fill" style={{ width: `${hud.fire}%`, background: 'linear-gradient(90deg, #c0392b, #ffae42)' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Large Responsive High-DPI Dragon Arena Canvas */}
      <div ref={stageRef} className="arena-canvas-stage">
        <canvas
          ref={canvasRef}
          className="arena-canvas-el"
          onMouseMove={handlePointerMove}
          onMouseDown={() => {
            if (!running || paused) return
            soundEngine.playFire()
            breathingRef.current = true
          }}
          onMouseUp={() => { breathingRef.current = false }}
          onMouseLeave={() => { breathingRef.current = false }}
          onTouchStart={(e) => {
            if (!running || paused) return
            if (e.touches[0]) handlePointerMove(e.touches[0])
            soundEngine.playFire()
            breathingRef.current = true
          }}
          onTouchMove={(e) => {
            if (!paused && e.touches[0]) handlePointerMove(e.touches[0])
          }}
          onTouchEnd={() => { breathingRef.current = false }}
          style={{ cursor: running ? 'crosshair' : 'default' }}
        />

        {!running && (
          <div className="arena-overlay-card">
            <div className="arena-overlay-rule" />
            <Flame size={36} color={selectedDragon.accent} />
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: selectedDragon.accent, margin: 0 }}>
              {gameOver ? (hud.score >= 300 ? 'FIRE AND BLOOD · VICTORY' : 'THE SKIES CLAIM ANOTHER RIDER') : `${selectedDragon.name.toUpperCase()} · ${selectedDragon.perk.toUpperCase()}`}
            </p>
            <h2 className="arena-overlay-title">
              {gameOver ? `${hud.score.toLocaleString()} POINTS` : `Command ${selectedDragon.name}`}
            </h2>
            {gameOver && (
              <div className="arena-overlay-stats">
                <span>BURNED: {hud.burned}</span>
                <span>BEST: {(chronicle.gameScores.dragonRiderBest || 0).toLocaleString()}</span>
              </div>
            )}
            <p style={{ color: 'var(--ash)', fontSize: 14, maxWidth: 480, margin: 0 }}>
              {gameOver
                ? `${selectedDragon.name} incinerated ${hud.burned} enemy bolts & galleys across Blackwater Bay.`
                : 'Glide with Mouse, W/S, Arrows, Touch Drag, or the Flight Pad below. Auto-Dracarys roasts threats ahead, or hold Space / Fire for manual flame.'}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
              <button type="button" className="btn-blood" onClick={startFlight}>
                <Play size={15} /> {gameOver ? 'PLAY AGAIN' : 'ENTER THE SKIES'}
              </button>
              {gameOver && (
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/games')}>
                  <ArrowLeft size={14} /> RETURN TO GAMES
                </button>
              )}
            </div>
            <div className="arena-overlay-rule" />
          </div>
        )}
      </div>

      {/* Dedicated Non-Obscuring Touch & Flight Control Dock */}
      <div className="arena-touch-dock">
        <div className="arena-dpad-group">
          <button
            type="button"
            className="arena-touch-btn"
            aria-label="Fly Dragon Up"
            onPointerDown={() => { touchDirRef.current.up = true }}
            onPointerUp={() => { touchDirRef.current.up = false }}
            onPointerLeave={() => { touchDirRef.current.up = false }}
            onPointerCancel={() => { touchDirRef.current.up = false }}
          >
            <ArrowUp size={18} /> ASCEND
          </button>
          <button
            type="button"
            className="arena-touch-btn"
            aria-label="Fly Dragon Down"
            onPointerDown={() => { touchDirRef.current.down = true }}
            onPointerUp={() => { touchDirRef.current.down = false }}
            onPointerLeave={() => { touchDirRef.current.down = false }}
            onPointerCancel={() => { touchDirRef.current.down = false }}
          >
            <ArrowDown size={18} /> DIVE
          </button>
        </div>

        <span style={{ fontSize: 11.5, fontStyle: 'italic', color: 'var(--ash-dim)' }}>
          {selectedDragon.perk} · Drag sky or use W/S · Space
        </span>

        <button
          type="button"
          className="arena-touch-btn arena-touch-btn--fire"
          aria-label="Breathe Dragonfire"
          onPointerDown={() => {
            if (!running || paused) return
            soundEngine.playFire()
            breathingRef.current = true
          }}
          onPointerUp={() => { breathingRef.current = false }}
          onPointerLeave={() => { breathingRef.current = false }}
          onPointerCancel={() => { breathingRef.current = false }}
        >
          <Flame size={17} /> DRACARYS
        </button>
      </div>
    </div>
  )
}
