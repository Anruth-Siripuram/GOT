import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Flame, RotateCcw, Shield, Swords } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const DUEL_DIFFS = {
  squire: { label: 'Squire (Easy)', windowMs: 2600, enemyDmg: 14, playerDmg: 24 },
  knight: { label: 'Knight (Normal)', windowMs: 1750, enemyDmg: 20, playerDmg: 20 },
  lord: { label: 'Lord (Hard)', windowMs: 1150, enemyDmg: 26, playerDmg: 18 },
  king: { label: 'King (Extreme)', windowMs: 820, enemyDmg: 32, playerDmg: 16 },
}

const CHAMPIONS = [
  { id: 'jon', name: 'Jon Snow', weapon: 'Longclaw', house: 'House Stark' },
  { id: 'arya', name: 'Arya Stark', weapon: 'Needle', house: 'House Stark' },
  { id: 'brienne', name: 'Brienne of Tarth', weapon: 'Oathkeeper', house: 'House Tarth' },
  { id: 'oberyn', name: 'Oberyn Martell', weapon: 'Dornish Spear', house: 'House Martell' },
]

const STANCES = ['HIGH', 'MID', 'LOW']
const pickRandomStance = () => STANCES[Math.floor(Math.random() * STANCES.length)]

export default function SwordDuelGame({ paused = false, onHudChange }) {
  const [difficulty, setDifficulty] = useState('squire')
  const [champ, setChamp] = useState(CHAMPIONS[0])
  const [fighting, setFighting] = useState(false)
  const [outcome, setOutcome] = useState(null) // null | won | lost
  const [playerHp, setPlayerHp] = useState(100)
  const [enemyHp, setEnemyHp] = useState(100)
  const [fury, setFury] = useState(0)
  const [streak, setStreak] = useState(0)
  const [clashFlash, setClashFlash] = useState(null) // null | 'hit' | 'hurt' | 'finisher'
  const [incoming, setIncoming] = useState('MID')
  const [timePct, setTimePct] = useState(100)
  const [clashText, setClashText] = useState('Read the Crown’s Champion: match HIGH, MID, or LOW to Parry & Riposte!')
  const { chronicle, recordGameResult, unlockAchievement, navigateRealm } = useRealm()

  const diff = DUEL_DIFFS[difficulty]

  useEffect(() => {
    onHudChange?.({
      score: chronicle.gameScores.duelWins || 0,
      statusBadge: fighting ? `HP ${playerHp} vs ${enemyHp} · STREAK ${streak}` : champ.name.toUpperCase(),
      canPause: fighting,
    })
  }, [chronicle.gameScores.duelWins, fighting, playerHp, enemyHp, streak, champ.name, onHudChange])

  const triggerFlash = (kind) => {
    setClashFlash(kind)
    setTimeout(() => setClashFlash(null), 260)
  }

  const startDuel = () => {
    soundEngine.playSword()
    setPlayerHp(100)
    setEnemyHp(100)
    setFury(0)
    setStreak(0)
    setOutcome(null)
    setIncoming(pickRandomStance())
    setTimePct(100)
    setClashText(`${champ.name} draws ${champ.weapon}! Watch the incoming blade!`)
    setFighting(true)
  }

  useEffect(() => {
    if (!fighting || paused) return
    const stepMs = 50
    const decay = (stepMs / diff.windowMs) * 100
    const timer = setInterval(() => {
      setTimePct((prev) => {
        if (prev - decay <= 0) {
          soundEngine.playBell()
          triggerFlash('hurt')
          setStreak(0)
          setPlayerHp((hp) => {
            const next = Math.max(0, hp - diff.enemyDmg)
            if (next <= 0) {
              setFighting(false)
              setOutcome('lost')
              recordGameResult('duelWins', chronicle.gameScores.duelWins || 0, false, 35)
            }
            return next
          })
          setClashText(`Too slow! The enemy’s ${incoming} strike broke your guard (-${diff.enemyDmg} HP)!`)
          setIncoming(pickRandomStance())
          return 100
        }
        return prev - decay
      })
    }, stepMs)
    return () => clearInterval(timer)
  }, [fighting, paused, diff.windowMs, diff.enemyDmg, incoming, chronicle.gameScores.duelWins, recordGameResult])

  const parry = useCallback(
    (stance) => {
      if (!fighting || paused) return
      if (stance === incoming) {
        soundEngine.playSword()
        triggerFlash('hit')
        const dmg = diff.playerDmg
        setStreak((s) => s + 1)
        setFury((f) => Math.min(100, f + 35))
        setEnemyHp((hp) => {
          const next = Math.max(0, hp - dmg)
          if (next <= 0) {
            setFighting(false)
            setOutcome('won')
            soundEngine.playAchievement()
            unlockAchievement('kingslayer')
            recordGameResult('duelWins', (chronicle.gameScores.duelWins || 0) + 1, true, 140, 'sword-duel')
          }
          return next
        })
        setClashText(`PERFECT PARRY & RIPOSTE! ${champ.weapon} strikes true (-${dmg} HP)!`)
      } else {
        soundEngine.playBell()
        triggerFlash('hurt')
        setStreak(0)
        setPlayerHp((hp) => {
          const next = Math.max(0, hp - Math.round(diff.enemyDmg * 0.8))
          if (next <= 0) {
            setFighting(false)
            setOutcome('lost')
            recordGameResult('duelWins', chronicle.gameScores.duelWins || 0, false, 35)
          }
          return next
        })
        setClashText(`Wrong guard! You raised ${stance} against a ${incoming} swing!`)
      }
      setIncoming(pickRandomStance())
      setTimePct(100)
    },
    [fighting, paused, incoming, diff.playerDmg, diff.enemyDmg, champ.weapon, chronicle.gameScores.duelWins, recordGameResult, unlockAchievement]
  )

  const valyrianStrike = useCallback(() => {
    if (!fighting || paused || fury < 100) return
    soundEngine.playFire()
    triggerFlash('finisher')
    setFury(0)
    const dmg = 38
    setEnemyHp((hp) => {
      const next = Math.max(0, hp - dmg)
      if (next <= 0) {
        setFighting(false)
        setOutcome('won')
        soundEngine.playAchievement()
        unlockAchievement('kingslayer')
        recordGameResult('duelWins', (chronicle.gameScores.duelWins || 0) + 1, true, 140, 'sword-duel')
      }
      return next
    })
    setClashText(`VALYRIAN STEEL FINISHER! ${champ.name} unleashes a blinding strike (-${dmg} HP)!`)
    setIncoming(pickRandomStance())
    setTimePct(100)
  }, [fighting, paused, fury, champ.name, chronicle.gameScores.duelWins, recordGameResult, unlockAchievement])

  // Keyboard shortcuts: 1/Q = HIGH, 2/W = MID, 3/E = LOW, Space = Valyrian Finisher
  useEffect(() => {
    if (!fighting || paused) return
    const onKey = (e) => {
      const k = e.key.toLowerCase()
      if (k === '1' || k === 'q' || k === 'arrowup') {
        e.preventDefault()
        parry('HIGH')
      } else if (k === '2' || k === 'w' || k === 'arrowright' || k === 'arrowleft') {
        e.preventDefault()
        parry('MID')
      } else if (k === '3' || k === 'e' || k === 'arrowdown') {
        e.preventDefault()
        parry('LOW')
      } else if (k === ' ') {
        e.preventDefault()
        valyrianStrike()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fighting, paused, parry, valyrianStrike])

  const flashBorder =
    clashFlash === 'hit'
      ? '#e8c97a'
      : clashFlash === 'hurt'
      ? '#e04242'
      : clashFlash === 'finisher'
      ? '#ff8c3a'
      : 'rgba(201,168,76,0.38)'

  return (
    <div className="arena-game-root">
      {/* Compact Champion & Difficulty Toolbar */}
      <div className="arena-toolbar">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(DUEL_DIFFS).map(([k, d]) => (
            <button key={k} type="button" disabled={fighting} className={`filter-pill ${difficulty === k ? 'active' : ''}`} style={{ padding: '6px 11px', fontSize: 9 }} onClick={() => setDifficulty(k)}>
              {d.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CHAMPIONS.map((c) => (
            <button key={c.id} type="button" disabled={fighting} className={`filter-pill ${champ.id === c.id ? 'active' : ''}`} style={{ padding: '6px 10px', fontSize: 9 }} onClick={() => setChamp(c)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Fighters Vital Bars */}
      <div className="grid-2" style={{ gap: 12 }}>
        <div style={{ padding: '12px 14px', background: 'rgba(10,9,7,0.9)', border: '1px solid rgba(143,175,196,0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontFamily: 'var(--font-heading)', marginBottom: 5 }}>
            <span style={{ color: 'var(--parchment-light)' }}>{champ.name.toUpperCase()} ({champ.weapon})</span>
            <span style={{ color: '#8fafc4' }}>{playerHp} HP</span>
          </div>
          <div className="stat-bar-track" style={{ height: 8 }}>
            <div className="stat-bar-fill" style={{ width: `${playerHp}%`, background: '#6fb3d6' }} />
          </div>
        </div>

        <div style={{ padding: '12px 14px', background: 'rgba(10,9,7,0.9)', border: '1px solid rgba(184,41,47,0.4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontFamily: 'var(--font-heading)', marginBottom: 5 }}>
            <span style={{ color: '#f08a8a' }}>THE CROWN&apos;S CHAMPION</span>
            <span style={{ color: '#f08a8a' }}>{enemyHp} HP</span>
          </div>
          <div className="stat-bar-track" style={{ height: 8 }}>
            <div className="stat-bar-fill" style={{ width: `${enemyHp}%`, background: '#c0392b' }} />
          </div>
        </div>
      </div>

      {/* Full-Viewport Combat Arena Stage */}
      <div
        className="arena-canvas-stage"
        style={{
          flexDirection: 'column',
          padding: '22px 18px',
          borderColor: flashBorder,
          boxShadow: clashFlash ? `0 0 40px ${flashBorder}55` : undefined,
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        }}
      >
        {/* Stylized Duelist Confrontation Backdrop */}
        <svg viewBox="0 0 560 170" style={{ width: 'min(520px, 100%)', height: 'auto', marginBottom: 14, opacity: fighting ? 1 : 0.4 }} aria-hidden="true">
          <defs>
            <radialGradient id="duelRingGlow" cx="50%" cy="65%" r="55%">
              <stop offset="0%" stopColor="rgba(201,168,76,0.22)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <ellipse cx="280" cy="138" rx="220" ry="26" fill="url(#duelRingGlow)" stroke="rgba(201,168,76,0.28)" strokeWidth="1" />
          {/* Player Silhouette (Left) */}
          <g transform={`translate(${clashFlash === 'hit' || clashFlash === 'finisher' ? 14 : 0}, 0)`}>
            <circle cx="155" cy="48" r="14" fill="#8fafc4" />
            <path d="M138 66 L172 66 L178 134 L132 134 Z" fill="#2a3d4d" stroke="#8fafc4" strokeWidth="1.5" />
            <line x1="172" y1="84" x2="255" y2={incoming === 'HIGH' ? 38 : incoming === 'LOW' ? 124 : 80} stroke="#e8f4ff" strokeWidth="4" strokeLinecap="round" />
            <text x="155" y="156" fill="#8fafc4" fontSize="10" textAnchor="middle" fontFamily="Cinzel, serif" letterSpacing="2">YOU</text>
          </g>
          {/* Clash Sparks Center */}
          <circle cx="280" cy={incoming === 'HIGH' ? 42 : incoming === 'LOW' ? 120 : 80} r={clashFlash ? 16 : 7} fill={clashFlash === 'hurt' ? '#e04242' : '#e8c97a'} opacity={clashFlash ? 0.9 : 0.45} />
          {/* Enemy Silhouette (Right) */}
          <g transform={`translate(${clashFlash === 'hurt' ? -14 : 0}, 0)`}>
            <circle cx="405" cy="48" r="14" fill="#d96a6a" />
            <path d="M388 66 L422 66 L428 134 L382 134 Z" fill="#471818" stroke="#d96a6a" strokeWidth="1.5" />
            <line x1="388" y1="84" x2="305" y2={incoming === 'HIGH' ? 38 : incoming === 'LOW' ? 124 : 80} stroke="#f0a8a8" strokeWidth="4" strokeLinecap="round" />
            <text x="405" y="156" fill="#f08a8a" fontSize="10" textAnchor="middle" fontFamily="Cinzel, serif" letterSpacing="2">CHAMPION</text>
          </g>
        </svg>

        {fighting ? (
          <div style={{ textAlign: 'center', width: '100%', maxWidth: 520 }}>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: '#f08a8a', marginBottom: 6 }}>
              INCOMING STRIKE — PARRY NOW! (KEYS 1 / 2 / 3)
            </p>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 5vw, 48px)', color: 'var(--gold-bright)', marginBottom: 10, textShadow: '0 0 26px rgba(232,201,122,0.5)' }}>
              ⚔ {incoming} GUARD ⚔
            </div>
            <div className="stat-bar-track" style={{ maxWidth: 380, margin: '0 auto 14px', height: 10 }}>
              <div className="stat-bar-fill" style={{ width: `${timePct}%`, background: timePct < 35 ? '#e04242' : '#e8c97a', transition: 'width 0.05s linear' }} />
            </div>
            <p style={{ fontStyle: 'italic', color: 'var(--parchment)', fontSize: 14.5, margin: 0 }}>{clashText}</p>
          </div>
        ) : (
          <div className="arena-overlay-card">
            <div className="arena-overlay-rule" />
            <Swords size={38} color="var(--gold)" />
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: outcome === 'lost' ? '#f08a8a' : 'var(--gold)', margin: 0 }}>
              {outcome === 'won' ? 'THE GODS HAVE SPOKEN · VICTORY' : outcome === 'lost' ? 'VALAR MORGHULIS · DEFEAT' : 'RED KEEP COMBAT RING'}
            </p>
            <h2 className="arena-overlay-title">
              {outcome === 'won' ? 'TRIAL BY COMBAT WON' : outcome === 'lost' ? 'FALLEN IN THE YARD' : 'Enter the Combat Ring'}
            </h2>
            <div className="arena-overlay-stats">
              <span>DUELS WON: {chronicle.gameScores.duelWins || 0}</span>
              <span>CHAMPION: {champ.name.toUpperCase()}</span>
            </div>
            <p style={{ color: 'var(--ash)', maxWidth: 460, fontSize: 14.5, margin: 0 }}>{clashText}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
              <button type="button" className="btn-forged" onClick={startDuel}>
                {outcome ? <><RotateCcw size={15} /> PLAY AGAIN</> : <><Swords size={15} /> DRAW STEEL</>}
              </button>
              {outcome && (
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/games')}>
                  <ArrowLeft size={14} /> RETURN TO GAMES
                </button>
              )}
            </div>
            <div className="arena-overlay-rule" />
          </div>
        )}
      </div>

      {/* Dedicated Large Touch & Combat Guard Dock */}
      <div className="arena-touch-dock" style={{ justifyContent: 'center' }}>
        {STANCES.map((st, idx) => (
          <button
            key={st}
            type="button"
            disabled={!fighting || paused}
            className="arena-touch-btn"
            style={{
              flex: '1 1 110px',
              maxWidth: 190,
              borderColor: fighting && st === incoming && difficulty === 'squire' ? 'var(--gold-bright)' : undefined,
              background: fighting && st === incoming && difficulty === 'squire' ? 'rgba(201,168,76,0.22)' : undefined,
            }}
            onClick={() => parry(st)}
          >
            <Shield size={15} /> PARRY {st} ({idx + 1})
          </button>
        ))}

        <button
          type="button"
          className="arena-touch-btn arena-touch-btn--fire"
          style={{ flex: '1 1 170px', maxWidth: 260 }}
          disabled={!fighting || paused || fury < 100}
          onClick={valyrianStrike}
        >
          <Flame size={16} /> {fury >= 100 ? 'VALYRIAN STRIKE!' : `FURY ${fury}%`}
        </button>
      </div>
    </div>
  )
}
