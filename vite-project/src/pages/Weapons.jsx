import { useState } from 'react'
import { Swords, RotateCw } from 'lucide-react'
import { WEAPONS } from '../data/weapons'
import { soundEngine } from '../systems/sound'

export default function Weapons() {
  const [selected, setSelected] = useState(WEAPONS[0])
  const [angle, setAngle] = useState(-18)
  const [luster, setLuster] = useState('valyrian')

  const bladeGradient =
    luster === 'forge'
      ? 'linear-gradient(90deg, #4b1510, #d95b26, #f5e6c8, #a51d1d)'
      : luster === 'ice'
      ? 'linear-gradient(90deg, #3c5d75, #b9d7e8, #eef8ff, #5a7d96)'
      : 'linear-gradient(90deg, #35383d, #89929a, #e2e6ea, #4c5157)'

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">FORGED IN VALYRIA &amp; STARFALL</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Legendary <em>Weapons</em>
          </h1>
          <p className="chronicle-subtitle">
            Inspect folded Valyrian steel, starforged Dawn, and castle-forged blades in the interactive forge viewer — with explicit Book vs. TV canon notes.
          </p>
        </header>

        {/* Interactive Blade Forge Inspector */}
        {selected && (
          <section className="manuscript-panel" style={{ marginBottom: 32, borderColor: 'rgba(201,168,76,0.45)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 24, alignItems: 'center' }}>
              <div style={{ padding: '26px 18px', background: 'radial-gradient(circle at 50% 50%, rgba(201,168,76,0.12), rgba(6,5,4,0.95) 75%)', border: '1px solid rgba(201,168,76,0.22)', textAlign: 'center', overflow: 'hidden' }}>
                <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ transform: `rotate(${angle}deg)`, transition: 'transform 0.15s ease', display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: 22, height: 14, borderRadius: '50%', background: '#c9a84c', border: '1px solid #f5e6c8' }} />
                    <div style={{ width: 44, height: 8, background: '#3a2414', border: '1px solid #7a6130' }} />
                    <div style={{ width: 10, height: 42, background: 'linear-gradient(180deg, #e8c97a, #7a6130)', borderRadius: 2 }} />
                    <div
                      style={{
                        width: 190,
                        height: 14,
                        background: bladeGradient,
                        clipPath: 'polygon(0 0, 92% 0, 100% 50%, 92% 100%, 0 100%)',
                        boxShadow: '0 0 18px rgba(232, 201, 122, 0.35)',
                      }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label htmlFor="blade-angle" style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>
                    <RotateCw size={11} style={{ marginRight: 5 }} /> INSPECT BLADE ANGLE ({angle}°)
                  </label>
                  <input
                    id="blade-angle"
                    type="range"
                    min={-180}
                    max={180}
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#c9a84c', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                    {[
                      { id: 'valyrian', label: 'Valyrian Steel' },
                      { id: 'forge', label: 'Forge Fire' },
                      { id: 'ice', label: 'Northern Frost' },
                    ].map((l) => (
                      <button key={l.id} type="button" className={`filter-pill ${luster === l.id ? 'active' : ''}`} onClick={() => setLuster(l.id)}>
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="canon-badge" style={{ marginBottom: 8 }}>
                  <Swords size={11} /> {selected.material} · {selected.type}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'var(--parchment-light)', margin: '6px 0' }}>
                  {selected.name}
                </h2>
                <p style={{ color: 'var(--gold-bright)', fontSize: 14, marginBottom: 10 }}>
                  <strong>House:</strong> {selected.house} · <strong>Wielder:</strong> {selected.wielder}
                </p>
                <p style={{ color: 'var(--parchment)', fontSize: 15.5, lineHeight: 1.75, marginBottom: 10 }}>{selected.history}</p>
                <p style={{ fontSize: 13.5, color: 'var(--ice)' }}><strong>Canon Note:</strong> {selected.continuityDiff}</p>
              </div>
            </div>
          </section>
        )}

        <div className="grid-2">
          {WEAPONS.map((w) => {
            const active = selected?.id === w.id
            return (
              <article
                key={w.id}
                className="manuscript-panel interactive"
                onClick={() => {
                  soundEngine.playSword()
                  setSelected(w)
                }}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor: active ? 'var(--gold)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span className="canon-badge">
                    <Swords size={11} /> {w.material}
                  </span>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold-dim)' }}>
                    {w.type.toUpperCase()}
                  </span>
                </div>

                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)' }}>{w.name}</h2>
                <p style={{ fontSize: 14, color: 'var(--gold-bright)' }}>
                  <strong>House:</strong> {w.house} · <strong>Wielder:</strong> {w.wielder}
                </p>
                <p style={{ fontSize: 15, color: 'var(--ash)' }}>{w.history}</p>
                <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--parchment)' }}>
                  <strong style={{ color: 'var(--gold)' }}>Significance:</strong> {w.significance}
                </p>
                <div style={{ padding: 12, background: 'rgba(143,175,196,0.08)', border: '1px solid rgba(143,175,196,0.28)', fontSize: 13, color: 'var(--ice)' }}>
                  <strong>Book / TV Note:</strong> {w.continuityDiff}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
