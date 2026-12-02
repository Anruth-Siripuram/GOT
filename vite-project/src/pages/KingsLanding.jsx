import { useState } from 'react'
import { Crown, Scale, Castle, Coins } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'

const CITY_DISTRICTS = [
  {
    id: 'red-keep',
    name: 'The Red Keep',
    subtitle: 'Fortress of Aegon’s High Hill',
    desc: 'Built of pale red stone by Maegor the Cruel, riddled with secret tunnels, Maegor’s Holdfast, and the black cells beneath.',
    notable: 'Throne Room, Tower of the Hand, White Sword Tower',
  },
  {
    id: 'iron-throne-hall',
    name: 'The Throne Room',
    subtitle: 'Seat of the Seven Kingdoms',
    desc: 'Vaulted hall lit by tall stained-glass lancets where Aegon’s thousand blades tower above petitioners.',
    notable: 'Site of Jaime’s kingslaying and Ned Stark’s confrontation',
  },
  {
    id: 'small-council',
    name: 'Small Council Chamber',
    subtitle: 'Where the Realm Is Truly Ruled',
    desc: 'Around a carved table bearing golden marbles of attendance, the Hand, Grand Maester, and Masters of Coin, Ships, Laws, and Whisperers decide war and peace.',
    notable: 'Launch the Small Council Simulator below',
  },
  {
    id: 'flea-bottom',
    name: 'Flea Bottom',
    subtitle: 'Labyrinth of the Smallfolk',
    desc: 'Crowded slums beneath Visenya’s and Rhaenys’s Hills smelling of bowls of brown, alley ironworks, and desperate ambition.',
    notable: 'Birthplace of Ser Davos Seaworth and Gendry',
  },
  {
    id: 'dragonpit',
    name: 'The Dragonpit',
    subtitle: 'Ruined Dome of Rhaenys’s Hill',
    desc: 'Massive vaulted stone cavern built to house Targaryen dragons — ruined in 130 AC during the Storming of the Dragonpit and site of the Dragonpit Parley (TV Canon).',
    notable: 'Scorched vaults and bronze doors',
  },
  {
    id: 'sept',
    name: 'Great Sept of Baelor',
    subtitle: 'Marble Heart of the Faith',
    desc: 'Seven crystal towers crowning Visenya’s Hill where Eddard Stark was executed — and in TV Canon, annihilated by wildfire beneath the vaults.',
    notable: 'Center of the Faith of the Seven',
  },
]

