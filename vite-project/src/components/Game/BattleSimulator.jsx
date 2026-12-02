import { useState } from 'react'
import { Flame, Shield, Swords, RotateCcw } from 'lucide-react'
import { GREAT_HOUSES } from '../../data/houses'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'

const COMMANDERS = [
  { name: 'Robb Stark (Cavalry Flank +25%)', bonus: 'flank', mult: 1.25 },
  { name: 'Tywin Lannister (Shield Wall +25%)', bonus: 'phalanx', mult: 1.25 },
  { name: 'Stannis Baratheon (Arrow & Siege +25%)', bonus: 'volley', mult: 1.25 },
  { name: 'Daenerys Targaryen (Dragonfire +40%)', bonus: 'trump', mult: 1.4 },
  { name: 'Oberyn Martell (Ambush Feint +30%)', bonus: 'feint', mult: 1.3 },
]

const TACTICS = [
  { id: 'flank', name: 'Cavalry Flank', beats: 'volley', weakTo: 'phalanx', desc: 'Heavy horse smashes archers & supply lines.' },
  { id: 'phalanx', name: 'Shield Phalanx', beats: 'flank', weakTo: 'volley', desc: 'Spear wall breaks charging knights.' },
  { id: 'volley', name: 'Flaming Volley', beats: 'phalanx', weakTo: 'flank', desc: 'Rains fire onto slow shield formations.' },
  { id: 'feint', name: 'Feigned Retreat', beats: 'phalanx', weakTo: 'volley', desc: 'High-risk Whispering Wood ambush trap.' },
]

const BATTLE_DIFFS = {
  squire: { label: 'Squire (Easy)', playerMult: 1.3, enemyMult: 0.72 },
  knight: { label: 'Knight (Normal)', playerMult: 1.0, enemyMult: 1.0 },
  lord: { label: 'Lord (Hard)', playerMult: 0.88, enemyMult: 1.25 },
  king: { label: 'King (Extreme)', playerMult: 0.75, enemyMult: 1.5 },
}

function resolveTacticalRound(orderId, commander, enemyHouseName, diffKey) {
  const diff = BATTLE_DIFFS[diffKey] || BATTLE_DIFFS.squire
  const isTrump = orderId === 'trump'
  const enemyTactic = TACTICS[Math.floor(Math.random() * TACTICS.length)]
  const playerTactic = TACTICS.find((t) => t.id === orderId)

  let pDmg = (14 + Math.floor(Math.random() * 10)) * diff.playerMult
  let eDmg = (14 + Math.floor(Math.random() * 10)) * diff.enemyMult
  let summary

  if (isTrump) {
    pDmg = Math.round((34 + Math.random() * 10) * (commander.bonus === 'trump' ? commander.mult : 1) * diff.playerMult)
    eDmg = Math.round((6 + Math.floor(Math.random() * 6)) * diff.enemyMult)
    summary = `DRACARYS / WILDFIRE! Your devastating strike engulfs House ${enemyHouseName}’s ${enemyTactic.name} (-${pDmg} enemy strength)!`
  } else {
    if (commander.bonus === orderId) pDmg = pDmg * commander.mult
    if (playerTactic.beats === enemyTactic.id) {
      pDmg = Math.round(pDmg * 1.55)
      eDmg = Math.round(eDmg * 0.6)
      summary = `COUNTERED! Your ${playerTactic.name} shattered ${enemyHouseName}’s ${enemyTactic.name} (-${pDmg} enemy / -${eDmg} yours).`
    } else if (playerTactic.weakTo === enemyTactic.id) {
      pDmg = Math.round(pDmg * 0.65)
      eDmg = Math.round(eDmg * 1.45)
      summary = `OUTMANEUVERED! Enemy ${enemyTactic.name} punished your ${playerTactic.name} (-${pDmg} enemy / -${eDmg} yours).`
    } else {
      pDmg = Math.round(pDmg)
      eDmg = Math.round(eDmg)
      summary = `BLOODY CLASH! Your ${playerTactic.name} collided head-on with enemy ${enemyTactic.name} (-${pDmg} enemy / -${eDmg} yours).`
    }
  }

  return {
    isTrump,
    pDmg,
    eDmg,
    summary,
    playerOrder: isTrump ? 'DRACARYS' : playerTactic.name,
    enemyOrder: enemyTactic.name,
  }
}

