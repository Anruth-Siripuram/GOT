import { useState } from 'react'
import { Crown, RotateCw, Swords, AlertTriangle } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'

const THRONE_BLADES = [
  { id: 1, x: 160, y: 120, angle: -24, house: 'House Gardener', lore: 'Gilded longsword surrendered after the Field of Fire (1 AC).' },
  { id: 2, x: 200, y: 80, angle: -10, house: 'House Stark', lore: 'Northern broadsword laid at Aegon’s feet by Torrhen, the King Who Knelt.' },
  { id: 3, x: 250, y: 65, angle: 0, house: 'House Hoare', lore: 'Blackened ironborn greatsword pulled from the melted ashes of Harrenhal.' },
  { id: 4, x: 300, y: 82, angle: 11, house: 'House Durrandon', lore: 'Stormland steel forged before Orys Baratheon claimed Storm’s End.' },
  { id: 5, x: 342, y: 124, angle: 25, house: 'House Lannister', lore: 'Crimson-hilted blade yielded by King Loren I Lannister after the Field of Fire.' },
  { id: 6, x: 184, y: 215, angle: -32, house: 'House Arryn', lore: 'Falcon-pommel steel surrendered when Visenya landed Vhagar at the Eyrie.' },
  { id: 7, x: 318, y: 215, angle: 32, house: 'House Tully', lore: 'Silver-chased riverlord blade forged into the armrests of the throne.' },
]

const POLITICAL_OUTCOMES = [
  {
    type: 'REBELLION',
    title: 'Banners Raised in the North',
    detail: 'Three Great Houses refuse to bend the knee, citing broken oaths and heavy taxes. Ravens fly across the Neck.',
    reignLength: '14 Moons',
    accent: '#d95b26',
  },
  {
    type: 'ALLIANCE',
    title: 'A Grand Royal Betrothal',
    detail: 'Highgarden and Casterly Rock pledge grain and gold to stabilize your reign — at the steep price of seats on the Small Council.',
    reignLength: '9 Years',
    accent: '#5e9b52',
  },
  {
    type: 'ASSASSINATION ATTEMPT',
    title: 'Tears of Lys in the Chalice',
    detail: 'Your Kingsguard intercepts a poisoned cup before the feast. Shadows stir within your own Red Keep.',
    reignLength: '3 Years',
    accent: '#c0392b',
  },
  {
    type: 'DRAGON ATTACK',
    title: 'Wings Over Blackwater Bay',
    detail: 'An ancient shadow blots out the sun above the Red Keep. The Iron Throne trembles before fire and blood.',
    reignLength: '7 Moons',
    accent: '#e86b2a',
  },
  {
    type: 'SUCCESSION CRISIS',
    title: 'Two Claimants, One Crown',
    detail: 'Rival factions within the court proclaim a competing heir. The Small Council fractures overnight.',
    reignLength: '2 Years',
    accent: '#b8a040',
  },
  {
    type: 'GOLDEN PEACE',
    title: 'The Conciliator’s Reign',
    detail: 'Through shrewd counsel and mercy tempered with iron, the Seven Kingdoms prosper through a rare long summer.',
    reignLength: '24 Years',
    accent: '#e8c97a',
  },
  {
    type: 'CIVIL WAR',
    title: 'War of the Usurpers',
    detail: 'Five banners march on the Trident simultaneously. Every river runs red before winter arrives.',
    reignLength: '19 Moons',
    accent: '#a51d1d',
  },
]

