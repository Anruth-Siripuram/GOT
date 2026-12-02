import { useState } from 'react'
import { Swords, Crown, Shield, Coins, Flame, RotateCcw, ArrowRight } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'

const FIVE_KINGS_FACTIONS = [
  {
    id: 'stark',
    king: 'Robb Stark',
    title: 'King in the North & of the Trident',
    houseId: 'stark',
    color: '#8fafc4',
    troops: '20,000 Northern & Riverland Swords',
    casualties: 'High (The Twins & Whispering Wood)',
    territories: ['The North', 'The Riverlands', 'Riverrun', 'Moat Cailin'],
    battles: ['Battle of the Whispering Wood (Victory)', 'Battle of the Camps (Victory)', 'Battle of Oxcross (Victory)', 'The Red Wedding (Betrayal)'],
    origin: { x: 250, y: 120 },
    target: { x: 245, y: 270 },
    status: 'Undefeated in open battle; broken by Frey-Bolton treachery.',
  },
  {
    id: 'lannister',
    king: 'Joffrey I Baratheon / Tywin Lannister',
    title: 'Claimant on the Iron Throne',
    houseId: 'lannister',
    color: '#d4a84b',
    troops: '50,000 Westermen + Crownlands + Later Tyrell Alliance',
    casualties: 'Heavy at Whispering Wood, Oxcross & Green Fork',
    territories: ['The Westerlands', 'The Crownlands', "King's Landing", 'Harrenhal'],
    battles: ['Battle of the Green Fork (Victory)', 'Battle of the Blackwater (Decisive Victory)', 'Sack of the Riverlands'],
    origin: { x: 145, y: 315 },
    target: { x: 325, y: 345 },
    status: 'Held King’s Landing through wildfire, gold, and the Tyrell alliance.',
  },
  {
    id: 'stannis',
    king: 'Stannis Baratheon',
    title: 'The True Heir of Dragonstone',
    houseId: 'baratheon',
    color: '#e07a32',
    troops: '21,000 Stormlords & Narrow Sea Fleet (later 4,000 at The Wall)',
    casualties: 'Devastating fleet losses on the Blackwater',
    territories: ['Dragonstone', "Storm's End (briefly)", 'Castle Black (Campaign)'],
    battles: ['Siege of Storm’s End', 'Battle of the Blackwater (Defeat)', 'Battle Beneath the Wall (Victory)'],
    origin: { x: 395, y: 325 },
    target: { x: 332, y: 346 },
    status: 'The sole southern king who marched north to save the Night’s Watch.',
  },
  {
    id: 'renly',
    king: 'Renly Baratheon',
    title: 'King of Highgarden & the Stormlands',
    houseId: 'tyrell',
    color: '#5e9b52',
    troops: '80,000 – 100,000 Reach & Stormlands Chivalry',
    casualties: 'Minimal before assassination at Storm’s End',
    territories: ['The Reach', 'The Stormlands', 'Highgarden', 'Bitterbridge'],
    battles: ['March along the Roseroad', 'Parley at Storm’s End (Assassinated by shadow magic)'],
    origin: { x: 190, y: 425 },
    target: { x: 345, y: 410 },
    status: 'Commanded the largest host in Westeros; upon his death the Tyrells pivoted to the Lannisters.',
  },
  {
    id: 'greyjoy',
    king: 'Balon Greyjoy',
    title: 'King of the Isles and the North',
    houseId: 'greyjoy',
    color: '#89929a',
    troops: '20,000 Ironborn Reavers & Longships',
    casualties: 'Moderate during Northern occupation',
    territories: ['The Iron Islands', 'Moat Cailin', 'Deepwood Motte', 'Torrhen’s Square'],
    battles: ['Taking of Moat Cailin', 'Capture of Winterfell (Theon)', 'Raids along the Stony Shore'],
    origin: { x: 120, y: 255 },
    target: { x: 220, y: 170 },
    status: 'Struck an undefended North rather than allying with Robb Stark against Casterly Rock.',
  },
]

