import { useEffect, useRef, useState } from 'react'
import { Flame, Sparkles, RotateCcw, Play } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const EGG_DIFFS = {
  squire: { label: 'Squire (Easy · 4 Rounds)', targetRounds: 4, flashMs: 650, gapMs: 260 },
  knight: { label: 'Knight (Normal · 5 Rounds)', targetRounds: 5, flashMs: 520, gapMs: 220 },
  lord: { label: 'Lord (Hard · 6 Rounds)', targetRounds: 6, flashMs: 410, gapMs: 180 },
  king: { label: 'King (Extreme · 8 Rounds)', targetRounds: 8, flashMs: 310, gapMs: 140 },
}

const RUNES = [
  { id: 0, name: 'DRACARYS', sub: 'Obsidian Flame', color: '#d95b26', glow: 'rgba(217, 91, 38, 0.7)' },
  { id: 1, name: 'VALYRIA', sub: 'Blood Ruby', color: '#b8292f', glow: 'rgba(184, 41, 47, 0.7)' },
  { id: 2, name: 'AURELIA', sub: 'Sun Gold', color: '#e8c97a', glow: 'rgba(232, 201, 122, 0.7)' },
  { id: 3, name: 'WINTER', sub: 'Ice Song', color: '#7cc2e8', glow: 'rgba(124, 194, 232, 0.7)' },
]

function randomRuneId() {
  return Math.floor(Math.random() * RUNES.length)
}

