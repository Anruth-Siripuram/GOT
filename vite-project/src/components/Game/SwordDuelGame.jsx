import { useEffect, useState } from 'react'
import { Flame, Shield, Swords, RotateCcw } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const DUEL_DIFFS = {
  squire: { label: 'Squire (Easy)', windowMs: 2600, enemyDmg: 14, playerDmg: 24 },
  knight: { label: 'Knight (Normal)', windowMs: 1750, enemyDmg: 20, playerDmg: 20 },
  lord: { label: 'Lord (Hard)', windowMs: 1150, enemyDmg: 26, playerDmg: 18 },
  king: { label: 'King (Extreme)', windowMs: 820, enemyDmg: 32, playerDmg: 16 },
}

const CHAMPIONS = [
  { id: 'jon', name: 'Jon Snow', weapon: 'Longclaw' },
  { id: 'arya', name: 'Arya Stark', weapon: 'Needle' },
  { id: 'brienne', name: 'Brienne of Tarth', weapon: 'Oathkeeper' },
  { id: 'oberyn', name: 'Oberyn Martell', weapon: 'Dornish Spear' },
]

const STANCES = ['HIGH', 'MID', 'LOW']
const pickRandomStance = () => STANCES[Math.floor(Math.random() * STANCES.length)]

export default function SwordDuelGame() {
  const [difficulty, setDifficulty] = useState('squire')
  const [champ, setChamp] = useState(CHAMPIONS[0])
  const [fighting, setFighting] = useState(false)
  const [outcome, setOutcome] = useState(null) // null | won | lost
  const [playerHp, setPlayerHp] = useState(100)
  const [enemyHp, setEnemyHp] = useState(100)
  const [fury, setFury] = useState(0)
  const [incoming, setIncoming] = useState('MID')
  const [timePct, setTimePct] = useState(100)
  const [clashText, setClashText] = useState('Match the opponent’s HIGH / MID / LOW strike to Parry & Riposte!')
  const { chronicle, recordGameResult, unlockAchievement } = useRealm()

  const diff = DUEL_DIFFS[difficulty]

  const startDuel = () => {
    soundEngine.playSword()
    setPlayerHp(100)
    setEnemyHp(100)
    setFury(0)
    setOutcome(null)
    setIncoming(pickRandomStance())
    setTimePct(100)
    setClashText(`${champ.name} draws ${champ.weapon}! Watch the incoming blade!`)
    setFighting(true)
  }

  useEffect(() => {
    if (!fighting) return
    const stepMs = 50
    const decay = (stepMs / diff.windowMs) * 100
    const timer = setInterval(() => {
      setTimePct((prev) => {
        if (prev - decay <= 0) {
          soundEngine.playBell()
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
          setIncoming(STANCES[Math.floor(Math.random() * STANCES.length)])
          return 100
        }
        return prev - decay
      })
    }, stepMs)
    return () => clearInterval(timer)
  }, [fighting, diff.windowMs, diff.enemyDmg, incoming, chronicle.gameScores.duelWins, recordGameResult])

  const parry = (stance) => {
    if (!fighting) return
    if (stance === incoming) {
      soundEngine.playSword()
      const dmg = diff.playerDmg
      setFury((f) => Math.min(100, f + 35))
      setEnemyHp((hp) => {
        const next = Math.max(0, hp - dmg)
        if (next <= 0) {
          setFighting(false)
          setOutcome('won')
          soundEngine.playAchievement()
          unlockAchievement('kingslayer')
          recordGameResult('duelWins', (chronicle.gameScores.duelWins || 0) + 1, true, 140)
        }
        return next
      })
      setClashText(`PERFECT PARRY & RIPOSTE! ${champ.weapon} deals ${dmg} damage!`)
    } else {
      soundEngine.playBell()
      setPlayerHp((hp) => {
        const next = Math.max(0, hp - Math.round(diff.enemyDmg * 0.8))
        if (next <= 0) {
          setFighting(false)
          setOutcome('lost')
          recordGameResult('duelWins', chronicle.gameScores.duelWins || 0, false, 35)
        }
        return next
      })
      setClashText(`Wrong guard! You blocked ${stance} against a ${incoming} swing!`)
    }
    setIncoming(pickRandomStance())
    setTimePct(100)
  }

  const valyrianStrike = () => {
    if (!fighting || fury < 100) return
    soundEngine.playFire()
    setFury(0)
    const dmg = 38
    setEnemyHp((hp) => {
      const next = Math.max(0, hp - dmg)
      if (next <= 0) {
        setFighting(false)
        setOutcome('won')
        soundEngine.playAchievement()
        unlockAchievement('kingslayer')
        recordGameResult('duelWins', (chronicle.gameScores.duelWins || 0) + 1, true, 140)
      }
      return next
    })
    setClashText(`VALYRIAN STEEL FINISHER! ${champ.name} unleashes a blinding strike (-${dmg} HP)!`)
    setIncoming(pickRandomStance())
    setTimePct(100)
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.45)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <span className="canon-badge canon-badge--hotd">NEW REAL-TIME SWORD DUEL</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginTop: 6 }}>
            Trial by Combat
          </h2>
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, color: 'var(--gold-bright)' }}>
          DUELS WON: {chronicle.gameScores.duelWins || 0}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(DUEL_DIFFS).map(([k, d]) => (
            <button key={k} type="button" disabled={fighting} className={`filter-pill ${difficulty === k ? 'active' : ''}`} onClick={() => setDifficulty(k)}>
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

      {/* Fighters Health HUD */}
      <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
        <div style={{ padding: 14, background: 'rgba(10,9,7,0.88)', border: '1px solid rgba(143,175,196,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-heading)', marginBottom: 6 }}>
            <span style={{ color: 'var(--parchment-light)' }}>{champ.name.toUpperCase()} ({champ.weapon})</span>
            <span style={{ color: '#8fafc4' }}>{playerHp} HP</span>
          </div>
          <div className="stat-bar-track">
            <div className="stat-bar-fill" style={{ width: `${playerHp}%`, background: '#6fb3d6' }} />
          </div>
        </div>

        <div style={{ padding: 14, background: 'rgba(10,9,7,0.88)', border: '1px solid rgba(184,41,47,0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-heading)', marginBottom: 6 }}>
            <span style={{ color: '#f08a8a' }}>THE CROWN&apos;S CHAMPION</span>
            <span style={{ color: '#f08a8a' }}>{enemyHp} HP</span>
          </div>
          <div className="stat-bar-track">
            <div className="stat-bar-fill" style={{ width: `${enemyHp}%`, background: '#c0392b' }} />
          </div>
        </div>
      </div>

      {/* Live Duel Stage */}
      <div style={{ padding: 24, textAlign: 'center', background: 'radial-gradient(circle at 50% 40%, rgba(201,168,76,0.12), rgba(8,7,6,0.94))', border: '1px solid rgba(201,168,76,0.3)', marginBottom: 16 }}>
        {fighting ? (
          <>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: '#f08a8a', marginBottom: 8 }}>
              INCOMING ENEMY STRIKE — PARRY NOW!
            </p>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(30px, 5vw, 48px)', color: 'var(--gold-bright)', marginBottom: 12, textShadow: '0 0 24px rgba(232,201,122,0.5)' }}>
              ⚔ {incoming} GUARD ⚔
            </div>
            <div className="stat-bar-track" style={{ maxWidth: 360, margin: '0 auto 20px', height: 10 }}>
              <div className="stat-bar-fill" style={{ width: `${timePct}%`, background: timePct < 35 ? '#e04242' : '#e8c97a', transition: 'width 0.05s linear' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
              {STANCES.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={st === incoming && difficulty === 'squire' ? 'btn-forged' : 'btn-oath'}
                  style={{ flex: '1 1 95px', minWidth: 92, minHeight: 48, padding: '14px 12px' }}
                  onClick={() => parry(st)}
                >
                  <Shield size={14} /> PARRY {st}
                </button>
              ))}
            </div>

            <button type="button" className="btn-blood" disabled={fury < 100} onClick={valyrianStrike}>
              <Flame size={15} /> {fury >= 100 ? 'UNLEASH VALYRIAN RIPOSTE! (-38 HP)' : `Valyrian Meter: ${fury}%`}
            </button>
          </>
        ) : (
          <div>
            <Swords size={34} color="var(--gold)" style={{ marginBottom: 10 }} />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: outcome === 'lost' ? '#f08a8a' : 'var(--parchment-light)', marginBottom: 10 }}>
              {outcome === 'won' ? 'Victory! The Gods Have Spoken!' : outcome === 'lost' ? 'Defeated in the Yard' : 'Enter the Combat Ring'}
            </h3>
            <p style={{ color: 'var(--ash)', marginBottom: 18 }}>{clashText}</p>
            <button type="button" className="btn-forged" onClick={startDuel}>
              {outcome ? <><RotateCcw size={14} /> Duel Again</> : <><Swords size={14} /> Draw Steel</>}
            </button>
          </div>
        )}
      </div>

      {fighting && <p style={{ textAlign: 'center', fontStyle: 'italic', color: 'var(--parchment)' }}>{clashText}</p>}
    </div>
  )
}