const INITIAL_COUNCIL = [
  { id: 'stark', name: 'House Stark', power: 76, wealth: 54, military: 78, loyalty: 88, influence: 72 },
  { id: 'lannister', name: 'House Lannister', power: 92, wealth: 96, military: 85, loyalty: 48, influence: 90 },
  { id: 'targaryen', name: 'House Targaryen', power: 84, wealth: 62, military: 74, loyalty: 40, influence: 82 },
  { id: 'baratheon', name: 'House Baratheon', power: 78, wealth: 60, military: 84, loyalty: 66, influence: 70 },
  { id: 'tyrell', name: 'House Tyrell', power: 86, wealth: 92, military: 90, loyalty: 64, influence: 86 },
  { id: 'martell', name: 'House Martell', power: 70, wealth: 68, military: 72, loyalty: 36, influence: 66 },
  { id: 'greyjoy', name: 'House Greyjoy', power: 64, wealth: 42, military: 76, loyalty: 28, influence: 48 },
  { id: 'arryn', name: 'House Arryn', power: 74, wealth: 72, military: 76, loyalty: 74, influence: 68 },
  { id: 'tully', name: 'House Tully', power: 68, wealth: 60, military: 68, loyalty: 82, influence: 64 },
]

const COUNCIL_DECREES = [
  {
    id: 'grain-tax',
    title: 'Cut Grain Tariffs Along the Roseroad',
    desc: 'Feed King’s Landing through winter by granting House Tyrell royal trade charters.',
    effects: { tyrell: { wealth: +8, loyalty: +10, influence: +6 }, lannister: { influence: -6 }, stark: { loyalty: +4 } },
  },
  {
    id: 'iron-bank',
    title: 'Repay the Iron Bank of Braavos',
    desc: 'Draw from Westerlands vaults to settle Crown debt before Braavos funds a rival claimant.',
    effects: { lannister: { wealth: -10, influence: +8 }, baratheon: { loyalty: +6 }, targaryen: { influence: -6 } },
  },
  {
    id: 'reinforce-wall',
    title: 'Send Men & Dragonglass to The Wall',
    desc: 'Answer the Night’s Watch plea with northern levies and obsidian shipments from Dragonstone.',
    effects: { stark: { loyalty: +12, military: +8 }, arryn: { loyalty: +6 }, tully: { loyalty: +6 }, greyjoy: { power: -4 } },
  },
  {
    id: 'dornish-seat',
    title: 'Grant Dorne a Permanent Small Council Seat',
    desc: 'Honor Princess Meria’s legacy and bind Sunspear to the Crown through diplomacy.',
    effects: { martell: { loyalty: +16, influence: +12 }, lannister: { loyalty: -8 }, tyrell: { loyalty: -6 } },
  },
  {
    id: 'royal-fleet',
    title: 'Commission a New Royal Fleet in Blackwater Bay',
    desc: 'Counter ironborn reaving and secure Narrow Sea commerce against Essosi sellsails.',
    effects: { greyjoy: { power: -10, military: -8 }, baratheon: { military: +10, power: +6 }, targaryen: { military: -5 } },
  },
]

const clamp = (v) => Math.max(10, Math.min(100, v))