export default function IronThrone() {
  const [rotation, setRotation] = useState(0)
  const [selectedBlade, setSelectedBlade] = useState(THRONE_BLADES[2])
  const [inspectCount, setInspectCount] = useState(0)
  const [claimed, setClaimed] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const { chronicle, unlockAchievement, recordSecret, recordThroneClaim, pushToast, navigateRealm } = useRealm()

  const handleThroneClick = (blade = null) => {
    soundEngine.playSword()
    if (blade) setSelectedBlade(blade)
    const next = inspectCount + 1
    setInspectCount(next)

    if (next === 7) {
      recordSecret('seventh-kingdom')
      unlockAchievement('seventh-kingdom')
      pushToast({
        kind: 'achievement',
        title: 'THE SEVENTH KINGDOM UNLOCKED',
        body: 'Seven strikes upon Aegon’s blades reveal the hidden legend: Dorne’s spear never bent into this chair.',
        duration: 5500,
      })
    }
  }

  const claimThrone = () => {
    soundEngine.playBell()
    setClaimed(true)
    const idx = (chronicle.xp + inspectCount + Math.floor(Math.random() * POLITICAL_OUTCOMES.length)) % POLITICAL_OUTCOMES.length
    const res = POLITICAL_OUTCOMES[idx]
    setOutcome(res)
    recordThroneClaim({
      ruler: chronicle.ephemeralTitle,
      house: chronicle.house,
      outcome: res.type,
      reignLength: res.reignLength,
    })
  }

  return (
    <div
      className="realm-page"
      style={{
        background:
          'radial-gradient(ellipse 70% 45% at 50% 10%, rgba(184, 41, 47, 0.16), transparent 65%), linear-gradient(180deg, #060504 0%, #0a0806 100%)',
      }}
    >
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">THE GREAT HALL OF THE RED KEEP</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            The Iron <em>Throne</em>
          </h1>
          <p className="chronicle-subtitle">
            &ldquo;A king should never sit easy.&rdquo; — Aegon I Targaryen. Rotate the throne, inspect individual conquered blades, or dare to claim the crown.
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 28, alignItems: 'center' }}>
          {/* Interactive Rotatable Iron Throne Centerpiece */}
          <div
            className="manuscript-panel"
            style={{
              textAlign: 'center',
              padding: '32px 20px',
              borderColor: 'rgba(201,168,76,0.38)',
              perspective: 900,
            }}
          >
            <div
              style={{
                transform: `rotateY(${rotation}deg)`,
                transition: 'transform 0.55s cubic-bezier(0.22,1,0.36,1)',
                transformStyle: 'preserve-3d',
              }}
            >
              <svg
                viewBox="0 0 500 440"
                style={{ width: '100%', maxWidth: 420, height: 'auto', cursor: 'pointer' }}
                onClick={() => handleThroneClick()}
                role="img"
                aria-label="Interactive Iron Throne forged from swords"
              >
                <defs>
                  <radialGradient id="throneGlow" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stopColor="rgba(201,168,76,0.28)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                  </radialGradient>
                  <linearGradient id="steelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9aa4ad" />
                    <stop offset="50%" stopColor="#464b50" />
                    <stop offset="100%" stopColor="#1e2022" />
                  </linearGradient>
                </defs>

                <circle cx="250" cy="210" r="190" fill="url(#throneGlow)" />

                {/* Iron Steps Dais */}
                <polygon points="110,410 390,410 365,375 135,375" fill="#181614" stroke="#5a4c30" strokeWidth="1.5" />
                <polygon points="145,375 355,375 335,342 165,342" fill="#211e1a" stroke="#7a6130" strokeWidth="1.5" />

                {/* Back Fan of Forged Blades */}
                {Array.from({ length: 17 }).map((_, i) => {
                  const deg = -56 + i * 7
                  return (
                    <g key={i} transform={`rotate(${deg} 250 320)`}>
                      <polygon
                        points="246,68 250,36 254,68 256,310 244,310"
                        fill="url(#steelGrad)"
                        stroke="#2b2e33"
                        strokeWidth="1"
                      />
                    </g>
                  )
                })}

                {/* Throne Seat & Armrests */}
                <path
                  d="M175 260 L200 180 L300 180 L325 260 L345 342 L155 342 Z"
                  fill="#232528"
                  stroke="#89929a"
                  strokeWidth="2"
                />
                <rect x="178" y="256" width="144" height="22" fill="#32353a" stroke="#c9a84c" strokeWidth="1.2" />
                <rect x="160" y="218" width="22" height="100" fill="#282b2f" stroke="#7a6130" strokeWidth="1.2" />
                <rect x="318" y="218" width="22" height="100" fill="#282b2f" stroke="#7a6130" strokeWidth="1.2" />

                {/* Clickable Legendary Highlight Blades */}
                {THRONE_BLADES.map((blade) => {
                  const isSel = selectedBlade?.id === blade.id
                  return (
                    <g
                      key={blade.id}
                      transform={`translate(${blade.x}, ${blade.y}) rotate(${blade.angle})`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleThroneClick(blade)
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <polygon
                        points="-5,0 0,-28 5,0 3,66 -3,66"
                        fill={isSel ? '#e8c97a' : '#89929a'}
                        stroke={isSel ? '#fff3d4' : '#181a1c'}
                        strokeWidth="1.4"
                      />
                      <rect x="-12" y="56" width="24" height="5" fill={isSel ? '#c9a84c' : '#555'} />
                      <circle cx="0" cy="-14" r={isSel ? 5 : 3} fill={isSel ? '#ffae42' : '#c9a84c'} />
                    </g>
                  )
                })}
              </svg>
            </div>

            {/* Rotation Controls */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <button type="button" className="filter-pill" onClick={() => setRotation((r) => r - 25)}>
                ↺ Rotate Left
              </button>
              <button type="button" className="filter-pill" onClick={() => setRotation(0)}>
                <RotateCw size={12} style={{ marginRight: 5 }} /> Center
              </button>
              <button type="button" className="filter-pill" onClick={() => setRotation((r) => r + 25)}>
                Rotate Right ↻
              </button>
            </div>
            <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ash-dim)', fontStyle: 'italic' }}>
              Blades inspected: {inspectCount} {inspectCount < 7 ? '(Click the blades to study Aegon’s conquest...)' : '✦ Seventh Kingdom Secret Discovered'}
            </p>
          </div>

          {/* Right Panel: Blade Lore & Claim Interaction */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {selectedBlade && (
              <div className="manuscript-panel">
                <span className="canon-badge" style={{ marginBottom: 10 }}>
                  <Swords size={11} /> BLADE #{selectedBlade.id} OF A THOUSAND
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginTop: 8, marginBottom: 6 }}>
                  Surrendered by {selectedBlade.house}
                </h2>
                <p style={{ color: 'var(--ash)', fontSize: 16, fontStyle: 'italic' }}>{selectedBlade.lore}</p>
              </div>
            )}

            <div className="manuscript-panel" style={{ borderColor: 'rgba(184,41,47,0.48)' }}>
              <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 6 }}>
                THE ULTIMATE PRIZE
              </span>
              {!claimed ? (
                <>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 10 }}>
                    Will You Sit Upon the Iron Throne?
                  </h2>
                  <p style={{ color: 'var(--ash)', marginBottom: 22 }}>
                    A thousand rusted edges cut the careless sovereign. Claiming the throne immediately tests your political fate across the Seven Kingdoms.
                  </p>
                  <button type="button" className="btn-blood" onClick={claimThrone}>
                    <Crown size={16} /> Claim the Iron Throne
                  </button>
                </>
              ) : (
                <div>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.32em', color: 'var(--gold)' }}>
                    YOU HAVE CHOSEN THE THRONE.
                  </p>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'var(--parchment-light)', margin: '8px 0 4px' }}>
                    THE REALM IS YOURS.
                  </h2>
                  <p style={{ fontStyle: 'italic', color: 'var(--ash-dim)', marginBottom: 18 }}>But for how long?</p>

                  {outcome && (
                    <div
                      style={{
                        padding: 18,
                        background: 'rgba(12,10,8,0.9)',
                        borderLeft: `3px solid ${outcome.accent}`,
                        marginBottom: 18,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.26em', color: outcome.accent }}>
                          <AlertTriangle size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                          OUTCOME: {outcome.type}
                        </span>
                        <span className="canon-badge">REIGN: {outcome.reignLength}</span>
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--parchment-light)', marginBottom: 6 }}>
                        {outcome.title}
                      </h3>
                      <p style={{ color: 'var(--ash)', fontSize: 15 }}>{outcome.detail}</p>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button type="button" className="btn-forged" onClick={claimThrone}>
                      Test Another Fate
                    </button>
                    <button type="button" className="btn-oath" onClick={() => navigateRealm('/games?game=claim-throne')}>
                      Play Claim the Throne Strategy Game
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
