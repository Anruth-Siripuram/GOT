import { useState } from 'react'
import { ArrowRight, RefreshCw, Compass, MapPin, Users, Flame, Crown, Swords, BookOpen, Shield, Sparkles } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { DAY_IN_WESTEROS_SCENES } from '../systems/sessionJourney'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'

const REALM_PILLARS = [
  { title: 'Dive Into the Known World', sub: 'Flat 3D Relief Map · Rising Castles & Terrain', route: '/known-world', sigil: 'compass', accent: '#6ca8d9' },
  { title: 'Westeros World Map', sub: '24 Strongholds · Zoom, Pan & War Room', route: '/map', sigil: 'compass', accent: '#c9a84c' },
  { title: 'Who Rules Westeros?', sub: 'Interactive Sovereign Timeline (1 AC – 305 AC)', route: '/rulers', sigil: 'crown', accent: '#e8c97a' },
  { title: 'War of the Five Kings', sub: 'Campaign Map & Great Council Simulator', route: '/war-room', sigil: 'swords', accent: '#b8292f' },
  { title: 'History of Westeros', sub: '10-Era Interactive Scrubbing Timeline', route: '/chronicles', sigil: 'book', accent: '#c9a84c' },
  { title: 'The Great Houses', sub: '18 Book-Accurate Heraldic Medallions', route: '/houses', sigil: 'stark', accent: '#8fafc4' },
  { title: 'Characters of Westeros', sub: '6-Tab Intelligence Dossiers & Web', route: '/characters', sigil: 'lannister', accent: '#d4a84b' },
  { title: 'Dragons of Valyria', sub: 'Fire Made Flesh & Comparison Arena', route: '/dragons', sigil: 'targaryen', accent: '#d95b26' },
  { title: 'The Citadel Library', sub: 'Maester Multi-Entity Research Mode', route: '/citadel', sigil: 'book', accent: '#c9a84c' },
  { title: 'Trials of Westeros', sub: '14 Playable Games (Squire → King Mode)', route: '/games', sigil: 'swords', accent: '#a51d1d' },
  { title: 'The Wall & Watch', sub: "700 Feet of Ice · Swear the Black Oath", route: '/the-wall', sigil: 'nights-watch', accent: '#9fd8ff' },
  { title: 'The Iron Throne', sub: 'Inspect 1,000 Blades · Test Your Claim', route: '/iron-throne', sigil: 'crown', accent: '#b8292f' },
  { title: "King's Landing", sub: 'The Red Keep & Small Council Chamber', route: '/kings-landing', sigil: 'lannister', accent: '#d4a84b' },
  { title: 'The Forbidden Archives', sub: '7 Progressive Secret Tiers & Whispers', route: '/secret', sigil: 'targaryen', accent: '#a51d1d' },
  { title: 'Your Current Journey', sub: 'Stateless Session Chronicle & Discoveries', route: '/journey', sigil: 'shield', accent: '#5e9b52' },
]

function pickNextScene(currentId) {
  const pool = DAY_IN_WESTEROS_SCENES.filter((s) => s.id !== currentId)
  return pool[Math.floor(Math.random() * pool.length)] || DAY_IN_WESTEROS_SCENES[0]
}

