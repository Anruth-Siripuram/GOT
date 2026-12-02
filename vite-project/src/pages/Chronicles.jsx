import { useState } from 'react'
import { BookOpen, ScrollText, Swords, Flame, Sparkles, Shield, Crown, MapPin } from 'lucide-react'
import { TIMELINE_EVENTS } from '../data/timeline'
import { HISTORY_ERAS } from '../data/eras'
import { QUOTES } from '../data/quotes'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'

export default function Chronicles() {
  const [eraIdx, setEraIdx] = useState(3) // Start on Targaryen Conquest
  const [selectedEvent, setSelectedEvent] = useState(TIMELINE_EVENTS[3])
  const [eraFilter, setEraFilter] = useState('All')
  const [quoteIdx, setQuoteIdx] = useState(0)
  const { navigateRealm } = useRealm()

  const activeEra = HISTORY_ERAS[eraIdx] || HISTORY_ERAS[0]
  const eras = ['All', ...Array.from(new Set(TIMELINE_EVENTS.map((e) => e.era)))]
  const visible = TIMELINE_EVENTS.filter((e) => eraFilter === 'All' || e.era === eraFilter)
  const quote = QUOTES[quoteIdx]

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">THE CITADEL OF OLDTOWN · TEN AGES OF WESTEROS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            History of <em>Westeros</em>
          </h1>
          <p className="chronicle-subtitle">
            Scrub across ten defining eras from the Age of Heroes to the Final Conflict, inspect decisive battles, and read the Maester’s chronological record.
          </p>
        </header>

        {/* 10-ERA INTERACTIVE TIMELINE SCRUBBER */}
        <section className="manuscript-panel" style={{ marginBottom: 42, borderColor: 'rgba(201,168,76,0.45)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: 'var(--gold)' }}>
              ERA SCRUBBER · {eraIdx + 1} / {HISTORY_ERAS.length} — {activeEra.year}
            </span>
            <span className="canon-badge">{activeEra.canon}</span>
          </div>

          <input
            type="range"
            min={0}
            max={HISTORY_ERAS.length - 1}
            value={eraIdx}
            onChange={(e) => {
              soundEngine.playClick()
              setEraIdx(Number(e.target.value))
            }}
            aria-label="Scrub through the ten historical eras of Westeros"
            style={{ width: '100%', accentColor: '#c9a84c', cursor: 'pointer', marginBottom: 14 }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 22 }}>
            {HISTORY_ERAS.map((e, i) => (
              <button
                key={e.id}
                type="button"
                className={`filter-pill ${i === eraIdx ? 'active' : ''}`}
                onClick={() => {
                  soundEngine.playClick()
                  setEraIdx(i)
                }}
              >
                {i + 1}. {e.name}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 24, alignItems: 'start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                <Sigil type={activeEra.houseId || 'crown'} size={56} color="var(--gold)" />
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)' }}>
                    {activeEra.year}
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 3vw, 34px)', color: 'var(--parchment-light)', margin: 0 }}>
                    {activeEra.name}
                  </h2>
                </div>
              </div>
              <p style={{ fontSize: 16.5, lineHeight: 1.75, color: 'var(--parchment)', marginBottom: 14 }}>{activeEra.summary}</p>
              <blockquote style={{ fontStyle: 'italic', color: 'var(--gold-bright)', borderLeft: '2px solid var(--gold)', paddingLeft: 14, marginBottom: 14 }}>
                &ldquo;{activeEra.quote}&rdquo;
              </blockquote>
              <p style={{ fontSize: 14, color: 'var(--ash)' }}>
                <strong style={{ color: 'var(--gold)' }}>Consequences:</strong> {activeEra.consequences}
              </p>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <div style={{ padding: 12, background: 'rgba(10,9,7,0.75)', border: '1px solid rgba(201,168,76,0.18)' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>
                  <Crown size={11} style={{ marginRight: 5 }} /> RULING POWER
                </div>
                <div style={{ color: 'var(--parchment-light)', marginTop: 3 }}>{activeEra.ruler} ({activeEra.house})</div>
              </div>
              <div style={{ padding: 12, background: 'rgba(10,9,7,0.75)', border: '1px solid rgba(201,168,76,0.18)' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>
                  <MapPin size={11} style={{ marginRight: 5 }} /> FOCAL REGIONS
                </div>
                <div style={{ color: 'var(--parchment)', marginTop: 3 }}>{activeEra.regions.join(' · ')}</div>
              </div>
              <div style={{ padding: 12, background: 'rgba(10,9,7,0.75)', border: '1px solid rgba(201,168,76,0.18)' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>
                  <Flame size={11} style={{ marginRight: 5 }} /> DRAGONS IN THIS ERA
                </div>
                <div style={{ color: 'var(--parchment)', marginTop: 3 }}>{activeEra.dragons}</div>
              </div>
              <div style={{ padding: 12, background: 'rgba(10,9,7,0.75)', border: '1px solid rgba(201,168,76,0.18)' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold)' }}>
                  <Swords size={11} style={{ marginRight: 5 }} /> KEY BATTLES &amp; FIGURES
                </div>
                <div style={{ color: 'var(--ash)', marginTop: 3, fontSize: 13.5 }}>
                  <strong>Battles:</strong> {activeEra.battles.join(', ')}<br />
                  <strong>Figures:</strong> {activeEra.characters.join(', ')}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Encyclopedia Category Portals */}
        <div className="grid-4" style={{ marginBottom: 42 }}>
          {[
            ['Legendary Weapons', 'Valyrian steel & starforged blades', '/weapons', Swords],
            ['Religions of the World', 'Old Gods, Seven, R’hllor & Drowned God', '/religions', Sparkles],
            ['Orders & Factions', 'Night’s Watch, Maesters, Faceless Men', '/organizations', Shield],
            ['The Citadel Library', 'Instant search across all canon vaults', '/citadel', Flame],
          ].map(([title, desc, route, Icon]) => (
            <div
              key={route}
              className="manuscript-panel interactive"
              style={{ cursor: 'pointer' }}
              onClick={() => navigateRealm(route)}
            >
              <Icon size={20} color="var(--gold)" style={{ marginBottom: 10 }} />
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--parchment-light)', marginBottom: 6 }}>
                {title}
              </h2>
              <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash)' }}>{desc}</p>
            </div>
          ))}
        </div>

        {/* Interactive Chronological Timeline */}
        <section style={{ marginBottom: 48 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
            <div>
              <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
                CHRONOLOGICAL RECORD
              </span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'var(--parchment-light)' }}>
                Annals of the Maesters
              </h2>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/rulers')}>
                <Crown size={14} /> Who Rules Westeros?
              </button>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/battles')}>
                <BookOpen size={14} /> Battle Chronicles
              </button>
            </div>
          </div>

          <div className="filter-bar">
            {eras.map((era) => (
              <button
                key={era}
                type="button"
                className={`filter-pill ${eraFilter === era ? 'active' : ''}`}
                onClick={() => setEraFilter(era)}
              >
                {era}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 24, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderLeft: '2px solid rgba(201,168,76,0.32)', paddingLeft: 20 }}>
              {visible.map((ev) => {
                const active = selectedEvent?.id === ev.id
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick()
                      setSelectedEvent(ev)
                    }}
                    className="manuscript-panel"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: 18,
                      borderColor: active ? 'var(--gold)' : 'rgba(201,168,76,0.18)',
                      background: active ? 'rgba(201,168,76,0.1)' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.25em', color: 'var(--gold-bright)' }}>
                        {ev.year}
                      </span>
                      <span className="canon-badge">{ev.canon}</span>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--parchment-light)', marginBottom: 4 }}>
                      {ev.title}
                    </h3>
                    <p style={{ fontSize: 13.5, color: 'var(--ash-dim)' }}>
                      {ev.region} · {ev.house}
                    </p>
                  </button>
                )
              })}
            </div>

            {selectedEvent && (
              <div className="manuscript-panel chronicle-reader-sticky" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
                <span className="canon-badge" style={{ marginBottom: 10 }}>
                  {selectedEvent.canon}
                </span>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.32em', color: 'var(--gold)', marginTop: 8 }}>
                  {selectedEvent.year} · {selectedEvent.era.toUpperCase()}
                </p>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', margin: '8px 0 14px' }}>
                  {selectedEvent.title}
                </h2>
                <p style={{ fontSize: 16.5, color: 'var(--parchment)', lineHeight: 1.8, marginBottom: 16 }}>
                  {selectedEvent.summary}
                </p>
                <div style={{ padding: 14, background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.22)', fontSize: 14, color: 'var(--ash)', fontStyle: 'italic' }}>
                  <strong style={{ color: 'var(--gold)' }}>Archmaester&apos;s Note:</strong> {selectedEvent.details}
                </div>
                <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span className="canon-badge">Region: {selectedEvent.region}</span>
                  <span className="canon-badge">Power: {selectedEvent.house}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Maester's Quote Oracle */}
        <section className="manuscript-panel" style={{ textAlign: 'center', padding: '44px 28px' }}>
          <span className="chronicle-eyebrow">THE MAESTER&apos;S ORACLE</span>
          <blockquote style={{ fontSize: 'clamp(19px, 2.4vw, 28px)', fontStyle: 'italic', color: 'var(--parchment-light)', maxWidth: 720, margin: '14px auto' }}>
            &ldquo;{quote.text}&rdquo;
          </blockquote>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.26em', color: 'var(--gold)', marginBottom: 6 }}>
            — {quote.speaker.toUpperCase()} ({quote.house})
          </p>
          <p style={{ fontSize: 14, color: 'var(--ash-dim)', maxWidth: 560, margin: '0 auto 14px' }}>{quote.context}</p>
          <div style={{ marginBottom: 22 }}>
            <span className="canon-badge">{quote.canon}</span>
          </div>
          <button
            type="button"
            className="btn-forged"
            onClick={() => {
              soundEngine.playClick()
              setQuoteIdx((i) => (i + 1) % QUOTES.length)
            }}
          >
            <ScrollText size={14} /> Consult the Archives ({quoteIdx + 1}/{QUOTES.length})
          </button>
        </section>
      </div>
    </div>
  )
}