export default function WarRoom() {
  const [tab, setTab] = useState('five-kings')
  const [selectedFactionId, setSelectedFactionId] = useState('stark')
  const [council, setCouncil] = useState(INITIAL_COUNCIL)
  const [decreeLog, setDecreeLog] = useState(['The Great Council convenes beneath the Red Keep. Issue a royal decree to test the balance of the realm.'])
  const { addXp, navigateRealm } = useRealm()

  const activeFaction = FIVE_KINGS_FACTIONS.find((f) => f.id === selectedFactionId) || FIVE_KINGS_FACTIONS[0]

  const applyDecree = (decree) => {
    soundEngine.playSword()
    setCouncil((prev) =>
      prev.map((h) => {
        const fx = decree.effects[h.id]
        if (!fx) return h
        return {
          ...h,
          power: clamp(h.power + (fx.power || 0)),
          wealth: clamp(h.wealth + (fx.wealth || 0)),
          military: clamp(h.military + (fx.military || 0)),
          loyalty: clamp(h.loyalty + (fx.loyalty || 0)),
          influence: clamp(h.influence + (fx.influence || 0)),
        }
      })
    )
    setDecreeLog((prev) => [`Decree Enacted: ${decree.title}`, ...prev.slice(0, 4)])
    addXp(20, `Great Council Decree: ${decree.title}`)
  }

  const resetCouncil = () => {
    soundEngine.playClick()
    setCouncil(INITIAL_COUNCIL)
    setDecreeLog(['The Great Council table has been reset to its baseline balance of power.'])
  }

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">STRATEGIC COMMAND &amp; REALM POLITICS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">The Painted Table &amp; War Room</h1>
          <p className="chronicle-subtitle">
            Command the campaigns of the War of the Five Kings or balance all nine Great Houses inside the Great Council Political Simulator.
          </p>
        </header>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
          <button
            type="button"
            className={`filter-pill ${tab === 'five-kings' ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playClick()
              setTab('five-kings')
            }}
          >
            <Swords size={13} style={{ marginRight: 6 }} /> War of the Five Kings
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'great-council' ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playClick()
              setTab('great-council')
            }}
          >
            <Crown size={13} style={{ marginRight: 6 }} /> The Great Council Simulator
          </button>
        </div>

        {tab === 'five-kings' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 22 }}>
            {/* Interactive Tactical SVG War Map */}
            <div className="parchment-panel" style={{ padding: 18 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.26em', color: 'var(--gold)', marginBottom: 10 }}>
                CAMPAIGN THEATRE (298 AC – 300 AC) · CLICK ANY ARMY
              </div>
              <svg viewBox="0 0 500 540" style={{ width: '100%', height: 'auto', background: 'radial-gradient(circle at 50% 45%, #191510 0%, #090806 85%)', border: '1px solid rgba(201,168,76,0.28)' }}>
                {/* Stylized Westeros Continent Silhouette */}
                <path
                  d="M210,35 L310,40 L330,105 L310,185 L285,220 L315,270 L365,305 L350,355 L370,415 L345,485 L195,500 L150,450 L130,360 L125,295 L165,245 L160,170 L185,95 Z"
                  fill="rgba(34, 28, 20, 0.9)"
                  stroke="rgba(201, 168, 76, 0.35)"
                  strokeWidth="1.5"
                />
                {/* The Wall */}
                <line x1="205" y1="68" x2="318" y2="68" stroke="#9fd8ff" strokeWidth="2.5" strokeDasharray="5 3" />
                <text x="262" y="60" fill="#9fd8ff" fontSize="9" textAnchor="middle" fontFamily="Cinzel, serif" letterSpacing="2">THE WALL</text>

                {/* Animated Campaign Arcs */}
                {FIVE_KINGS_FACTIONS.map((f) => {
                  const active = f.id === activeFaction.id
                  const midX = (f.origin.x + f.target.x) / 2 + (f.id === 'stannis' ? 22 : -18)
                  const midY = (f.origin.y + f.target.y) / 2 - 14
                  return (
                    <g key={f.id} style={{ cursor: 'pointer' }} onClick={() => { soundEngine.playClick(); setSelectedFactionId(f.id) }}>
                      <path
                        d={`M ${f.origin.x} ${f.origin.y} Q ${midX} ${midY} ${f.target.x} ${f.target.y}`}
                        fill="none"
                        stroke={f.color}
                        strokeWidth={active ? 3.2 : 1.6}
                        strokeDasharray="6 4"
                        opacity={active ? 1 : 0.48}
                      />
                      <circle cx={f.origin.x} cy={f.origin.y} r={active ? 10 : 7} fill={f.color} stroke="#0a0806" strokeWidth="2" />
                      <circle cx={f.target.x} cy={f.target.y} r={active ? 6 : 4} fill="none" stroke={f.color} strokeWidth="2" />
                      <text
                        x={f.origin.x}
                        y={f.origin.y - 14}
                        fill={active ? '#f5e6c8' : '#b6a482'}
                        fontSize={active ? '11' : '9.5'}
                        fontWeight={active ? 'bold' : 'normal'}
                        textAnchor="middle"
                        fontFamily="Cinzel, serif"
                      >
                        {f.king.split(' ')[0].toUpperCase()}
                      </text>
                    </g>
                  )
                })}
              </svg>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                {FIVE_KINGS_FACTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-pill ${f.id === activeFaction.id ? 'active' : ''}`}
                    onClick={() => {
                      soundEngine.playClick()
                      setSelectedFactionId(f.id)
                    }}
                  >
                    {f.king.split(' / ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Claimant Campaign Intelligence */}
            <div className="parchment-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
                <Sigil type={activeFaction.houseId} size={62} color={activeFaction.color} />
                <div>
                  <span className="realm-badge" style={{ marginBottom: 4 }}>CLAIMANT DOSSIER</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', margin: 0 }}>
                    {activeFaction.king}
                  </h2>
                  <p style={{ fontStyle: 'italic', color: activeFaction.color, margin: '2px 0 0' }}>{activeFaction.title}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 12, marginBottom: 18 }}>
                <div style={{ padding: 12, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>FIELD STRENGTH</div>
                  <div style={{ color: 'var(--parchment-light)', marginTop: 4 }}>{activeFaction.troops}</div>
                </div>
                <div style={{ padding: 12, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>HELD TERRITORIES</div>
                  <div style={{ color: 'var(--parchment)', marginTop: 4 }}>{activeFaction.territories.join(' · ')}</div>
                </div>
                <div style={{ padding: 12, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>CAMPAIGN CASUALTIES</div>
                  <div style={{ color: '#e69999', marginTop: 4 }}>{activeFaction.casualties}</div>
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.22em', color: 'var(--gold)', marginBottom: 8 }}>
                  KEY ENGAGEMENTS
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--parchment)', lineHeight: 1.7 }}>
                  {activeFaction.battles.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>

              <p style={{ fontStyle: 'italic', color: 'var(--ash)', borderLeft: `2px solid ${activeFaction.color}`, paddingLeft: 12, marginBottom: 20 }}>
                {activeFaction.status}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn-forged" onClick={() => navigateRealm('/battles')}>
                  Full Battle Chronicles <ArrowRight size={14} />
                </button>
                <button type="button" className="btn-blood" onClick={() => navigateRealm('/games?game=battle')}>
                  Command in Battle Simulator
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* THE GREAT COUNCIL POLITICAL SIMULATOR */
          <div>
            <div className="parchment-panel" style={{ marginBottom: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.26em', color: 'var(--gold)' }}>
                    ROYAL DECREES · SHAPE THE BALANCE OF THE NINE GREAT HOUSES
                  </span>
                </div>
                <button type="button" className="btn-oath" onClick={resetCouncil} style={{ padding: '7px 14px' }}>
                  <RotateCcw size={13} /> Reset Council
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: 10, marginBottom: 16 }}>
                {COUNCIL_DECREES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => applyDecree(d)}
                    style={{
                      padding: 14,
                      textAlign: 'left',
                      background: 'rgba(18, 15, 11, 0.85)',
                      border: '1px solid rgba(201,168,76,0.28)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.14em', color: 'var(--gold-bright)', marginBottom: 6 }}>
                      {d.title}
                    </div>
                    <div style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ash)' }}>{d.desc}</div>
                  </button>
                ))}
              </div>

              <div style={{ padding: '10px 14px', background: 'rgba(8,7,5,0.75)', border: '1px solid rgba(201,168,76,0.16)', fontSize: 13, color: 'var(--parchment)' }}>
                <strong>Council Ledger:</strong> {decreeLog[0]}
              </div>
            </div>

            <div className="realm-grid-3">
              {council.map((h) => (
                <div key={h.id} className="parchment-panel" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                    <Sigil type={h.id} size={42} color="var(--gold)" />
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 13, letterSpacing: '0.16em', color: 'var(--parchment-light)', margin: 0 }}>
                      {h.name}
                    </h3>
                  </div>
                  {[
                    { label: 'Power', val: h.power, icon: Flame, col: '#d95b26' },
                    { label: 'Wealth', val: h.wealth, icon: Coins, col: '#e8c97a' },
                    { label: 'Military', val: h.military, icon: Swords, col: '#b8292f' },
                    { label: 'Loyalty', val: h.loyalty, icon: Shield, col: '#69a86b' },
                    { label: 'Influence', val: h.influence, icon: Crown, col: '#8fafc4' },
                  ].map((m) => (
                    <div key={m.label} style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ash)', marginBottom: 3 }}>
                        <span>{m.label}</span>
                        <span style={{ color: 'var(--parchment-light)' }}>{m.val}</span>
                      </div>
                      <div style={{ height: 6, background: 'rgba(255,255,255,0.08)' }}>
                        <div style={{ width: `${m.val}%`, height: '100%', background: m.col, transition: 'width 0.35s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
