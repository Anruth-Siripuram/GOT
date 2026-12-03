import { useEffect, useState } from 'react'
import { ArrowLeft, Crown, Eye, RotateCcw } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'

const SCENARIOS = [
  {
    threat: 'TAX REBELLION',
    advisor: 'Lord Tywin advises iron; the Grand Maester advises compromise.',
    prompt: 'A powerful Riverlands lord refuses to pay royal taxes and bars his gates.',
    choices: [
      { key: 'A', label: 'Send troops to seize his treasury', mod: { army: -10, gold: 18, loyalty: -10, influence: 6 } },
      { key: 'B', label: 'Negotiate a reduced levy in exchange for noble hostages', mod: { gold: 8, loyalty: 8, influence: 8 } },
      { key: 'C', label: 'Bribe his own castellans to open the postern gate', mod: { gold: -12, intelligence: 14, loyalty: -4 } },
      { key: 'D', label: 'Threaten dragonfire or royal execution', mod: { dragons: -4, influence: 14, loyalty: -12, gold: 12 } },
    ],
  },
  {
    threat: 'ASSASSINATION PLOT',
    advisor: 'Your Master of Whisperers warns that a Faceless Man wears a courtier’s smile.',
    prompt: 'Intercepted Braavosi ciphers reveal an active contract on your life.',
    choices: [
      { key: 'A', label: 'Double the Kingsguard and purge suspicious courtiers', mod: { loyalty: -8, intelligence: 8, army: -4 } },
      { key: 'B', label: 'Pay double the bounty to uncover who hired them', mod: { gold: -16, intelligence: 18, influence: 8 } },
      { key: 'C', label: 'Set a royal decoy at the feast and ambush the killer', mod: { intelligence: 12, loyalty: 8, army: -6 } },
      { key: 'D', label: 'Walk among the smallfolk openly to show no fear', mod: { loyalty: 14, influence: 6, intelligence: -8 } },
    ],
  },
  {
    threat: 'IRON BANK DEBT',
    advisor: 'Tycho Nestoris waits in the Throne Room with cold politeness.',
    prompt: 'The Iron Bank of Braavos warns that unless gold is sent, they will fund your rival.',
    choices: [
      { key: 'A', label: 'Pay the full installment from royal coffers', mod: { gold: -18, influence: 14, loyalty: 6 } },
      { key: 'B', label: 'Grant Braavosi galleys tariff exemptions in Blackwater Bay', mod: { gold: -6, influence: 10, loyalty: -6 } },
      { key: 'C', label: 'Confiscate rebel lord estates to pay the debt', mod: { gold: 16, army: -8, loyalty: -12 } },
      { key: 'D', label: 'Fly your dragons above their ship to intimidate the envoy', mod: { dragons: 8, influence: 10, gold: -4 } },
    ],
  },
  {
    threat: 'WINTER FAMINE',
    advisor: 'White ravens have arrived from the Citadel — autumn is dead.',
    prompt: 'Early blizzards ruin the harvest across the Crownlands. Starving crowds press the Mud Gate.',
    choices: [
      { key: 'A', label: 'Charter grain fleets from Highgarden and Pentos', mod: { gold: -16, loyalty: 20, influence: 8 } },
      { key: 'B', label: 'Requisition noble castle cellars for the smallfolk', mod: { loyalty: 16, influence: -10, army: -4 } },
      { key: 'C', label: 'Seal the city gates to protect military rations', mod: { army: 10, loyalty: -18, influence: -8 } },
      { key: 'D', label: 'Deploy little birds to break merchant grain hoarding', mod: { intelligence: 12, loyalty: 12, gold: -6 } },
    ],
  },
  {
    threat: 'THE RED COMET & DRAGON EGG',
    advisor: 'A bleeding star splits the night sky; sailors bring a fossilized egg from Asshai.',
    prompt: 'A merchant offers a priceless petrified dragon egg for royal patronage.',
    choices: [
      { key: 'A', label: 'Purchase the egg and summon Valyrian scholars', mod: { gold: -14, dragons: 22, influence: 10 } },
      { key: 'B', label: 'Seize it by royal decree as Targaryen Crown property', mod: { dragons: 16, loyalty: -8, influence: -6 } },
      { key: 'C', label: 'Host a grand royal tourney to celebrate the omen', mod: { gold: -10, loyalty: 16, influence: 12 } },
      { key: 'D', label: 'Sell rights to the Citadel to fund the realm’s armies', mod: { gold: 16, army: 10, dragons: -6 } },
    ],
  },
  {
    threat: 'SUCCESSION CRISIS',
    advisor: 'Two cousins march on Highgarden; civil war looms by moonrise.',
    prompt: 'Rival claimants contest a Great House seat and demand your royal judgment.',
    choices: [
      { key: 'A', label: 'Seal a binding marriage pact between both branches', mod: { influence: 14, loyalty: 12, gold: -8 } },
      { key: 'B', label: 'Back the wealthiest heir in exchange for war gold', mod: { gold: 18, loyalty: -10, influence: 6 } },
      { key: 'C', label: 'Place the keep under direct Crown stewardship', mod: { army: 10, intelligence: 8, loyalty: -8 } },
      { key: 'D', label: 'Order a sacred Trial by Combat before the court', mod: { army: -4, influence: 12, loyalty: 6 } },
    ],
  },
  {
    threat: 'BETRAYAL ON THE COUNCIL',
    advisor: 'Coded scrolls were found in a councilor’s chambers.',
    prompt: 'One of your own Small Councilors is feeding troop movements to Essos.',
    choices: [
      { key: 'A', label: 'Feed the traitor false battle plans to trap your foes', mod: { intelligence: 18, army: 12, loyalty: 4 } },
      { key: 'B', label: 'Execute him publicly at Baelor’s Sept at dawn', mod: { loyalty: -6, influence: 14, intelligence: -4 } },
      { key: 'C', label: 'Turn him into a double agent in exchange for his life', mod: { intelligence: 16, gold: -6, influence: -4 } },
      { key: 'D', label: 'Seize his lands and send him to take the black', mod: { gold: 14, loyalty: 10, influence: 4 } },
    ],
  },
]