const COUNCIL_DILEMMAS = [
  {
    title: 'The Iron Bank Calls Its Debt',
    advisors: [
      { role: 'MASTER OF COIN', quote: 'The treasury cannot sustain both our war garrisons and Braavosi interest.' },
      { role: 'MASTER OF SHIPS', quote: 'Our Blackwater fleet is half-rotten; cut naval funds and the sea belongs to Stannis.' },
      { role: 'MASTER OF WHISPERS', quote: 'Someone on this very council is already sending ravens to Braavos.' },
    ],
    choices: [
      { label: 'Raise merchant port tariffs across the Crownlands', effects: { treasury: 16, publicApproval: -12, stability: 4 } },
      { label: 'Negotiate a deferred grain & gold pact with Highgarden', effects: { treasury: 10, loyalty: 8, military: -4 } },
      { label: 'Defy the Iron Bank and pour coin into warships', effects: { military: 14, treasury: -12, stability: -8 } },
    ],
  },
  {
    title: 'Bread Riots in Flea Bottom',
    advisors: [
      { role: 'MASTER OF LAWS', quote: 'The Gold Cloaks can crush the mob before dusk, my lord.' },
      { role: 'GRAND MAESTER', quote: 'Starving men fear no steel; open the Red Keep cellars and mercy will calm the streets.' },
      { role: 'MASTER OF WHISPERS', quote: 'Rival agents are paying agitators to chant for a usurper.' },
    ],
    choices: [
      { label: 'Open royal granaries and distribute bread openly', effects: { publicApproval: 18, treasury: -12, stability: 10 } },
      { label: 'Send the City Watch to sweep the alleys with force', effects: { stability: 6, publicApproval: -16, loyalty: -6 } },
      { label: 'Arrest the hidden instigators quietly using little birds', effects: { stability: 10, loyalty: 8, treasury: -6 } },
    ],
  },
  {
    title: 'A Riverlord Refuses to Bend the Knee',
    advisors: [
      { role: 'MASTER OF SHIPS', quote: 'Blockade his rivers and starve his keep without wasting a legion.' },
      { role: 'MASTER OF COIN', quote: 'A quiet bribe to his sworn bannermen costs half as much as a siege.' },
      { role: 'GRAND MAESTER', quote: 'Offer royal pardon and a wardship at court to heal the wound.' },
    ],
    choices: [
      { label: 'Offer pardon and honorable fosterage at the Red Keep', effects: { loyalty: 14, stability: 8, military: -4 } },
      { label: 'Pay his rivals to turn his own castle gates', effects: { treasury: -14, stability: 8, loyalty: -6 } },
      { label: 'March the Crownlands host to crush him swiftly', effects: { military: -10, loyalty: -8, stability: 12 } },
    ],
  },
  {
    title: 'Wildfire Caches Beneath the City',
    advisors: [
      { role: 'GRAND MAESTER', quote: 'The Alchemists’ Guild stores enough wildfire to level Visenya’s Hill. Destroy it!' },
      { role: 'MASTER OF SHIPS', quote: 'Keep the jars — one wildfire ship can shatter an entire invasion fleet on the Blackwater.' },
      { role: 'MASTER OF WHISPERS', quote: 'A single careless spark — or traitor — could burn us all alive.' },
    ],
    choices: [
      { label: 'Seal the wildfire in guarded vaults for naval defense', effects: { military: 16, stability: -6, publicApproval: -4 } },
      { label: 'Dismantle the unstable caches and pay the pyromancers off', effects: { stability: 14, publicApproval: 8, treasury: -10 } },
      { label: 'Place the Alchemists under direct Crown supervision', effects: { military: 8, loyalty: 6, treasury: -6 } },
    ],
  },
  {
    title: 'White Ravens From the Citadel',
    advisors: [
      { role: 'GRAND MAESTER', quote: 'Autumn has ended. Winter is coming, and the Night’s Watch begs for men and steel.' },
      { role: 'MASTER OF COIN', quote: 'The Wall is a thousand leagues away; southern lords resent sending coin north.' },
      { role: 'MASTER OF LAWS', quote: 'Empty the dungeons to reinforce Castle Black and send dragonglass shipments.' },
    ],
    choices: [
      { label: 'Send grain, forged steel, and dungeon recruits to the Wall', effects: { loyalty: 12, publicApproval: 10, treasury: -10 } },
      { label: 'Send only prisoners and keep gold for the capital', effects: { treasury: 8, loyalty: -8, stability: 2 } },
      { label: 'Call a Great Council of Lords to share the northern burden', effects: { stability: 12, loyalty: 10, military: 6 } },
    ],
  },
]

const KINGDOM_EVENTS = [
  {
    event: 'Winter has begun. Food production has dropped sharply across the Riverlands.',
    options: [
      { label: 'Import grain from Essos (-18 Gold, +20 Food)', mod: { gold: -18, food: 20, loyalty: 6 } },
      { label: 'Ration castle feasts strictly (+10 Food, -6 Loyalty)', mod: { food: 10, loyalty: -6 } },
    ],
  },
  {
    event: 'A minor lord in the Stormlands has rebelled and seized a trade road.',
    options: [
      { label: 'Deploy Crown cavalry (-10 Army, +12 Relations, +8 Gold)', mod: { army: -10, relations: 12, gold: 8 } },
      { label: 'Grant tax amnesty for swift peace (-12 Gold, +8 Loyalty)', mod: { gold: -12, loyalty: 8, relations: 6 } },
    ],
  },
  {
    event: 'A shadow dragon has been spotted over Dragonstone, panicking coastal ports.',
    options: [
      { label: 'Fortify naval watchtowers (-12 Gold, +14 Navy, +6 Loyalty)', mod: { gold: -12, navy: 14, loyalty: 6 } },
      { label: 'Send Maesters and envoys to parley (+10 Relations, -6 Army)', mod: { relations: 10, army: -6 } },
    ],
  },
  {
    event: 'The Iron Bank of Braavos demands immediate repayment of crown debts.',
    options: [
      { label: 'Pay in full (-24 Gold, +16 Relations)', mod: { gold: -24, relations: 16 } },
      { label: 'Levy emergency noble tithes (+16 Gold, -14 Relations, -8 Loyalty)', mod: { gold: 16, relations: -14, loyalty: -8 } },
    ],
  },
  {
    event: 'Abundant harvest arrives from Highgarden along the Roseroad.',
    options: [
      { label: 'Stockpile royal granaries (+22 Food, +6 Loyalty)', mod: { food: 22, loyalty: 6 } },
      { label: 'Sell surplus grain to the Free Cities (+24 Gold, +6 Navy)', mod: { gold: 24, navy: 6 } },
    ],
  },
]

