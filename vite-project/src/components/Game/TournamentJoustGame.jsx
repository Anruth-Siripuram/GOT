import { useEffect, useRef, useState } from 'react'
import { Award, Swords, RotateCcw } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const JOUST_DIFFS = {
  squire: { label: 'Squire (Easy)', barSpeed: 1.5, sweetHalf: 18 },
  knight: { label: 'Knight (Normal)', barSpeed: 2.35, sweetHalf: 12 },
  lord: { label: 'Lord (Hard)', barSpeed: 3.3, sweetHalf: 7.5 },
  king: { label: 'King (Extreme)', barSpeed: 4.4, sweetHalf: 5 },
}

const OPPONENTS = [
  { name: 'Ser Loras Tyrell', title: 'Knight of Flowers', house: 'tyrell', color: '#5a9e48' },
  { name: 'Ser Jaime Lannister', title: 'The Kingslayer', house: 'lannister', color: '#d4a84b' },
  { name: 'Ser Gregor Clegane', title: 'The Mountain', house: 'lannister', color: '#c0392b' },
]

export default function TournamentJoustGame() {
  const [difficulty, setDifficulty] = useState('squire')
  const [matchIdx, setMatchIdx] = useState(0)
  const [state, setState] = useState('ready') // ready | charging | result | champion | defeated
  const [marker, setMarker] = useState(50)
  const [gallop, setGallop] = useState(0)
  const [playerPts, setPlayerPts] = useState(0)
  const [enemyPts, setEnemyPts] = useState(0)
  const [message, setMessage] = useState('Click "Ride the Lists" and strike when the lance marker enters the golden sweet spot!')

  const markerRef = useRef(50)
  const dirRef = useRef(1)
  const { chronicle, recordGameResult, unlockAchievement } = useRealm()

  const diff = JOUST_DIFFS[difficulty]
  const opponent = OPPONENTS[matchIdx]

  useEffect(() => {
    if (state !== 'charging') return
    let rafId = 0
    let g = 0
    const tick = () => {
      markerRef.current += dirRef.current * diff.barSpeed
      if (markerRef.current >= 98) {
        markerRef.current = 98
        dirRef.current = -1
      } else if (markerRef.current <= 2) {
        markerRef.current = 2
        dirRef.current = 1
      }
      g = Math.min(100, g + 0.9)
      setMarker(markerRef.current)
      setGallop(g)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [state, diff.barSpeed])

  const startCharge = () => {
    soundEngine.playSword()
    markerRef.current = 10
    dirRef.current = 1
    setGallop(0)
    setState('charging')
    setMessage(`Charging down the lists against ${opponent.name} — STRIKE NOW!`)
  }

  const strikeLance = () => {
    if (state !== 'charging') return
    const dist = Math.abs(markerRef.current - 50)
    setGallop(100)

    if (dist <= diff.sweetHalf * 0.45) {
      soundEngine.playAchievement()
      const np = playerPts + 2
      setPlayerPts(np)
      setMessage(`UNHORSED! Direct golden helm strike on ${opponent.name}! (+2 Points)`)
      finishPass(np, enemyPts)
    } else if (dist <= diff.sweetHalf) {
      soundEngine.playSword()
      const np = playerPts + 1
      setPlayerPts(np)
      setMessage(`SPLINTERED LANCE! Clean shield hit on ${opponent.name}! (+1 Point)`)
      finishPass(np, enemyPts)
    } else {
      soundEngine.playBell()
      const ne = enemyPts + 1
      setEnemyPts(ne)
      setMessage(`GLANCING BLOW! ${opponent.name} took the pass!`)
      finishPass(playerPts, ne)
    }
  }

  const finishPass = (np, ne) => {
    if (np >= 2) {
      if (matchIdx + 1 >= OPPONENTS.length) {
        setState('champion')
        unlockAchievement('kingslayer')
        recordGameResult('joustWins', (chronicle.gameScores.joustWins || 0) + 1, true, 160)
      } else {
        setState('result')
      }
    } else if (ne >= 2) {
      setState('defeated')
      recordGameResult('joustWins', chronicle.gameScores.joustWins || 0, false, 40)
    } else {
      setState('ready')
    }
  }

  const nextOpponent = () => {
    setMatchIdx((m) => m + 1)
    setPlayerPts(0)
    setEnemyPts(0)
    setGallop(0)
    setState('ready')
    setMessage(`Next round: Face ${OPPONENTS[matchIdx + 1].name}!`)
  }

  const resetTourney = () => {
    setMatchIdx(0)
    setPlayerPts(0)
    setEnemyPts(0)
    setGallop(0)
    setState('ready')
    setMessage('A fresh Hand’s Tourney begins in King’s Landing!')
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.45)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <div>
          <span className="canon-badge">NEW ROYAL TOURNEY SKILL GAME</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginTop: 6 }}>
            Tournament Joust
          </h2>
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, color: 'var(--gold-bright)' }}>
          ROUND {matchIdx + 1}/3 · YOU {playerPts} – {enemyPts} {opponent.name.toUpperCase()} · TITLES: {chronicle.gameScores.joustWins || 0}
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: 14 }}>
        {Object.entries(JOUST_DIFFS).map(([k, d]) => (
          <button key={k} type="button" disabled={state === 'charging'} className={`filter-pill ${difficulty === k ? 'active' : ''}`} onClick={() => setDifficulty(k)}>
            {d.label}
          </button>
        ))}
      </div>

      {/* Animated Jousting Lists Stage */}
      <div style={{ padding: 20, background: 'linear-gradient(180deg, #17120c 0%, #241b11 65%, #120d08 100%)', border: '1px solid rgba(201,168,76,0.28)', marginBottom: 16 }}>
        <svg viewBox="0 0 640 160" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Pennants */}
          {[40, 120, 200, 280, 360, 440, 520, 600].map((x, i) => (
            <polygon key={x} points={`${x},12 ${x + 18},12 ${x + 9},34`} fill={i % 2 === 0 ? '#c9a84c' : '#8b1a1a'} opacity="0.7" />
          ))}
          {/* Wooden Tilt Barrier */}
          <rect x="40" y="106" width="560" height="8" fill="#5c4226" stroke="#c9a84c" strokeOpacity="0.4" />
          {/* Player Knight galloping right */}
          <g transform={`translate(${64 + gallop * 2.1}, 74)`}>
            <rect x="-18" y="8" width="38" height="22" rx="4" fill="#3a4a5e" stroke="#b9d7e8" />
            <circle cx="0" cy="-2" r="9" fill="#d4a84b" />
            <line x1="6" y1="6" x2="64" y2="2" stroke="#e8c97a" strokeWidth="3.5" />
          </g>
          {/* Opponent Knight galloping left */}
          <g transform={`translate(${576 - gallop * 2.1}, 74)`}>
            <rect x="-20" y="8" width="38" height="22" rx="4" fill={opponent.color} stroke="#f5e6c8" />
            <circle cx="0" cy="-2" r="9" fill="#89929a" />
            <line x1="-6" y1="6" x2="-64" y2="2" stroke="#d95b5b" strokeWidth="3.5" />
          </g>
        </svg>

        {/* Sweet-Spot Timing Meter */}
        <div style={{ marginTop: 14 }}>
          <div style={{ position: 'relative', height: 24, background: '#0e0c0a', border: '1px solid rgba(201,168,76,0.4)', overflow: 'hidden' }}>
            {/* Outer Hit Zone */}
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${50 - diff.sweetHalf}%`, width: `${diff.sweetHalf * 2}%`, background: 'rgba(201,168,76,0.28)' }} />
            {/* Bullseye Unhorse Zone */}
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${50 - diff.sweetHalf * 0.45}%`, width: `${diff.sweetHalf * 0.9}%`, background: 'rgba(232,201,122,0.68)' }} />
            {/* Moving Lance Marker */}
            <div style={{ position: 'absolute', top: -2, bottom: -2, left: `${marker}%`, width: 6, marginLeft: -3, background: '#fff', boxShadow: '0 0 12px #fff' }} />
          </div>
          <p style={{ textAlign: 'center', marginTop: 10, color: 'var(--parchment-light)', fontStyle: 'italic' }}>{message}</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        {state === 'ready' && (
          <button type="button" className="btn-forged" onClick={startCharge}>
            <Swords size={15} /> Ride the Lists vs {opponent.name}
          </button>
        )}
        {state === 'charging' && (
          <button type="button" className="btn-blood" style={{ padding: '16px 40px', fontSize: 13 }} onClick={strikeLance}>
            ⚔ STRIKE LANCE NOW!
          </button>
        )}
        {state === 'result' && (
          <button type="button" className="btn-forged" onClick={nextOpponent}>
            Advance to {OPPONENTS[matchIdx + 1]?.name} →
          </button>
        )}
        {(state === 'champion' || state === 'defeated') && (
          <div style={{ textAlign: 'center' }}>
            {state === 'champion' && <Award size={32} color="var(--gold-bright)" style={{ marginBottom: 8 }} />}
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: state === 'champion' ? 'var(--gold-bright)' : '#f08a8a', marginBottom: 10 }}>
              {state === 'champion' ? 'Champion of the Hand’s Tourney!' : `Unhorsed by ${opponent.name}`}
            </h3>
            <button type="button" className="btn-forged" onClick={resetTourney}>
              <RotateCcw size={14} /> Enter New Tourney
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