function getReignEpithet(stats) {
  if (stats.dragons >= 75) return 'The Dragonlord'
  if (stats.gold >= 78) return 'The Golden Hand'
  if (stats.loyalty >= 78) return 'The Beloved'
  if (stats.intelligence >= 78) return 'The Spider Sovereign'
  if (stats.army >= 78) return 'The Conqueror'
  return 'The Steady Crown'
}

export default function ThroneGame({ mode = 'claim', paused = false, onHudChange }) {
  const maxTurns = mode === 'survival' ? 20 : 10
  const [turn, setTurn] = useState(1)
  const [stats, setStats] = useState({ army: 60, gold: 60, influence: 60, loyalty: 60, intelligence: 55, dragons: 45 })
  const [deltas, setDeltas] = useState({})
  const [spiesLeft, setSpiesLeft] = useState(3)
  const [spyRevealed, setSpyRevealed] = useState(false)
  const [status, setStatus] = useState('playing')
  const [failReason, setFailReason] = useState('')
  const { recordGameResult, unlockAchievement, navigateRealm } = useRealm()

  useEffect(() => {
    onHudChange?.({
      score: turn,
      statusBadge: status === 'playing' ? `TURN ${turn}/${maxTurns} · ${getReignEpithet(stats).toUpperCase()}` : status.toUpperCase(),
      canPause: status === 'playing',
    })
  }, [turn, maxTurns, status, stats, onHudChange])

  const clamp = (n) => Math.max(0, Math.min(100, n))
  const scenario = SCENARIOS[(turn - 1) % SCENARIOS.length]

  const useLittleBirds = () => {
    if (spiesLeft <= 0 || spyRevealed) return
    soundEngine.playRaven()
    setSpiesLeft((s) => s - 1)
    setSpyRevealed(true)
  }

  const choose = (choice) => {
    if (paused) return
    soundEngine.playClick()
    const drift = mode === 'survival' ? -3 : -1
    const next = {
      army: clamp(stats.army + (choice.mod.army || 0) + drift),
      gold: clamp(stats.gold + (choice.mod.gold || 0) + drift),
      influence: clamp(stats.influence + (choice.mod.influence || 0)),
      loyalty: clamp(stats.loyalty + (choice.mod.loyalty || 0) + drift),
      intelligence: clamp(stats.intelligence + (choice.mod.intelligence || 0)),
      dragons: clamp(stats.dragons + (choice.mod.dragons || 0)),
    }
    const diff = {}
    Object.keys(next).forEach((k) => {
      const d = next[k] - stats[k]
      if (d !== 0) diff[k] = d
    })
    setDeltas(diff)
    setStats(next)
    setSpyRevealed(false)

    const zeroStat = Object.entries(next).find(([k, v]) => k !== 'dragons' && v <= 0)
    if (zeroStat) {
      soundEngine.playBell()
      setStatus('lost')
      setFailReason(`Your ${zeroStat[0].toUpperCase()} collapsed to zero on Turn ${turn}. The Iron Throne slipped from your grasp.`)
      unlockAchievement('the-broken-king')
      recordGameResult(mode === 'survival' ? 'throneSurvivalBest' : 'claimThroneWins', mode === 'survival' ? turn : 0, false, 45)
      return
    }

    if (turn >= maxTurns) {
      soundEngine.playAchievement()
      setStatus('won')
      unlockAchievement('iron-sovereign')
      recordGameResult(
        mode === 'survival' ? 'throneSurvivalBest' : 'claimThroneWins',
        mode === 'survival' ? maxTurns : 1,
        true,
        mode === 'survival' ? 220 : 150,
        mode === 'survival' ? 'throne-survival' : 'throne'
      )
      return
    }

    setTurn((t) => t + 1)
  }

  const restart = () => {
    setTurn(1)
    setStats({ army: 60, gold: 60, influence: 60, loyalty: 60, intelligence: 55, dragons: 45 })
    setDeltas({})
    setSpiesLeft(3)
    setSpyRevealed(false)
    setStatus('playing')
    setFailReason('')
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.44)' }}>
      <div className="arena-toolbar" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sigil type="crown" size={44} color="var(--gold)" />
          <div>
            <span className="canon-badge">{mode === 'survival' ? '20-TURN SURVIVAL MODE' : '10-TURN CLAIMANT CAMPAIGN'}</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 2.6vw, 28px)', color: 'var(--parchment-light)', margin: '4px 0 0' }}>
              {mode === 'survival' ? 'Throne Survival' : 'Claim the Iron Throne'}
            </h2>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {status === 'playing' && (
            <button type="button" className="btn-oath" disabled={paused || spiesLeft <= 0 || spyRevealed} onClick={useLittleBirds}>
              <Eye size={14} /> {spyRevealed ? 'Intel Active' : `Little Birds (${spiesLeft})`}
            </button>
          )}
          <button type="button" className="btn-oath" onClick={restart}>
            <RotateCcw size={14} /> Restart
          </button>
          <button type="button" className="btn-oath" onClick={() => navigateRealm('/games')}>
            <ArrowLeft size={14} /> Games
          </button>
        </div>
      </div>

      {/* 6 Realm Pillars with Live Stat Deltas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 12, marginBottom: 22 }}>
        {Object.entries(stats).map(([key, val]) => {
          const d = deltas[key]
          return (
            <div key={key} style={{ padding: 12, background: 'rgba(10,9,7,0.88)', border: `1px solid ${val < 22 ? '#c0392b' : 'rgba(201,168,76,0.22)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 6 }}>
                <span style={{ color: 'var(--ash)' }}>{key}</span>
                <span>
                  <span style={{ color: val < 22 ? '#e35656' : 'var(--gold-bright)' }}>{val}</span>
                  {d && (
                    <span style={{ marginLeft: 5, fontSize: 9.5, color: d > 0 ? '#7ad970' : '#ff6b6b' }}>
                      ({d > 0 ? `+${d}` : d})
                    </span>
                  )}
                </span>
              </div>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill"
                  style={{ width: `${val}%`, background: key === 'dragons' ? '#c0392b' : val < 22 ? '#a51d1d' : undefined }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {status === 'playing' ? (
        <div style={{ padding: 24, background: 'rgba(14,12,10,0.92)', border: '1px solid rgba(201,168,76,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <span className="canon-badge canon-badge--hotd">CRISIS: {scenario.threat}</span>
            <span style={{ fontSize: 12.5, fontStyle: 'italic', color: 'var(--gold)' }}>{scenario.advisor}</span>
          </div>
          <h3 style={{ fontFamily: 'var(--font-body)', fontSize: 22, fontStyle: 'italic', color: 'var(--parchment-light)', margin: '10px 0 20px' }}>
            {scenario.prompt}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 }}>
            {scenario.choices.map((c) => (
              <button
                key={c.key}
                type="button"
                className="btn-oath"
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  textAlign: 'left',
                  textTransform: 'none',
                  letterSpacing: '0.03em',
                  fontFamily: 'var(--font-body)',
                  fontSize: 15,
                  padding: '14px 18px',
                  gap: 6,
                }}
                onClick={() => choose(c)}
              >
                <span>
                  <strong style={{ color: 'var(--gold-bright)', fontFamily: 'var(--font-heading)', marginRight: 6 }}>{c.key} —</strong>
                  {c.label}
                </span>
                {spyRevealed && (
                  <span style={{ fontSize: 11.5, fontFamily: 'var(--font-heading)', color: '#9fd8ff', letterSpacing: '0.08em' }}>
                    {Object.entries(c.mod)
                      .map(([k, v]) => `${k.toUpperCase()} ${v > 0 ? `+${v}` : v}`)
                      .join(' · ')}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : status === 'won' ? (
        <div style={{ textAlign: 'center', padding: 32, border: '1px solid var(--gold)', background: 'rgba(201,168,76,0.08)' }}>
          <Crown size={38} color="var(--gold-bright)" style={{ marginBottom: 10 }} />
          <span className="canon-badge" style={{ marginBottom: 10 }}>
            ROYAL EPITHET EARNED: {getReignEpithet(stats).toUpperCase()}
          </span>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--parchment-light)', margin: '8px 0' }}>
            Long May You Reign!
          </h3>
          <p style={{ color: 'var(--ash)', marginBottom: 20 }}>
            History remembers you as <strong>{getReignEpithet(stats)}</strong> after holding the Iron Throne across all {maxTurns} turns.
          </p>
          <button type="button" className="btn-forged" onClick={restart}>
            Rule Again
          </button>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 32, border: '1px solid var(--blood-bright)', background: 'rgba(165,29,29,0.1)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: '#f08a8a', marginBottom: 8 }}>
            Usurped &amp; Broken
          </h3>
          <p style={{ color: 'var(--ash)', marginBottom: 20 }}>{failReason}</p>
          <button type="button" className="btn-blood" onClick={restart}>
            Press Your Claim Again
          </button>
        </div>
      )}
    </div>
  )
}