export default function KingsLanding() {
  const [activeTab, setActiveTab] = useState('city') // city | council | kingdom
  const [selectedDistrict, setSelectedDistrict] = useState(CITY_DISTRICTS[0])
  const { unlockAchievement, recordGameResult, navigateRealm } = useRealm()

  // Small Council State
  const [councilTurn, setCouncilTurn] = useState(0)
  const [councilStats, setCouncilStats] = useState({ treasury: 55, military: 55, publicApproval: 55, loyalty: 55, stability: 55 })
  const [councilDone, setCouncilDone] = useState(false)

  // Kingdom Management State
  const [season, setSeason] = useState(1)
  const [kingdom, setKingdom] = useState({ gold: 65, food: 65, army: 65, navy: 60, loyalty: 65, relations: 60 })
  const [kingdomLog, setKingdomLog] = useState(['You have assumed stewardship of the Seven Kingdoms.'])
  const [kingdomOver, setKingdomOver] = useState(false)

  const clamp = (n) => Math.max(0, Math.min(100, n))

  const pickCouncilChoice = (effects) => {
    soundEngine.playClick()
    const next = {
      treasury: clamp(councilStats.treasury + (effects.treasury || 0)),
      military: clamp(councilStats.military + (effects.military || 0)),
      publicApproval: clamp(councilStats.publicApproval + (effects.publicApproval || 0)),
      loyalty: clamp(councilStats.loyalty + (effects.loyalty || 0)),
      stability: clamp(councilStats.stability + (effects.stability || 0)),
    }
    setCouncilStats(next)
    if (councilTurn + 1 >= COUNCIL_DILEMMAS.length) {
      setCouncilDone(true)
      const avg = Math.round((next.treasury + next.military + next.publicApproval + next.loyalty + next.stability) / 5)
      const won = avg >= 52 && Object.values(next).every((v) => v > 15)
      recordGameResult('smallCouncilWins', won ? 1 : 0, won, won ? 120 : 50)
      if (won) unlockAchievement('hand-of-the-king')
    } else {
      setCouncilTurn((t) => t + 1)
    }
  }

  const resetCouncil = () => {
    setCouncilTurn(0)
    setCouncilStats({ treasury: 55, military: 55, publicApproval: 55, loyalty: 55, stability: 55 })
    setCouncilDone(false)
  }

  const handleKingdomDecision = (opt) => {
    soundEngine.playClick()
    const next = {
      gold: clamp(kingdom.gold + (opt.mod.gold || 0)),
      food: clamp(kingdom.food + (opt.mod.food || 0) - 4),
      army: clamp(kingdom.army + (opt.mod.army || 0)),
      navy: clamp(kingdom.navy + (opt.mod.navy || 0)),
      loyalty: clamp(kingdom.loyalty + (opt.mod.loyalty || 0)),
      relations: clamp(kingdom.relations + (opt.mod.relations || 0)),
    }
    setKingdom(next)
    const collapsed = Object.values(next).some((v) => v <= 0)
    setKingdomLog((l) => [`Season ${season}: ${opt.label}`, ...l.slice(0, 5)])

    if (collapsed) {
      setKingdomOver(true)
      recordGameResult('kingdomTurnsBest', season, false, 45)
    } else {
      const nextSeason = season + 1
      setSeason(nextSeason)
      if (nextSeason === 6) {
        unlockAchievement('realm-steward')
        recordGameResult('kingdomTurnsBest', 5, true, 120)
      }
    }
  }

  const resetKingdom = () => {
    setSeason(1)
    setKingdom({ gold: 65, food: 65, army: 65, navy: 60, loyalty: 65, relations: 60 })
    setKingdomLog(['A new season of governance begins across the Seven Kingdoms.'])
    setKingdomOver(false)
  }

  const currentDilemma = COUNCIL_DILEMMAS[councilTurn]
  const currentKingdomEvent = KINGDOM_EVENTS[(season - 1) % KINGDOM_EVENTS.length]

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">CAPITAL OF THE SEVEN KINGDOMS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            King&apos;s <em>Landing</em>
          </h1>
          <p className="chronicle-subtitle">
            Walk the Red Keep and Flea Bottom, chair the Small Council as Hand of the King, or govern the Seven Kingdoms through winter and debt.
          </p>
        </header>

        {/* Mode Switcher */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 36 }}>
          <button type="button" className={activeTab === 'city' ? 'btn-forged' : 'btn-oath'} onClick={() => setActiveTab('city')}>
            <Castle size={15} /> Explore City Districts
          </button>
          <button type="button" className={activeTab === 'council' ? 'btn-forged' : 'btn-oath'} onClick={() => setActiveTab('council')}>
            <Scale size={15} /> Small Council Simulator
          </button>
          <button type="button" className={activeTab === 'kingdom' ? 'btn-forged' : 'btn-oath'} onClick={() => setActiveTab('kingdom')}>
            <Coins size={15} /> Kingdom Management
          </button>
        </div>

        {/* 1. CITY EXPLORER */}
        {activeTab === 'city' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 24 }}>
            <div className="grid-2" style={{ gap: 14 }}>
              {CITY_DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick()
                    setSelectedDistrict(d)
                  }}
                  className="manuscript-panel interactive"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: selectedDistrict.id === d.id ? 'var(--gold)' : undefined,
                  }}
                >
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>
                    {d.subtitle.toUpperCase()}
                  </p>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--parchment-light)', marginTop: 4 }}>
                    {d.name}
                  </h3>
                </button>
              ))}
            </div>

            <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.45)' }}>
              <span className="canon-badge">{selectedDistrict.subtitle}</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--parchment-light)', margin: '12px 0' }}>
                {selectedDistrict.name}
              </h2>
              <p style={{ fontSize: 16.5, color: 'var(--parchment)', marginBottom: 16 }}>{selectedDistrict.desc}</p>
              <p style={{ fontSize: 14, color: 'var(--gold-bright)', marginBottom: 24 }}>
                <strong>Notable Landmarks:</strong> {selectedDistrict.notable}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn-forged" onClick={() => setActiveTab('council')}>
                  Convene Small Council
                </button>
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/iron-throne')}>
                  <Crown size={14} /> Approach Iron Throne
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. SMALL COUNCIL SIMULATOR */}
        {activeTab === 'council' && (
          <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div>
                <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
                  HAND OF THE KING · SESSION {Math.min(councilTurn + 1, COUNCIL_DILEMMAS.length)} OF {COUNCIL_DILEMMAS.length}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)' }}>
                  Small Council Simulator
                </h2>
              </div>
              <button type="button" className="btn-oath" onClick={resetCouncil}>
                Restart Council
              </button>
            </div>

            {/* 5 Council Meters */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 28 }}>
              {[
                ['Treasury', councilStats.treasury],
                ['Military', councilStats.military],
                ['Public Approval', councilStats.publicApproval],
                ['Loyalty', councilStats.loyalty],
                ['Stability', councilStats.stability],
              ].map(([label, val]) => (
                <div key={label} style={{ padding: 12, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.18)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-heading)', marginBottom: 6 }}>
                    <span style={{ color: 'var(--ash)' }}>{label}</span>
                    <span style={{ color: val < 30 ? '#e05252' : 'var(--gold-bright)' }}>{val}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div className="stat-bar-fill" style={{ width: `${val}%`, background: val < 30 ? '#a51d1d' : undefined }} />
                  </div>
                </div>
              ))}
            </div>

            {!councilDone ? (
              <>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--gold-bright)', marginBottom: 16 }}>
                  Matter Before the Council: {currentDilemma.title}
                </h3>

                <div className="grid-3" style={{ marginBottom: 24 }}>
                  {currentDilemma.advisors.map((a) => (
                    <div key={a.role} style={{ padding: 16, background: 'rgba(15,13,10,0.9)', borderLeft: '2px solid var(--gold)' }}>
                      <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                        {a.role}
                      </p>
                      <p style={{ fontStyle: 'italic', color: 'var(--parchment)', fontSize: 15 }}>&ldquo;{a.quote}&rdquo;</p>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {currentDilemma.choices.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      className="btn-oath"
                      style={{ justifyContent: 'flex-start', textTransform: 'none', letterSpacing: '0.06em', fontSize: 15, fontFamily: 'var(--font-body)' }}
                      onClick={() => pickCouncilChoice(c.effects)}
                    >
                      ⚔ {c.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: 28, background: 'rgba(10,9,7,0.85)', border: '1px solid var(--gold)' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'var(--parchment-light)', marginBottom: 8 }}>
                  {Math.round(Object.values(councilStats).reduce((a, b) => a + b, 0) / 5) >= 52
                    ? 'The Realm Stands Secure, My Lord Hand'
                    : 'The Council Fractures Under Crisis'}
                </h3>
                <p style={{ color: 'var(--ash)', marginBottom: 20 }}>
                  Final Governance Index: <strong style={{ color: 'var(--gold-bright)' }}>{Math.round(Object.values(councilStats).reduce((a, b) => a + b, 0) / 5)} / 100</strong>
                </p>
                <button type="button" className="btn-forged" onClick={resetCouncil}>
                  Convene a New Council
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. KINGDOM MANAGEMENT */}
        {activeTab === 'kingdom' && (
          <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div>
                <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
                  STEWARDSHIP OF THE SEVEN KINGDOMS · SEASON {season}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)' }}>
                  Kingdom Management
                </h2>
              </div>
              <button type="button" className="btn-oath" onClick={resetKingdom}>
                New Reign
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
              {Object.entries(kingdom).map(([k, v]) => (
                <div key={k} style={{ padding: 12, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.18)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, textTransform: 'uppercase', marginBottom: 6 }}>
                    <span style={{ color: 'var(--ash)' }}>{k}</span>
                    <span style={{ color: v < 25 ? '#e05252' : 'var(--gold-bright)' }}>{v}</span>
                  </div>
                  <div className="stat-bar-track">
                    <div className="stat-bar-fill" style={{ width: `${v}%`, background: v < 25 ? '#a51d1d' : undefined }} />
                  </div>
                </div>
              ))}
            </div>

            {!kingdomOver ? (
              <div style={{ padding: 22, background: 'rgba(14,12,10,0.9)', border: '1px solid rgba(201,168,76,0.28)', marginBottom: 20 }}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.26em', color: 'var(--gold)', marginBottom: 8 }}>
                  SEASONAL DISPATCH
                </p>
                <h3 style={{ fontFamily: 'var(--font-body)', fontSize: 22, fontStyle: 'italic', color: 'var(--parchment-light)', marginBottom: 18 }}>
                  {currentKingdomEvent.event}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {currentKingdomEvent.options.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      className="btn-oath"
                      style={{ justifyContent: 'flex-start', textTransform: 'none', letterSpacing: '0.05em', fontSize: 15, fontFamily: 'var(--font-body)' }}
                      onClick={() => handleKingdomDecision(opt)}
                    >
                      ✦ {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 28, border: '1px solid var(--blood-bright)', marginBottom: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#f08a8a', marginBottom: 8 }}>
                  Your Reign Collapsed in Season {season}
                </h3>
                <p style={{ color: 'var(--ash)', marginBottom: 16 }}>
                  One of the pillars of the Seven Kingdoms fell to zero.
                </p>
                <button type="button" className="btn-forged" onClick={resetKingdom}>
                  Reclaim Stewardship
                </button>
              </div>
            )}

            <div>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold-dim)', marginBottom: 8 }}>
                CHRONICLE LEDGER
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13.5, color: 'var(--ash)' }}>
                {kingdomLog.map((entry, idx) => (
                  <li key={idx}>• {entry}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
