import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Shield, Swords, Users, Scroll } from 'lucide-react'
import { getHouseById, HOUSES } from '../data/houses'
import { useRealm } from '../systems/RealmContext'
import Sigil from '../components/Sigil/Sigil'

export default function HouseDetail() {
  const { id } = useParams()
  const house = getHouseById(id)
  const { navigateRealm, swearHouseOath, visitHouse, chronicle } = useRealm()

  useEffect(() => {
    if (house) visitHouse(house.id)
  }, [house, visitHouse])

  if (!house) {
    return (
      <div className="realm-page">
        <div className="realm-container" style={{ textAlign: 'center', paddingTop: 64 }}>
          <h1 className="chronicle-title">House Not Found</h1>
          <p className="chronicle-subtitle" style={{ marginBottom: 28 }}>
            That banner is missing from the Citadel rolls.
          </p>
          <button type="button" className="btn-forged" onClick={() => navigateRealm('/houses')}>
            Return to All Houses
          </button>
        </div>
      </div>
    )
  }

  const isSworn = chronicle.house === house.id && chronicle.houseSworn

  return (
    <div
      className="realm-page"
      style={{
        background: `radial-gradient(ellipse 90% 45% at 50% 0%, ${house.accent}24, transparent 62%), linear-gradient(180deg, #070605 0%, #0a0907 100%)`,
      }}
    >
      <div className="realm-container">
        <button type="button" className="btn-oath" style={{ marginBottom: 32 }} onClick={() => navigateRealm('/houses')}>
          <ArrowLeft size={14} /> All Houses
        </button>

        {/* House Banner Header */}
        <section
          className="manuscript-panel"
          style={{
            textAlign: 'center',
            padding: '52px 32px',
            borderColor: `${house.accent}66`,
            boxShadow: `0 20px 64px rgba(0,0,0,0.85), 0 0 50px ${house.accent}22`,
            marginBottom: 32,
          }}
        >
          <div style={{ display: 'inline-flex', marginBottom: 20 }}>
            <Sigil type={house.sigilKey} size={156} color={house.accent} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <span className="canon-badge" style={{ borderColor: house.accent, color: house.accent }}>
              {house.tier}
            </span>
            <span className="canon-badge">{house.region}</span>
            <span className="canon-badge">Seat: {house.seat}</span>
          </div>

          <h1 className="chronicle-title" style={{ marginBottom: 10 }}>
            HOUSE {house.name}
          </h1>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 2.5vw, 28px)', color: house.accent, marginBottom: 14 }}>
            &ldquo;{house.words}&rdquo;
          </p>
          {house.unofficialWords && (
            <p style={{ fontStyle: 'italic', color: 'var(--ash-dim)', marginBottom: 16 }}>
              Common saying: &ldquo;{house.unofficialWords}&rdquo;
            </p>
          )}
          <p style={{ color: 'var(--ash)', maxWidth: 720, margin: '0 auto 28px', fontSize: 17 }}>{house.description}</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button type="button" className="btn-forged" onClick={() => swearHouseOath(house.id)}>
              <Shield size={14} /> {isSworn ? `Sworn to House ${house.name}` : `Swear Oath to House ${house.name}`}
            </button>
            <button type="button" className="btn-oath" onClick={() => navigateRealm('/map')}>
              Locate {house.seat} on Map
            </button>
          </div>
        </section>

        {/* Power Ratings + History */}
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="manuscript-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 14 }}>
              <Scroll size={18} style={{ marginRight: 8, verticalAlign: 'middle', color: house.accent }} />
              Ancestral History
            </h2>
            <p style={{ color: 'var(--ash)', fontSize: 16, marginBottom: 18 }}>{house.history}</p>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.26em', color: 'var(--gold)', marginBottom: 8 }}>
              SUCCESSION & STANDING
            </h3>
            <p style={{ color: 'var(--ash)', fontSize: 15, marginBottom: 14 }}>{house.succession}</p>
            <div style={{ padding: 12, background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.25)', fontSize: 13.5, color: 'var(--parchment)' }}>
              <strong>Continuity Note:</strong> {house.continuityNote}
            </div>
          </div>

          <div className="manuscript-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 18 }}>
              Strategic Strength
            </h2>
            {[
              ['Military Might', house.militaryStrength],
              ['Treasury & Wealth', house.wealth],
              ['Political Influence', house.influence],
            ].map(([label, val]) => (
              <div key={label} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--ash)' }}>
                    {label.toUpperCase()}
                  </span>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 11, color: house.accent }}>{val} / 100</span>
                </div>
                <div className="stat-bar-track">
                  <div className="stat-bar-fill" style={{ width: `${val}%`, background: house.accent }} />
                </div>
              </div>
            ))}

            <div className="grid-2" style={{ marginTop: 24, gap: 16 }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.25em', color: '#7ab648', marginBottom: 8 }}>
                  SWORN ALLIES
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, color: 'var(--ash)' }}>
                  {house.allies.map((a) => (
                    <li key={a}>✦ {a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.25em', color: '#d95b5b', marginBottom: 8 }}>
                  KNOWN RIVALS
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, color: 'var(--ash)' }}>
                  {house.rivals.map((r) => (
                    <li key={r}>⚔ {r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Family Tree + Notable Members */}
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="manuscript-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 16 }}>
              <Users size={18} style={{ marginRight: 8, verticalAlign: 'middle', color: house.accent }} />
              Lineage & Family Tree
            </h2>
            <div style={{ padding: 16, border: `1px solid ${house.accent}44`, background: 'rgba(10,9,7,0.75)', marginBottom: 14 }}>
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.25em', color: house.accent }}>
                ROOT LINEAGE
              </p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--parchment-light)' }}>
                {house.familyTree.patriarch}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingLeft: 18, borderLeft: `2px solid ${house.accent}55` }}>
              {house.familyTree.branches.map((b) => (
                <div key={b.name} style={{ padding: 12, background: 'rgba(18,16,12,0.8)', border: '1px solid rgba(201,168,76,0.14)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <strong style={{ color: 'var(--parchment-light)' }}>{b.name}</strong>
                    <span style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--ash-dim)' }}>{b.status}</span>
                  </div>
                  {b.children.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {b.children.map((child) => (
                        <span key={child} className="canon-badge">
                          {child}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="manuscript-panel">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 16 }}>
              <Swords size={18} style={{ marginRight: 8, verticalAlign: 'middle', color: house.accent }} />
              Chronicle Events & Battles
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              {house.events.map((ev) => (
                <div key={ev.title} style={{ padding: 12, background: 'rgba(15,13,10,0.8)', borderLeft: `2px solid ${house.accent}` }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: house.accent }}>
                    {ev.year}
                  </span>
                  <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--parchment-light)', margin: '2px 0 4px' }}>
                    {ev.title}
                  </h4>
                  <p style={{ fontSize: 14, color: 'var(--ash)' }}>{ev.detail}</p>
                </div>
              ))}
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 10 }}>
              FAMOUS ENGAGEMENTS
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {house.famousBattles.map((b) => (
                <span key={b} className="canon-badge">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Navigate to Other Houses */}
        <div className="manuscript-panel">
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>
            VISIT ANOTHER HOUSE HALL
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {HOUSES.filter((h) => h.id !== house.id).map((h) => (
              <button
                key={h.id}
                type="button"
                className="filter-pill"
                onClick={() => navigateRealm(`/houses/${h.id}`, { title: `HOUSE ${h.name}`, sub: h.region.toUpperCase(), sigil: h.sigilKey })}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
