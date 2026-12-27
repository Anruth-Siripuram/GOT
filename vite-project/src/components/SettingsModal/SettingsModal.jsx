import { useEffect, useRef, useState } from 'react'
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

function BusSliderRow({ label, value, onChange }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: 'var(--parchment)' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', letterSpacing: '0.16em' }}>
        <span>{label}</span>
        <strong style={{ color: 'var(--gold-bright)' }}>{Math.round(value * 100)}%</strong>
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#c9a84c' }}
        aria-label={`${label} volume`}
      />
    </label>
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
  const [localBus, setLocalBus] = useState(null)
  const settingsDebounceRef = useRef(null)

  useEffect(() => {
    return () => {
      if (settingsDebounceRef.current) clearTimeout(settingsDebounceRef.current)
    }
  }, [])

  // RS-S-22: Debounce continuous settings writes (e.g. slider drags) by 150ms
  const debouncedUpdateSettings = (patch) => {
    if (settingsDebounceRef.current) clearTimeout(settingsDebounceRef.current)
    settingsDebounceRef.current = setTimeout(() => {
      settingsDebounceRef.current = null
      updateSettings(patch)
    }, 150)
  }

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
  const bus = localBus || s.busVolumes || { music: 0.72, ambience: 0.55, sfx: 0.78, vo: 0.95 }
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window
  const updateBus = (key, val) => {
    const nextBus = { ...bus, [key]: val }
    setLocalBus(nextBus)
    debouncedUpdateSettings({ busVolumes: nextBus })
  }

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
          label="Original Era Soundtrack (Music)"
          desc="Original modal themes that crossfade smoothly across historical eras."
          checked={s.music !== false}
          onChange={(v) => updateSettings({ music: v, sound: v ? true : s.sound })}
        />
        <ToggleRow
          label="Biome & Castle Ambience"
          desc="Seamless regional wind, sea waves, hearth crackle, and northern snow."
          checked={s.ambience}
          onChange={(v) => updateSettings({ ambience: v, sound: v ? true : s.sound })}
        />
        <ToggleRow
          label="Narrated Voice-Over (VO)"
          desc="Chronicler voice narration during the 3D Historical Time Machine."
          checked={s.vo !== false}
          onChange={(v) => updateSettings({ vo: v, sound: v ? true : s.sound })}
        />
        <ToggleRow
          label="Narration Captions"
          desc="Accessible live subtitles for every historical scene (works even with audio off)."
          checked={s.captions !== false}
          onChange={(v) => updateSettings({ captions: v })}
        />
        {!speechAvailable && (
          <p style={{ margin: '8px 0 4px', fontSize: 12, color: '#fde68a', fontStyle: 'italic' }}>
            Browser speech synthesis is unavailable on this device — narration will display captions only when pre-recorded VO files are absent.
          </p>
        )}

        {/* 4-Bus Mixer Volume Controls (FR-A-050) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            padding: '14px 0',
            borderBottom: '1px solid rgba(201, 168, 76, 0.12)',
          }}
        >
          <BusSliderRow label="MUSIC BUS" value={bus.music ?? 0.72} onChange={(v) => updateBus('music', v)} />
          <BusSliderRow label="AMBIENCE BUS" value={bus.ambience ?? 0.55} onChange={(v) => updateBus('ambience', v)} />
          <BusSliderRow label="SFX BUS" value={bus.sfx ?? 0.78} onChange={(v) => updateBus('sfx', v)} />
          <BusSliderRow label="VOICE-OVER BUS" value={bus.vo ?? 0.95} onChange={(v) => updateBus('vo', v)} />
        </div>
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

        {/* 3D Known World Visual Quality Presets & Per-Effect Toggles (SRS v2.0/v3 NFR-A-02, NFR-A-03) */}
        <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid rgba(201, 168, 76, 0.16)' }}>
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
            3D KNOWN WORLD VISUAL QUALITY
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {[
              { id: 'balanced', label: 'BALANCED', features: { bloom: 'medium', ao: 'medium', shadows: 'medium', reflections: 'medium', particles: 'medium', godRays: 'medium' } },
              { id: 'cinematic', label: 'CINEMATIC', features: { bloom: 'high', ao: 'high', shadows: 'high', reflections: 'high', particles: 'high', godRays: 'high' } },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`filter-pill ${(s.visualQualityPreset || 'balanced') === preset.id ? 'active' : ''}`}
                onClick={() => updateSettings({ visualQualityPreset: preset.id, renderFeatures: preset.features })}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              { key: 'bloom', label: 'Bloom' },
              { key: 'ao', label: 'Ambient Occlusion' },
              { key: 'shadows', label: 'Soft Shadows' },
              { key: 'reflections', label: 'Reflections' },
              { key: 'particles', label: 'Particles' },
              { key: 'godRays', label: 'God Rays' },
            ].map(({ key, label }) => {
              const cur = s.renderFeatures?.[key] || (s.visualQualityPreset === 'cinematic' ? 'high' : 'medium')
              const isOn = cur !== 'off'
              return (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${isOn ? 'active' : ''}`}
                  onClick={() =>
                    updateSettings({
                      renderFeatures: {
                        ...(s.renderFeatures || {}),
                        [key]: isOn ? 'off' : (s.visualQualityPreset === 'cinematic' ? 'high' : 'medium'),
                      },
                    })
                  }
                >
                  {label}: {isOn ? 'ON' : 'OFF'}
                </button>
              )
            })}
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
