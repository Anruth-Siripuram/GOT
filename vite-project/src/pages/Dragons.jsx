import { useState } from 'react'
import { Flame, Swords } from 'lucide-react'
import { DRAGONS } from '../data/dragons'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'

const ERAS = ['All', 'Conquest Era', 'Conquest & Dance Era', 'Dance of the Dragons', 'War of the Five Kings']

function deriveDragonStats(d) {
  const size = d.size || 70
  const speed = Math.min(99, Math.max(48, 128 - Math.round(size * 0.55)))
  const firepower = Math.min(100, Math.round(size * 0.88 + 12))
  const aggression = d.id === 'caraxes' || d.id === 'cannibal' || d.id === 'balerion' || d.id === 'drogon' ? 96 : Math.min(95, Math.round(size * 0.72 + 22))
  const experience = d.era?.includes('Conquest') ? 96 : d.era?.includes('Dance') ? 82 : 76
  return { size, speed, firepower, aggression, experience }
}

export default function Dragons() {
  const [era, setEra] = useState('All')
  const [selected, setSelected] = useState(DRAGONS[0])
  const [leftId, setLeftId] = useState(DRAGONS[0].id)
  const [rightId, setRightId] = useState(DRAGONS[1]?.id || DRAGONS[0].id)
  const { navigateRealm } = useRealm()

  const filtered = DRAGONS.filter((d) => era === 'All' || d.era === era)
  const leftDragon = DRAGONS.find((d) => d.id === leftId) || DRAGONS[0]
  const rightDragon = DRAGONS.find((d) => d.id === rightId) || DRAGONS[1]
  const leftStats = deriveDragonStats(leftDragon)
  const rightStats = deriveDragonStats(rightDragon)

  const STAT_ROWS = [
    { key: 'size', label: 'Wingspan & Scale' },
    { key: 'firepower', label: 'Flame Intensity' },
    { key: 'speed', label: 'Flight Agility & Speed' },
    { key: 'aggression', label: 'Combat Ferocity' },
    { key: 'experience', label: 'Battle Experience' },
  ]

  return (
    <div className="realm-page" style={{ background: 'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(184,41,47,0.14), transparent 65%), #060505' }}>
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">ZALDRĪZES · FIRE MADE FLESH</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            The Dragons of <em>Valyria</em>
          </h1>
          <p className="chronicle-subtitle">
            All 18 canonical dragons of House Targaryen — from Balerion the Black Dread to Drogon, complete with a side-by-side Dragon Comparison Arena.
          </p>
        </header>

        {/* DRAGON COMPARISON ARENA */}
        <section className="manuscript-panel" style={{ marginBottom: 34, borderColor: 'rgba(217, 91, 38, 0.45)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Swords size={16} style={{ color: '#f0823a' }} />
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: '#f0823a' }}>
                DRAGON COMPARISON ARENA · SELECT ANY TWO DRAGONS
              </span>
            </div>
            <button type="button" className="btn-blood" onClick={() => navigateRealm('/games?game=dragon-rider')} style={{ padding: '7px 14px' }}>
              <Flame size={13} /> Fly in Dragon Rider
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginBottom: 20 }}>
            <div>
              <label htmlFor="dragon-left" style={{ display: 'block', fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)', marginBottom: 6 }}>
                CHALLENGER I
              </label>
              <select
                id="dragon-left"
                className="realm-input"
                style={{ width: '100%' }}
                value={leftId}
                onChange={(e) => {
                  soundEngine.playClick()
                  setLeftId(e.target.value)
                }}
              >
                {DRAGONS.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.era})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="dragon-right" style={{ display: 'block', fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)', marginBottom: 6 }}>
                CHALLENGER II
              </label>
              <select
                id="dragon-right"
                className="realm-input"
                style={{ width: '100%' }}
                value={rightId}
                onChange={(e) => {
                  soundEngine.playClick()
                  setRightId(e.target.value)
                }}
              >
                {DRAGONS.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.era})</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 16, marginBottom: 18 }}>
            <div style={{ padding: 14, background: 'rgba(12,10,8,0.8)', border: `1px solid ${leftDragon.accent}66` }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)' }}>{leftDragon.name}</div>
              <div style={{ fontStyle: 'italic', color: leftDragon.accent, fontSize: 13 }}>{leftDragon.epithet}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ash)', marginTop: 6 }}><strong>Riders:</strong> {leftDragon.riders.join(' → ')}</div>
            </div>
            <div style={{ padding: 14, background: 'rgba(12,10,8,0.8)', border: `1px solid ${rightDragon.accent}66`, textAlign: 'right' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)' }}>{rightDragon.name}</div>
              <div style={{ fontStyle: 'italic', color: rightDragon.accent, fontSize: 13 }}>{rightDragon.epithet}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ash)', marginTop: 6 }}><strong>Riders:</strong> {rightDragon.riders.join(' → ')}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            {STAT_ROWS.map((row) => {
              const lv = leftStats[row.key]
              const rv = rightStats[row.key]
              return (
                <div key={row.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.18em', color: 'var(--parchment)', marginBottom: 4 }}>
                    <span style={{ color: lv >= rv ? 'var(--gold-bright)' : 'var(--ash)' }}>{leftDragon.name}: {lv}</span>
                    <span style={{ color: 'var(--gold-dim)' }}>{row.label.toUpperCase()}</span>
                    <span style={{ color: rv >= lv ? 'var(--gold-bright)' : 'var(--ash)' }}>{rv} :{rightDragon.name}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'flex-end' }}>
                      <div style={{ width: `${lv}%`, height: '100%', background: leftDragon.accent, transition: 'width 0.4s ease' }} />
                    </div>
                    <div style={{ height: 8, background: 'rgba(255,255,255,0.08)' }}>
                      <div style={{ width: `${rv}%`, height: '100%', background: rightDragon.accent, transition: 'width 0.4s ease' }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Featured Selected Dragon Showcase */}
        {selected && (
          <section
            className="manuscript-panel"
            style={{
              marginBottom: 32,
              borderColor: `${selected.accent}77`,
              boxShadow: `0 18px 54px rgba(0,0,0,0.85), 0 0 42px ${selected.accent}24`,
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 28, alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span className="canon-badge canon-badge--hotd">{selected.era}</span>
                  <span className="canon-badge canon-badge--book">{selected.canon}</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 44px)', color: 'var(--parchment-light)', marginBottom: 4 }}>
                  {selected.name}
                </h2>
                <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 18, color: selected.accent, marginBottom: 14 }}>
                  {selected.epithet}
                </p>
                <p style={{ color: 'var(--parchment)', fontSize: 16, marginBottom: 14 }}>{selected.significance}</p>
                <div style={{ padding: 12, background: 'rgba(184,41,47,0.1)', border: '1px solid rgba(184,41,47,0.3)', fontSize: 13.5, color: 'var(--ash)' }}>
                  <strong style={{ color: '#f08a8a' }}>Continuity Distinction:</strong> {selected.canonNote}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <Sigil type="targaryen" size={54} color={selected.accent} />
                  <div>
                    <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.25em', color: 'var(--gold)' }}>KNOWN RIDERS</p>
                    <p style={{ color: 'var(--parchment-light)', fontSize: 15 }}>{selected.riders.join(' → ')}</p>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-heading)', letterSpacing: '0.2em', color: 'var(--ash)', marginBottom: 6 }}>
                    <span>RELATIVE WINGSPAN / SCALE</span>
                    <span style={{ color: selected.accent }}>{selected.size} / 100</span>
                  </div>
                  <div className="stat-bar-track">
                    <div className="stat-bar-fill" style={{ width: `${selected.size}%`, background: selected.accent }} />
                  </div>
                  <p style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ash-dim)', marginTop: 6 }}>{selected.sizeLabel}</p>
                </div>

                <div style={{ fontSize: 14, color: 'var(--ash)' }}>
                  <strong style={{ color: 'var(--gold)' }}>Coloration:</strong> {selected.color}
                </div>
                <div style={{ fontSize: 14, color: 'var(--ash)' }}>
                  <strong style={{ color: 'var(--gold)' }}>Status / Fate:</strong> {selected.status}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn-blood" onClick={() => navigateRealm('/games?game=dragon-rider')}>
                    <Flame size={15} /> Fly {selected.name}
                  </button>
                  <button type="button" className="btn-oath" onClick={() => navigateRealm('/games?game=dragon-egg')}>
                    Hatch a Dragon Egg
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Era Filters */}
        <div className="filter-bar">
          {ERAS.map((e) => (
            <button key={e} type="button" className={`filter-pill ${era === e ? 'active' : ''}`} onClick={() => setEra(e)}>
              {e}
            </button>
          ))}
        </div>

        {/* All 18 Dragons Grid */}
        <div className="grid-3">
          {filtered.map((d) => {
            const isSel = selected?.id === d.id
            return (
              <article
                key={d.id}
                className="manuscript-panel interactive"
                onClick={() => setSelected(d)}
                style={{
                  cursor: 'pointer',
                  borderColor: isSel ? d.accent : `${d.accent}35`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <Sigil type="targaryen" size={30} color={d.accent} />
                  <span className="canon-badge">{d.era}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 2 }}>
                  {d.name}
                </h3>
                <p style={{ fontSize: 13.5, fontStyle: 'italic', color: d.accent, marginBottom: 10 }}>{d.epithet}</p>
                <p style={{ fontSize: 13.5, color: 'var(--ash)', marginBottom: 12 }}>
                  <strong style={{ color: 'var(--parchment)' }}>Riders:</strong> {d.riders.join(', ')}
                </p>
                <div className="stat-bar-track" style={{ marginBottom: 8 }}>
                  <div className="stat-bar-fill" style={{ width: `${d.size}%`, background: d.accent }} />
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--ash-dim)' }}>{d.status}</p>
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
