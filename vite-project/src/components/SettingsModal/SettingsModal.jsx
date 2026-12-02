import { useEffect, useState } from 'react'
import { X, Volume2, Sparkles, RotateCcw, BookOpen } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { GREAT_HOUSES } from '../../data/houses'

function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '12px 0',
        borderBottom: '1px solid rgba(201, 168, 76, 0.12)',
      }}
    >
      <div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.2em', color: 'var(--parchment-light)' }}>
          {label}
        </div>
        <div style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ash-dim)' }}>{desc}</div>
      </div>
      <button
        type="button"
        className={`filter-pill ${checked ? 'active' : ''}`}
        onClick={() => onChange(!checked)}
      >
        {checked ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}

export default function SettingsModal() {
  const {
    settingsOpen,
    setSettingsOpen,
    chronicle,
    updateSettings,
    setContinuityMode,
    swearHouseOath,
    resetChronicle,
  } = useRealm()
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (!settingsOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [settingsOpen])

  if (!settingsOpen) return null

  const s = chronicle.settings

  return (
    <div className="realm-modal-backdrop" onClick={() => setSettingsOpen(false)}>
      <div className="realm-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Chronicle Settings">
        <button
          type="button"
          className="realm-modal-close"
          onClick={() => setSettingsOpen(false)}
          aria-label="Close Settings"
        >
          <X size={18} />
        </button>

        <p className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 6 }}>
          CITADEL PREFERENCES
        </p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 20 }}>
          Chronicle Settings
        </h2>

        <ToggleRow
          label="Master Sound"
          desc="Original procedural Web Audio effects (no copyrighted tracks)."
          checked={s.sound}
          onChange={(v) => updateSettings({ sound: v })}
        />
        <ToggleRow
          label="Castle Ambience"
          desc="Low resonant wind and hall drone while exploring."
          checked={s.ambience}
          onChange={(v) => updateSettings({ ambience: v, sound: v ? true : s.sound })}
        />
        <ToggleRow
          label="UI & Transition Sounds"
          desc="Parchment rustle, steel chimes, and raven calls."
          checked={s.uiSounds}
          onChange={(v) => updateSettings({ uiSounds: v })}
        />
        <ToggleRow
          label="Atmospheric Particles"
          desc="Regional snow, embers, rain, petals, and dust."
          checked={s.particles}
          onChange={(v) => updateSettings({ particles: v })}
        />
        <ToggleRow
          label="Reduced Motion"
          desc="Disables page transition curtains and heavy motion effects."
          checked={s.reducedMotion}
          onChange={(v) => updateSettings({ reducedMotion: v, animations: v ? 'low' : 'high' })}
        />
        <ToggleRow
          label="High Valyrian Mode"
          desc="Substitutes verified High Valyrian phrases across realm headings."
          checked={s.highValyrian}
          onChange={(v) => updateSettings({ highValyrian: v })}
        />

        {/* Animation Quality & Day/Night */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, marginTop: 18 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
              ANIMATIONS
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              {['high', 'low'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`filter-pill ${s.animations === lvl ? 'active' : ''}`}
                  onClick={() => updateSettings({ animations: lvl })}
                >
                  {lvl.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
              DAY / NIGHT ATMOSPHERE (5 PHASES)
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['auto', 'dawn', 'day', 'sunset', 'dusk', 'night'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`filter-pill ${s.dayPhase === p ? 'active' : ''}`}
                  onClick={() => updateSettings({ dayPhase: p })}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Continuity Mode */}
        <div style={{ marginTop: 20 }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
            <BookOpen size={12} style={{ marginRight: 6 }} />
            CANON CONTINUITY MODE
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { id: 'both', label: 'BOTH (BOOKS + TV)' },
              { id: 'book', label: 'BOOKS (ASOIAF)' },
              { id: 'tv', label: 'TV SERIES (HBO)' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`filter-pill ${(chronicle.continuityMode || 'both') === mode.id ? 'active' : ''}`}
                onClick={() => setContinuityMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* House Theme Quick Switch */}
        <div style={{ marginTop: 22 }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 10 }}>
            <Sparkles size={12} style={{ marginRight: 6 }} />
            BANNER THEME (SESSION ONLY)
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {GREAT_HOUSES.map((h) => (
              <button
                key={h.id}
                type="button"
                className={`filter-pill ${chronicle.house === h.id ? 'active' : ''}`}
                onClick={() => swearHouseOath(h.id)}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>

        {/* Stateless Session Reset */}
        <div
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid rgba(201, 168, 76, 0.2)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--ash-dim)', fontStyle: 'italic' }}>
            Public stateless realm — no account, login, or personal data stored.
          </div>

          {!confirmReset ? (
            <button type="button" className="btn-oath" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Begin Fresh Journey
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, color: '#f08a8a' }}>Reset this visit’s discoveries?</span>
              <button
                type="button"
                className="btn-blood"
                onClick={() => {
                  resetChronicle()
                  setConfirmReset(false)
                }}
              >
                Confirm Fresh Journey
              </button>
              <button type="button" className="btn-oath" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>

        <p style={{ marginTop: 16, fontSize: 12, color: 'var(--ash-dim)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Volume2 size={12} /> Optional custom audio files may also be placed in <code>public/audio/</code> for future use.
        </p>
      </div>
    </div>
  )
}