export default function RealmHub() {
  const { chronicle, navigateRealm, setWeatherOverride } = useRealm()
  const [scene, setScene] = useState(
    () => DAY_IN_WESTEROS_SCENES.find((s) => s.id === chronicle.daySceneId) || DAY_IN_WESTEROS_SCENES[0]
  )

  const rollAnotherDay = () => {
    soundEngine.playTransition()
    const next = pickNextScene(scene.id)
    setScene(next)
    setWeatherOverride(next.weather)
  }

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">A DIGITAL CHRONICLE OF THE SEVEN KINGDOMS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">The Realm of Westeros</h1>
          <p className="chronicle-subtitle">
            All men must die. But some leave legends behind. Walk the realm freely as{' '}
            <strong style={{ color: 'var(--gold-bright)' }}>{chronicle.ephemeralTitle}</strong> — no account, no walls, only lore, war rooms, dragons, and trials.
          </p>
        </header>

        {/* A DAY IN WESTEROS — Dynamic Session Situation */}
        <section
          className="parchment-panel"
          style={{
            marginBottom: 42,
            borderColor: 'rgba(201, 168, 76, 0.42)',
            background:
              'radial-gradient(ellipse at 18% 0%, rgba(201, 168, 76, 0.14), transparent 55%), linear-gradient(180deg, rgba(24, 19, 13, 0.94) 0%, rgba(10, 9, 7, 0.98) 100%)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Compass size={16} style={{ color: 'var(--gold)' }} />
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: 'var(--gold)' }}>
                A DAY IN WESTEROS · LIVE ATMOSPHERIC SITUATION
              </span>
            </div>
            <button type="button" className="btn-oath" onClick={rollAnotherDay} style={{ padding: '7px 14px' }}>
              <RefreshCw size={13} /> Roll Another Day
            </button>
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 3vw, 32px)', color: 'var(--parchment-light)', marginBottom: 14 }}>
            {scene.headline}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 18 }}>
            <div style={{ padding: '12px 14px', background: 'rgba(8, 7, 5, 0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold-dim)', marginBottom: 4 }}>
                <MapPin size={11} style={{ marginRight: 5 }} /> LOCATION &amp; WEATHER
              </div>
              <div style={{ color: 'var(--parchment-light)', fontSize: 15 }}>
                {scene.location} · <span style={{ textTransform: 'capitalize', color: 'var(--gold-bright)' }}>{scene.weather}</span>
              </div>
            </div>

            <div style={{ padding: '12px 14px', background: 'rgba(8, 7, 5, 0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold-dim)', marginBottom: 4 }}>
                <Crown size={11} style={{ marginRight: 5 }} /> RULING AUTHORITY
              </div>
              <div style={{ color: 'var(--parchment-light)', fontSize: 15 }}>{scene.ruler}</div>
            </div>

            <div style={{ padding: '12px 14px', background: 'rgba(8, 7, 5, 0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold-dim)', marginBottom: 4 }}>
                <Users size={11} style={{ marginRight: 5 }} /> FIGURES NEARBY
              </div>
              <div style={{ color: 'var(--parchment)', fontSize: 14 }}>{scene.nearby.join(' · ')}</div>
            </div>
          </div>

          <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--parchment)', marginBottom: 12 }}>
            <Flame size={14} style={{ color: 'var(--ember)', marginRight: 6, verticalAlign: 'middle' }} />
            <strong>Current Tension:</strong> {scene.conflict}
          </p>

          <blockquote style={{ fontStyle: 'italic', color: 'var(--gold-bright)', borderLeft: '2px solid var(--gold)', paddingLeft: 14, marginBottom: 20 }}>
            &ldquo;{scene.quote}&rdquo;
          </blockquote>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" className="btn-forged" onClick={() => navigateRealm(scene.suggested.route)}>
              {scene.suggested.label} <ArrowRight size={14} />
            </button>
            <button type="button" className="btn-oath" onClick={() => navigateRealm('/map')}>
              Inspect on World Map
            </button>
          </div>
        </section>

        {/* PILLARS OF THE REALM */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <span className="chronicle-eyebrow" style={{ textAlign: 'left' }}>FOURTEEN CHAMBERS OF THE REALM</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)' }}>
                Choose Your Path Across Westeros
              </h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="realm-badge"><BookOpen size={11} /> Continuity: {(chronicle.continuityMode || 'both').toUpperCase()}</span>
              <span className="realm-badge"><Sparkles size={11} /> Press Ctrl+K to Search</span>
            </div>
          </div>

          <div className="realm-grid-3">
            {REALM_PILLARS.map((item) => (
              <button
                key={item.route}
                type="button"
                className="parchment-panel"
                onClick={() => navigateRealm(item.route)}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  borderColor: 'rgba(201, 168, 76, 0.2)',
                  transition: 'transform 0.25s ease, border-color 0.25s ease',
                }}
              >
                <div style={{ flexShrink: 0 }}>
                  <Sigil type={item.sigil} size={46} color={item.accent} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 13, letterSpacing: '0.18em', color: 'var(--parchment-light)', marginBottom: 4 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash-dim)', margin: 0 }}>{item.sub}</p>
                </div>
                <ArrowRight size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </section>

        {/* Bottom quick links */}
        <div style={{ marginTop: 36, textAlign: 'center', display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn-blood" onClick={() => navigateRealm('/war-room')}>
            <Swords size={14} /> Open War of the Five Kings
          </button>
          <button type="button" className="btn-oath" onClick={() => navigateRealm('/citadel')}>
            <Shield size={14} /> Search The Citadel Library
          </button>
        </div>
      </div>
    </div>
  )
}
