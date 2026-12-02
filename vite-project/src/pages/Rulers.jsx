import { useState } from 'react'
import { Crown, Flame, Shield, Swords, Skull, ArrowRight } from 'lucide-react'
import { RULERS } from '../data/rulers'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'

export default function Rulers() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { chronicle, navigateRealm } = useRealm()
  const continuity = chronicle.continuityMode || 'both'

  const ruler = RULERS[selectedIndex] || RULERS[0]

  const selectRuler = (idx) => {
    soundEngine.playClick()
    setSelectedIndex(idx)
  }

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">THREE HUNDRED YEARS OF CROWN &amp; SUCCESSION</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">Who Rules Westeros?</h1>
          <p className="chronicle-subtitle">
            Trace the sovereigns of the Iron Throne from Aegon the Conqueror (1 AC) to the Great Council of 305 AC. Select any monarch to inspect reign strength, dragons, succession, and fate.
          </p>
        </header>

        {/* Interactive Dynasty Scrubber / Timeline Strip */}
        <section className="parchment-panel" style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: 'var(--gold)' }}>
              MONARCH TIMELINE ({selectedIndex + 1} / {RULERS.length})
            </span>
            <span className="realm-badge">Continuity: {continuity.toUpperCase()}</span>
          </div>

          <input
            type="range"
            min={0}
            max={RULERS.length - 1}
            value={selectedIndex}
            onChange={(e) => selectRuler(Number(e.target.value))}
            aria-label="Scrub through rulers of Westeros"
            style={{ width: '100%', accentColor: '#c9a84c', marginBottom: 16, cursor: 'pointer' }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
            {RULERS.map((r, idx) => {
              const active = idx === selectedIndex
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRuler(idx)}
                  style={{
                    padding: '10px 12px',
                    textAlign: 'left',
                    background: active ? 'rgba(201, 168, 76, 0.16)' : 'rgba(14, 12, 9, 0.72)',
                    border: `1px solid ${active ? 'var(--gold)' : 'rgba(201, 168, 76, 0.16)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.18em', color: 'var(--gold)' }}>
                    {r.reign}
                  </div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11.5, color: 'var(--parchment-light)', marginTop: 2 }}>
                    {r.name}
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Active Ruler Royal Dossier */}
        <section className="parchment-panel" style={{ borderColor: 'rgba(201, 168, 76, 0.42)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingBottom: 20, borderBottom: '1px solid rgba(201,168,76,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Sigil type={ruler.houseId || 'crown'} size={72} color="var(--gold)" />
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <span className="realm-badge">{ruler.dynasty}</span>
                  <span className="realm-badge">{ruler.canon}</span>
                  <span className="realm-badge">{ruler.reign} ({ruler.duration})</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 3.4vw, 38px)', color: 'var(--parchment-light)', margin: 0 }}>
                  {ruler.name}
                </h2>
                <p style={{ fontStyle: 'italic', color: 'var(--gold-bright)', marginTop: 4 }}>{ruler.epithet}</p>
              </div>
            </div>

            <div style={{ flex: '1 1 200px', minWidth: 0, maxWidth: 280 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)', marginBottom: 6 }}>
                <span>CROWN AUTHORITY</span>
                <span>{ruler.strength}/100</span>
              </div>
              <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(201,168,76,0.35)' }}>
                <div style={{ width: `${ruler.strength}%`, height: '100%', background: 'linear-gradient(90deg, #7e1515, #c9a84c, #e8c97a)', transition: 'width 0.45s ease' }} />
              </div>
            </div>
          </div>

          <p style={{ fontSize: 17, lineHeight: 1.8, color: 'var(--parchment)', marginTop: 20, marginBottom: 24 }}>
            {ruler.summary}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 16, marginBottom: 24 }}>
            <div style={{ padding: 16, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                <Crown size={12} style={{ marginRight: 6 }} /> SEAT &amp; SUCCESSION
              </div>
              <p style={{ margin: '0 0 6px', color: 'var(--parchment-light)' }}><strong>Seat:</strong> {ruler.seat}</p>
              <p style={{ margin: 0, color: 'var(--ash)' }}><strong>Heir / Successor:</strong> {ruler.heir}</p>
            </div>

            <div style={{ padding: 16, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                <Flame size={12} style={{ marginRight: 6 }} /> DRAGON / SYMBOLIC POWER
              </div>
              <p style={{ margin: 0, color: 'var(--parchment-light)' }}>{ruler.dragon}</p>
            </div>

            <div style={{ padding: 16, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                <Swords size={12} style={{ marginRight: 6 }} /> MAJOR CONFLICTS
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--parchment)' }}>
                {ruler.majorConflicts.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>

            <div style={{ padding: 16, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.18)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
                <Shield size={12} style={{ marginRight: 6 }} /> KEY ALLIES &amp; RIVALS
              </div>
              <p style={{ margin: '0 0 6px', color: '#9ed49e', fontSize: 14 }}><strong>Allies:</strong> {ruler.allies.join(', ')}</p>
              <p style={{ margin: 0, color: '#e69999', fontSize: 14 }}><strong>Enemies:</strong> {ruler.enemies.join(', ')}</p>
            </div>
          </div>

          <div style={{ padding: 16, background: 'rgba(126, 21, 21, 0.14)', border: '1px solid rgba(165, 29, 29, 0.35)', marginBottom: 24 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: '#f08a8a', marginBottom: 4 }}>
              <Skull size={12} style={{ marginRight: 6 }} /> FATE OF THE REIGN
            </div>
            <p style={{ margin: 0, color: 'var(--parchment-light)', fontStyle: 'italic' }}>{ruler.fate}</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn-oath"
                disabled={selectedIndex === 0}
                onClick={() => selectRuler(Math.max(0, selectedIndex - 1))}
              >
                ← Previous Monarch
              </button>
              <button
                type="button"
                className="btn-oath"
                disabled={selectedIndex === RULERS.length - 1}
                onClick={() => selectRuler(Math.min(RULERS.length - 1, selectedIndex + 1))}
              >
                Next Monarch →
              </button>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-forged" onClick={() => navigateRealm(`/houses/${ruler.houseId || 'targaryen'}`)}>
                Inspect Ruling House <ArrowRight size={14} />
              </button>
              <button type="button" className="btn-blood" onClick={() => navigateRealm('/iron-throne')}>
                Enter the Iron Throne
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
