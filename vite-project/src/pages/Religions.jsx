import { useState } from 'react'
import { RELIGIONS } from '../data/religions'
import Sigil from '../components/Sigil/Sigil'

export default function Religions() {
  const [active, setActive] = useState(RELIGIONS[0])

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">THE OLD GODS AND THE NEW</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Religions of <em>Westeros</em>
          </h1>
          <p className="chronicle-subtitle">
            From silent Northern heart trees to the flames of R’hllor and the black-and-white doors of Braavos.
          </p>
        </header>

        <div className="grid-3" style={{ marginBottom: 32 }}>
          {RELIGIONS.map((r) => (
            <article
              key={r.id}
              className="manuscript-panel interactive"
              onClick={() => setActive(r)}
              style={{
                cursor: 'pointer',
                borderColor: active.id === r.id ? r.accent : `${r.accent}35`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Sigil type="star" size={32} color={r.accent} />
                <span className="canon-badge">{r.canon}</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 21, color: 'var(--parchment-light)', marginBottom: 4 }}>
                {r.name}
              </h2>
              <p style={{ fontSize: 13.5, fontStyle: 'italic', color: r.accent, marginBottom: 10 }}>{r.epithet}</p>
              <p style={{ fontSize: 14, color: 'var(--ash)' }}>Symbol: {r.symbol}</p>
            </article>
          ))}
        </div>

        {active && (
          <section className="manuscript-panel" style={{ borderColor: `${active.accent}66`, padding: 36 }}>
            <span className="canon-badge" style={{ marginBottom: 10 }}>
              SACRED DOCTRINE
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--parchment-light)', marginTop: 8 }}>
              {active.name}
            </h2>
            <p style={{ fontStyle: 'italic', fontSize: 18, color: active.accent, marginBottom: 18 }}>
              {active.epithet} · Symbol: {active.symbol}
            </p>
            <div className="grid-2" style={{ marginBottom: 20 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.26em', color: 'var(--gold)', marginBottom: 8 }}>
                  CORE BELIEFS
                </h3>
                <p style={{ color: 'var(--parchment)', fontSize: 16 }}>{active.beliefs}</p>
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.26em', color: 'var(--gold)', marginBottom: 8 }}>
                  RITES & PRACTICES
                </h3>
                <p style={{ color: 'var(--ash)', fontSize: 16 }}>{active.practices}</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
              <div>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                  REGIONS OF WORSHIP
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {active.regions.map((reg) => (
                    <span key={reg} className="canon-badge">
                      {reg}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                  NOTABLE ADHERENTS
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {active.notableCharacters.map((c) => (
                    <span key={c} className="canon-badge canon-badge--book">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