export default function DragonEggGame() {
  const [difficulty, setDifficulty] = useState('squire')
  const [phase, setPhase] = useState('idle') // idle | showing | input | hatched | failed
  const [sequence, setSequence] = useState([])
  const [inputIdx, setInputIdx] = useState(0)
  const [litRune, setLitRune] = useState(null)
  const [round, setRound] = useState(0)
  const [hatchedName, setHatchedName] = useState('Drogon')
  const timersRef = useRef([])
  const { recordGameResult, unlockAchievement } = useRealm()

  const cfg = EGG_DIFFS[difficulty]

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const playSequence = (seq, diffKey) => {
    clearTimers()
    const c = EGG_DIFFS[diffKey]
    setPhase('showing')
    setInputIdx(0)

    seq.forEach((runeId, i) => {
      const startAt = 350 + i * (c.flashMs + c.gapMs)
      const t1 = setTimeout(() => {
        setLitRune(runeId)
        soundEngine.playClick()
      }, startAt)
      const t2 = setTimeout(() => {
        setLitRune(null)
      }, startAt + c.flashMs)
      timersRef.current.push(t1, t2)
    })

    const doneAt = 350 + seq.length * (c.flashMs + c.gapMs) + 120
    const tEnd = setTimeout(() => {
      setPhase('input')
    }, doneAt)
    timersRef.current.push(tEnd)
  }

  const startRitual = (nextDiff = difficulty) => {
    clearTimers()
    setDifficulty(nextDiff)
    const firstSeq = [randomRuneId(), randomRuneId()]
    setSequence(firstSeq)
    setRound(1)
    soundEngine.playFire()
    playSequence(firstSeq, nextDiff)
  }

  const pressRune = (runeId) => {
    if (phase !== 'input') return
    setLitRune(runeId)
    soundEngine.playSword()
    setTimeout(() => setLitRune(null), 180)

    if (sequence[inputIdx] !== runeId) {
      setPhase('failed')
      recordGameResult('dragonEggBest', round * 25, false, 35)
      return
    }

    const nextIdx = inputIdx + 1
    if (nextIdx >= sequence.length) {
      if (round >= cfg.targetRounds) {
        soundEngine.playFire()
        const names = ['Drogon — The Winged Shadow', 'Rhaegal — The Emerald Flame', 'Viserion — The Cream & Gold Wyrm', 'Balerion Reborn']
        const pick = names[round % names.length]
        setHatchedName(pick)
        setPhase('hatched')
        recordGameResult('dragonEggBest', cfg.targetRounds * 100, true, 120)
        unlockAchievement('dracarys-secret')
      } else {
        const nextSeq = [...sequence, randomRuneId()]
        setSequence(nextSeq)
        setRound((r) => r + 1)
        const t = setTimeout(() => playSequence(nextSeq, difficulty), 500)
        timersRef.current.push(t)
      }
    } else {
      setInputIdx(nextIdx)
    }
  }

  const heatPct = phase === 'hatched' ? 100 : Math.min(95, Math.round((round / cfg.targetRounds) * 100))

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(217, 91, 38, 0.45)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 2 }}>
            VALYRIAN BLOOD-FIRE MEMORY RITUAL
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', margin: 0 }}>
            Dragon Egg Hatching
          </h2>
        </div>
        <button type="button" className="btn-blood" onClick={() => startRitual(difficulty)}>
          {phase === 'idle' ? <><Play size={14} /> Ignite the Pyre</> : <><RotateCcw size={14} /> Restart Ritual</>}
        </button>
      </div>

      {/* Difficulty Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {Object.entries(EGG_DIFFS).map(([k, v]) => (
          <button
            key={k}
            type="button"
            className={`filter-pill ${difficulty === k ? 'active' : ''}`}
            onClick={() => startRitual(k)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Egg Pyre Heat Meter */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.2em', color: '#f0823a', marginBottom: 6 }}>
          <span>PYRE HEAT · ROUND {round} / {cfg.targetRounds}</span>
          <span>{heatPct}%</span>
        </div>
        <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(217,91,38,0.4)' }}>
          <div style={{ width: `${heatPct}%`, height: '100%', background: 'linear-gradient(90deg, #7e1515, #d95b26, #e8c97a)', transition: 'width 0.35s ease' }} />
        </div>
      </div>

      {/* Status Banner */}
      <div style={{ textAlign: 'center', marginBottom: 18, padding: '10px 14px', background: 'rgba(10,8,6,0.75)', border: '1px solid rgba(201,168,76,0.18)' }}>
        {phase === 'idle' && <span style={{ color: 'var(--ash)' }}>Click <strong>Ignite the Pyre</strong>, watch the Valyrian runes flash, then repeat the sequence to crack the petrified egg!</span>}
        {phase === 'showing' && <span style={{ color: '#f0823a', fontFamily: 'var(--font-heading)', letterSpacing: '0.18em' }}><Flame size={14} style={{ marginRight: 6 }} /> WATCH THE VALYRIAN RUNES...</span>}
        {phase === 'input' && <span style={{ color: 'var(--gold-bright)', fontFamily: 'var(--font-heading)', letterSpacing: '0.18em' }}><Sparkles size={14} style={{ marginRight: 6 }} /> YOUR TURN! REPEAT {sequence.length} RUNES ({inputIdx}/{sequence.length})</span>}
        {phase === 'hatched' && <span style={{ color: '#9ed49e', fontFamily: 'var(--font-display)', fontSize: 18 }}>THE SHELL SHATTERS! {hatchedName} IS BORN!</span>}
        {phase === 'failed' && <span style={{ color: '#f08a8a' }}>The flame flickered on Round {round}. Click Restart Ritual to rekindle the pyre!</span>}
      </div>

      {/* 4 Interactive Valyrian Runes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14, maxWidth: 520, margin: '0 auto' }}>
        {RUNES.map((r) => {
          const isLit = litRune === r.id
          return (
            <button
              key={r.id}
              type="button"
              disabled={phase !== 'input'}
              onClick={() => pressRune(r.id)}
              style={{
                padding: '26px 16px',
                background: isLit
                  ? `radial-gradient(circle, ${r.color} 0%, #1a0d08 85%)`
                  : 'linear-gradient(180deg, rgba(22, 18, 14, 0.94) 0%, rgba(10, 9, 7, 0.98) 100%)',
                border: `2px solid ${isLit ? '#fff2d0' : r.color}`,
                boxShadow: isLit ? `0 0 32px ${r.glow}` : 'none',
                color: 'var(--parchment-light)',
                cursor: phase === 'input' ? 'pointer' : 'default',
                transform: isLit ? 'scale(1.03)' : 'scale(1)',
                transition: 'all 0.14s ease',
              }}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, letterSpacing: '0.12em', color: isLit ? '#fff' : r.color }}>
                {r.name}
              </div>
              <div style={{ fontSize: 12, fontStyle: 'italic', color: isLit ? '#fff2d0' : 'var(--ash-dim)', marginTop: 4 }}>
                {r.sub}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