export default function BattleSimulator() {
  const [difficulty, setDifficulty] = useState('squire')
  const [playerHouse, setPlayerHouse] = useState(GREAT_HOUSES[0])
  const [enemyHouse, setEnemyHouse] = useState(GREAT_HOUSES[1])
  const [commander, setCommander] = useState(COMMANDERS[0])
  const [phase, setPhase] = useState('setup') // setup | battle | done
  const [round, setRound] = useState(1)
  const [playerForce, setPlayerForce] = useState(100)
  const [enemyForce, setEnemyForce] = useState(100)
  const [trumpLeft, setTrumpLeft] = useState(1)
  const [clashAnim, setClashAnim] = useState(null) // { playerTactic, enemyTactic }
  const [log, setLog] = useState([])
  const { recordGameResult, unlockAchievement } = useRealm()

  const startCampaign = () => {
    soundEngine.playSword()
    setPhase('battle')
    setRound(1)
    setPlayerForce(100)
    setEnemyForce(100)
    setTrumpLeft(1)
    setClashAnim(null)
    setLog([`Warhorns sound! House ${playerHouse.name} faces House ${enemyHouse.name} on the Trident.`])
  }

  const issueOrder = (orderId) => {
    if (orderId === 'trump' && trumpLeft <= 0) return

    const res = resolveTacticalRound(orderId, commander, enemyHouse.name, difficulty)
    if (res.isTrump) {
      soundEngine.playFire()
      setTrumpLeft(0)
    } else {
      soundEngine.playSword()
    }

    const nextEnemy = Math.max(0, enemyForce - res.pDmg)
    const nextPlayer = Math.max(0, playerForce - res.eDmg)
    setEnemyForce(nextEnemy)
    setPlayerForce(nextPlayer)
    setClashAnim({ playerOrder: res.playerOrder, enemyOrder: res.enemyOrder, isTrump: res.isTrump })
    setLog((prev) => [`Round ${round}: ${res.summary}`, ...prev])

    if (nextEnemy <= 0 || nextPlayer <= 0 || round >= 5) {
      const won = nextPlayer >= nextEnemy
      setPhase('done')
      if (won) {
        soundEngine.playAchievement()
        unlockAchievement('kingslayer')
      } else {
        soundEngine.playBell()
      }
      recordGameResult('battleWins', won ? 1 : 0, won, won ? 130 : 45)
    } else {
      setRound((r) => r + 1)
    }
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.44)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <span className="canon-badge">INTERACTIVE TACTICAL WAR COMMAND</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginTop: 6 }}>
            Battle of Westeros
          </h2>
        </div>
        {phase !== 'setup' && (
          <button type="button" className="btn-oath" onClick={() => setPhase('setup')}>
            <RotateCcw size={14} /> Change Houses
          </button>
        )}
      </div>

      {phase === 'setup' ? (
        <>
          <div className="filter-bar" style={{ marginBottom: 16 }}>
            {Object.entries(BATTLE_DIFFS).map(([k, d]) => (
              <button key={k} type="button" className={`filter-pill ${difficulty === k ? 'active' : ''}`} onClick={() => setDifficulty(k)}>
                {d.label}
              </button>
            ))}
          </div>
          <div className="grid-2">
          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
              COMMAND YOUR HOUSE
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {GREAT_HOUSES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`filter-pill ${playerHouse.id === h.id ? 'active' : ''}`}
                  style={{ padding: '6px 10px', fontSize: 9 }}
                  onClick={() => setPlayerHouse(h)}
                >
                  {h.name}
                </button>
              ))}
            </div>

            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: '#e07a7a', marginBottom: 8 }}>
              CHOOSE RIVAL HOUSE
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {GREAT_HOUSES.filter((h) => h.id !== playerHouse.id).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`filter-pill ${enemyHouse.id === h.id ? 'active' : ''}`}
                  style={{ padding: '6px 10px', fontSize: 9 }}
                  onClick={() => setEnemyHouse(h)}
                >
                  {h.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
                SELECT FIELD COMMANDER
              </p>
              <select
                className="realm-input"
                style={{ width: '100%', marginBottom: 16 }}
                value={commander.name}
                onChange={(e) => setCommander(COMMANDERS.find((c) => c.name === e.target.value) || COMMANDERS[0])}
              >
                {COMMANDERS.map((c) => (
                  <option key={c.name} value={c.name} style={{ background: '#0e0c0a' }}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: 18, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.2)' }}>
                <div style={{ textAlign: 'center' }}>
                  <Sigil type={playerHouse.sigilKey} size={64} color={playerHouse.accent} />
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, color: playerHouse.accent, marginTop: 6 }}>{playerHouse.name}</p>
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--gold)' }}>VS</span>
                <div style={{ textAlign: 'center' }}>
                  <Sigil type={enemyHouse.sigilKey} size={64} color={enemyHouse.accent} />
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, color: enemyHouse.accent, marginTop: 6 }}>{enemyHouse.name}</p>
                </div>
              </div>
            </div>

            <button type="button" className="btn-forged" onClick={startCampaign}>
              <Swords size={15} /> Sound the Warhorns &amp; Take Command
            </button>
          </div>
        </div>
        </>
      ) : (
        <>
          {/* Visual 2D SVG Battlefield Map */}
          <div style={{ padding: 16, background: 'rgba(8,7,6,0.92)', border: '1px solid rgba(201,168,76,0.28)', marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sigil type={playerHouse.sigilKey} size={36} color={playerHouse.accent} />
                <div>
                  <strong style={{ color: playerHouse.accent, fontFamily: 'var(--font-heading)', fontSize: 11 }}>HOUSE {playerHouse.name}</strong>
                  <div className="stat-bar-track" style={{ width: 150, marginTop: 4 }}>
                    <div className="stat-bar-fill" style={{ width: `${playerForce}%`, background: playerHouse.accent }} />
                  </div>
                </div>
                <span style={{ fontSize: 12, color: 'var(--parchment)' }}>{playerForce}%</span>
              </div>

              <span className="canon-badge">ROUND {round} / 5</span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--parchment)' }}>{enemyForce}%</span>
                <div>
                  <strong style={{ color: enemyHouse.accent, fontFamily: 'var(--font-heading)', fontSize: 11 }}>HOUSE {enemyHouse.name}</strong>
                  <div className="stat-bar-track" style={{ width: 150, marginTop: 4 }}>
                    <div className="stat-bar-fill" style={{ width: `${enemyForce}%`, background: '#b83232' }} />
                  </div>
                </div>
                <Sigil type={enemyHouse.sigilKey} size={36} color={enemyHouse.accent} />
              </div>
            </div>

            <svg viewBox="0 0 640 140" style={{ width: '100%', height: 'auto', background: 'linear-gradient(90deg, #10161c 0%, #1c1711 50%, #1c0f0f 100%)', border: '1px solid rgba(201,168,76,0.18)' }}>
              {/* Battlefield river & ridge */}
              <path d="M 320 0 Q 305 70 330 140" fill="none" stroke="rgba(94,160,209,0.35)" strokeWidth="14" />
              {/* Player Regiments */}
              {Array.from({ length: Math.max(1, Math.ceil(playerForce / 20)) }).map((_, i) => (
                <rect key={`p-${i}`} x={60 + i * 28 + (clashAnim ? 46 : 0)} y={28 + (i % 3) * 32} width="20" height="14" rx="2" fill={playerHouse.accent} stroke="#f5e6c8" strokeWidth="1" style={{ transition: 'x 0.4s ease' }} />
              ))}
              {/* Enemy Regiments */}
              {Array.from({ length: Math.max(1, Math.ceil(enemyForce / 20)) }).map((_, i) => (
                <rect key={`e-${i}`} x={560 - i * 28 - (clashAnim ? 46 : 0)} y={28 + (i % 3) * 32} width="20" height="14" rx="2" fill="#a82a2a" stroke="#f5c6c6" strokeWidth="1" style={{ transition: 'x 0.4s ease' }} />
              ))}
              {/* Clash arrow / fire arc */}
              {clashAnim && (
                <>
                  <path
                    d="M 180 70 Q 320 12 460 70"
                    fill="none"
                    stroke={clashAnim.isTrump ? '#ff7b24' : '#e8c97a'}
                    strokeWidth={clashAnim.isTrump ? '4' : '2'}
                    strokeDasharray="6 4"
                  />
                  <text x="320" y="76" textAnchor="middle" fill={clashAnim.isTrump ? '#ffae42' : '#f5e6c8'} fontFamily="Cinzel, serif" fontSize="11">
                    {clashAnim.playerOrder} ⚔ {clashAnim.enemyOrder}
                  </text>
                </>
              )}
            </svg>
          </div>

          {/* Interactive Tactical Commands */}
          {phase === 'battle' ? (
            <div style={{ marginBottom: 18 }}>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 10 }}>
                ISSUE YOUR TACTICAL ORDER (ROUND {round}):
              </p>
              <div className="grid-2" style={{ gap: 10, marginBottom: 10 }}>
                {TACTICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="btn-oath"
                    style={{ flexDirection: 'column', alignItems: 'flex-start', textTransform: 'none', padding: '12px 16px', gap: 4 }}
                    onClick={() => issueOrder(t.id)}
                  >
                    <strong style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.18em', color: 'var(--gold-bright)' }}>
                      ⚔ {t.name.toUpperCase()}
                    </strong>
                    <span style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ash)' }}>{t.desc}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn-blood"
                style={{ width: '100%' }}
                disabled={trumpLeft <= 0}
                onClick={() => issueOrder('trump')}
              >
                <Flame size={15} /> {trumpLeft > 0 ? 'UNLEASH DRAGONFIRE / WILDFIRE TRUMP CARD (1 USE)' : 'Trump Card Expended'}
              </button>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 24, border: `1px solid ${playerForce >= enemyForce ? 'var(--gold)' : 'var(--blood-bright)'}`, marginBottom: 18 }}>
              <Shield size={28} color={playerForce >= enemyForce ? 'var(--gold-bright)' : '#f08a8a'} style={{ marginBottom: 8 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 10 }}>
                {playerForce >= enemyForce ? `Victory for House ${playerHouse.name}!` : `House ${enemyHouse.name} Claimed the Field`}
              </h3>
              <button type="button" className="btn-forged" onClick={startCampaign}>
                Fight Again
              </button>
            </div>
          )}

          {/* Live War Log */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {log.slice(0, 5).map((entry, idx) => (
              <p key={idx} style={{ fontSize: 13.5, color: idx === 0 ? 'var(--parchment-light)' : 'var(--ash-dim)', fontStyle: 'italic' }}>
                • {entry}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
