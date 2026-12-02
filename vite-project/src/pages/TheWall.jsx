import { useState } from 'react'
import { Snowflake, Shield, Swords } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import Sigil from '../components/Sigil/Sigil'

const ORDERS = [
  { id: 'Ranger', desc: 'Scouts and warriors who ride beyond the Wall into the haunted forest.' },
  { id: 'Builder', desc: 'Masons, engineers, and miners who keep the 700-foot ice wall standing.' },
  { id: 'Steward', desc: 'Quartermasters, cooks, raven-keepers, and aides to the Lord Commander.' },
]

const CASTLES = ['Castle Black', 'Eastwatch-by-the-Sea', 'The Shadow Tower']

const FULL_OATH =
  'Night gathers, and now my watch begins. It shall not end until my death. I shall take no wife, hold no lands, father no children. I shall wear no crowns and win no glory. I shall live and die at my post. I am the sword in the darkness. I am the watcher on the walls. I am the shield that guards the realms of men. I pledge my life and honor to the Night’s Watch, for this night and all the nights to come.'

export default function TheWall() {
  const { chronicle, recordNightWatchOath, navigateRealm, triggerEasterEgg } = useRealm()
  const [chosenOrder, setChosenOrder] = useState('Ranger')
  const [chosenCastle, setChosenCastle] = useState('Castle Black')

  const oath = chronicle.nightWatchOath

  const takeTheBlack = () => {
    recordNightWatchOath({
      watch: chosenCastle,
      role: chosenOrder,
      swornBy: chronicle.ephemeralTitle,
      date: new Date().toLocaleDateString(),
    })
  }

  return (
    <div
      className="realm-page"
      style={{
        background:
          'radial-gradient(ellipse 90% 45% at 50% 0%, rgba(110, 175, 220, 0.22), transparent 62%), linear-gradient(180deg, #040910 0%, #07101b 50%, #03060a 100%)',
      }}
    >
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow" style={{ color: '#9fd8ff' }}>
            SEVEN HUNDRED FEET OF ANCIENT ICE
          </span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" style={{ background: '#9fd8ff' }} />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            The <em>Wall</em>
          </h1>
          <p className="chronicle-subtitle">
            Three hundred miles from the Frostfangs to the Bay of Seals. Here stands the Night’s Watch — the shield that guards the realms of men.
          </p>
        </header>

        {/* Wall Height Visualization */}
        <section className="manuscript-panel" style={{ borderColor: 'rgba(159,216,255,0.34)', marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.3em', color: '#9fd8ff' }}>
                ARCHITECTURAL SCALE OF WESTEROS
              </p>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)' }}>
                Height of the Wall — 700 Feet
              </h2>
            </div>
            <span className="canon-badge canon-badge--book">Built c. 8,000 BC (Legend)</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, alignItems: 'end', paddingTop: 18 }}>
            {[
              { name: 'Winterfell Keep', feet: 100, color: '#6b7a8d' },
              { name: 'Red Keep Towers', feet: 240, color: '#a55b4b' },
              { name: 'Titan of Braavos', feet: 400, color: '#8f9a88' },
              { name: 'The Wall', feet: 700, color: '#9fd8ff' },
              { name: 'The Hightower', feet: 800, color: '#c9a84c' },
            ].map((item) => (
              <div key={item.name} style={{ textAlign: 'center' }}>
                <div style={{ height: 190, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginBottom: 10 }}>
                  <div
                    style={{
                      width: 58,
                      height: `${(item.feet / 800) * 180}px`,
                      background: `linear-gradient(180deg, ${item.color}cc 0%, ${item.color}33 100%)`,
                      border: `1px solid ${item.color}`,
                      boxShadow: item.name === 'The Wall' ? '0 0 26px rgba(159,216,255,0.45)' : 'none',
                    }}
                  />
                </div>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.16em', color: 'var(--parchment-light)' }}>
                  {item.name}
                </p>
                <p style={{ fontSize: 13, color: item.color }}>{item.feet} ft</p>
              </div>
            ))}
          </div>
        </section>

        {/* Take the Black Oath Ritual */}
        <div className="grid-2" style={{ marginBottom: 32 }}>
          <section className="manuscript-panel" style={{ borderColor: 'rgba(159,216,255,0.38)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <Sigil type="nights-watch" size={44} color="#9fd8ff" />
              <div>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.32em', color: '#9fd8ff' }}>
                  THE BLACK BROTHERHOOD
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)' }}>
                  Take the Black
                </h2>
              </div>
            </div>

            <blockquote
              style={{
                fontStyle: 'italic',
                color: '#d8eefc',
                fontSize: 15.5,
                lineHeight: 1.75,
                borderLeft: '2px solid #9fd8ff',
                paddingLeft: 16,
                marginBottom: 22,
              }}
            >
              &ldquo;{FULL_OATH}&rdquo;
            </blockquote>

            {!oath ? (
              <>
                <div style={{ marginBottom: 16 }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: '#9fd8ff', marginBottom: 8 }}>
                    SELECT YOUR GARRISON
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {CASTLES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`filter-pill ${chosenCastle === c ? 'active' : ''}`}
                        onClick={() => setChosenCastle(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: 22 }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: '#9fd8ff', marginBottom: 8 }}>
                    SELECT YOUR ORDER
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {ORDERS.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setChosenOrder(o.id)}
                        style={{
                          textAlign: 'left',
                          padding: 12,
                          background: chosenOrder === o.id ? 'rgba(159,216,255,0.14)' : 'rgba(8,14,22,0.8)',
                          border: `1px solid ${chosenOrder === o.id ? '#9fd8ff' : 'rgba(159,216,255,0.18)'}`,
                          cursor: 'pointer',
                        }}
                      >
                        <strong style={{ color: '#e6f5ff', fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.2em' }}>
                          {o.id.toUpperCase()}
                        </strong>
                        <p style={{ fontSize: 13.5, color: 'var(--ash)', marginTop: 2 }}>{o.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <button type="button" className="btn-forged" onClick={takeTheBlack}>
                  <Shield size={15} /> Swear the Oath of the Night&apos;s Watch
                </button>
              </>
            ) : (
              <div style={{ padding: 20, background: 'rgba(10, 22, 36, 0.88)', border: '1px solid #9fd8ff' }}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.32em', color: '#9fd8ff', marginBottom: 10 }}>
                  YOUR WATCH HAS BEGUN
                </p>
                <p style={{ color: 'var(--parchment-light)', fontSize: 16 }}>
                  <strong>SWORN BROTHER:</strong> {oath.swornBy}
                </p>
                <p style={{ color: 'var(--parchment-light)', fontSize: 16 }}>
                  <strong>YOUR WATCH:</strong> {oath.watch}
                </p>
                <p style={{ color: 'var(--parchment-light)', fontSize: 16, marginBottom: 10 }}>
                  <strong>YOUR ORDER:</strong> {oath.role}
                </p>
                <p style={{ fontSize: 13.5, fontStyle: 'italic', color: '#9fd8ff' }}>
                  &ldquo;I am the watcher on the walls.&rdquo; — Recorded on {oath.date}
                </p>
              </div>
            )}
          </section>

          {/* Night King / White Walker Threat & Hold the Wall Launcher */}
          <section
            className="manuscript-panel"
            style={{
              borderColor: 'rgba(110,185,240,0.45)',
              background: 'radial-gradient(circle at 50% 25%, rgba(44,108,162,0.28), rgba(4,9,16,0.96) 70%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Snowflake size={24} color="#9fd8ff" />
                <span className="canon-badge canon-badge--tv">TV Canon: Night King / Books: The Others</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#e6f5ff', marginBottom: 10 }}>
                Beyond the Wall — The Dead March
              </h2>
              <p style={{ color: '#b7d4e8', fontSize: 15.5, marginBottom: 14 }}>
                Ancient heralds of endless winter with eyes like blue stars and blades of crystal ice that shatter ordinary castle steel. Only obsidian (dragonglass), fire, and Valyrian steel can stop their advance.
              </p>
              <div style={{ padding: 14, background: 'rgba(6,14,24,0.82)', border: '1px solid rgba(159,216,255,0.2)', fontSize: 13.5, color: '#9fc0d6' }}>
                <strong>Continuity Distinction:</strong> In HBO TV Canon, the Night King commands the Army of the Dead and falls at Winterfell. In Book Canon (<em>A Song of Ice and Fire</em>), the Others have no single confirmed leader named "Night King" — that title belongs to the legendary 13th Lord Commander.
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button type="button" className="btn-forged" onClick={() => navigateRealm('/games?game=hold-wall')}>
                <Swords size={15} /> Play Mini-Game: HOLD THE WALL
              </button>
              <button type="button" className="btn-oath" onClick={() => triggerEasterEgg('night king')}>
                <Snowflake size={15} /> Summon White Walker Mode
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
