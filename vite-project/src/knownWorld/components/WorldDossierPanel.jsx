import { useRef } from 'react'
import {
  X,
  Compass,
  RotateCcw,
  Globe,
  Map,
  Layers,
  Sliders,
  BookOpen,
  Shield,
  Swords,
  Crown,
  Users,
  Navigation,
  ChevronUp,
  ChevronDown,
  Building2,
  CornerUpLeft,
} from 'lucide-react'
import { MAP_OVERLAY_MODES, HISTORICAL_ERAS, CHRONOLOGY_STEPS, CHARACTER_JOURNEYS } from '../data/historicalOverlays'
import { getChildLocations, getParentLocation } from '../data/knownWorldLocations'
import { QUALITY_PROFILE_OPTIONS, qualityToDisplayLabel } from '../engine/deviceCapabilities'

const VISIBILITY_MODES = [
  { id: 'normal', label: 'Normal View', desc: 'All buildings & monuments shown naturally' },
  { id: 'explore', label: 'Explore View', desc: 'Foreground occluders turn translucent when inspecting' },
  { id: 'architectural', label: 'Architectural View', desc: 'Prioritize selected landmark & reduce visual clutter' },
  { id: 'atlas', label: 'Atlas View', desc: 'Aerial city plan highlighting every internal landmark' },
]

const DETAIL_TIER_LABELS = {
  'hero-detailed': 'Hero 3D Model',
  'regional-detailed': 'Regional 3D Model',
  'settlement-modular': 'Modular Settlement',
  'geographical-landmark': 'Geographical Site',
}

export default function WorldDossierPanel({
  open,
  activeTab = 'dossier',
  onChangeTab,
  isMobile,
  sheetExpanded,
  onToggleSheetExpand,
  deviceProfile,
  selectedLocation,
  overlayMode,
  eraId,
  chronologyStep,
  quality,
  effectiveQuality,
  lightingMode,
  viewMode = 'explore',
  displaySettings,
  onClose,
  onSelectLocation,
  onExploreLocation,
  onReturnPrevious,
  onReturnContinent,
  onReturnWorld,
  onChangeOverlay,
  onChangeEra,
  onChangeChronology,
  onChangeQuality,
  onChangeLighting,
  onChangeViewMode,
  onChangeDisplaySettings,
  onResetDisplaySettings,
  onOpenClassicMap,
  onOpenHouse,
}) {
  const tab = activeTab
  const setTab = (next) => onChangeTab?.(next)
  const activeEra = HISTORICAL_ERAS.find((e) => e.id === eraId) || HISTORICAL_ERAS[5]
  const activeChrono = CHRONOLOGY_STEPS.find((c) => c.step === chronologyStep) || CHRONOLOGY_STEPS[CHRONOLOGY_STEPS.length - 1]
  const childLocations = selectedLocation ? getChildLocations(selectedLocation.id) : []
  const parentLocation = selectedLocation ? getParentLocation(selectedLocation) : null
  const siblingLocations = parentLocation
    ? getChildLocations(parentLocation.id).filter((s) => s.id !== selectedLocation?.id)
    : []
  const dragStartYRef = useRef(null)

  if (!open) return null

  const handleSheetTouchStart = (e) => {
    dragStartYRef.current = e.touches?.[0]?.clientY ?? null
  }

  const handleSheetTouchEnd = (e) => {
    const startY = dragStartYRef.current
    dragStartYRef.current = null
    if (startY == null) return
    const endY = e.changedTouches?.[0]?.clientY ?? startY
    const dy = endY - startY
    if (dy > 52) {
      if (sheetExpanded) onToggleSheetExpand?.()
      else onClose?.()
    } else if (dy < -42 && !sheetExpanded) {
      onToggleSheetExpand?.()
    }
  }

  return (
    <aside
      className={`kw-drawer kw-drawer--right ${isMobile ? 'kw-sheet' : ''} ${sheetExpanded ? 'kw-sheet--expanded' : ''}`}
      data-testid="kw-citadel-dossier"
      aria-label="Location Dossier and Map Layers"
    >
      {isMobile && (
        <button
          type="button"
          className="kw-sheet-handle"
          onClick={onToggleSheetExpand}
          onTouchStart={handleSheetTouchStart}
          onTouchEnd={handleSheetTouchEnd}
          aria-label={sheetExpanded ? 'Shrink Dossier sheet' : 'Expand Dossier sheet'}
        >
          <span className="kw-sheet-bar" aria-hidden="true" />
        </button>
      )}
      <div className="kw-drawer-head">
        <span className="kw-drawer-eyebrow">CITADEL DOSSIER &amp; LAYERS</span>
        <div className="kw-drawer-head-actions">
          {isMobile && (
            <button
              type="button"
              className="kw-drawer-close"
              onClick={onToggleSheetExpand}
              aria-label={sheetExpanded ? 'Collapse height' : 'Expand height'}
            >
              {sheetExpanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
            </button>
          )}
          <button type="button" className="kw-drawer-close" onClick={onClose} aria-label="Close Dossier panel">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="kw-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dossier'}
          className={`kw-tab ${tab === 'dossier' ? 'active' : ''}`}
          onClick={() => setTab('dossier')}
        >
          <BookOpen size={12} /> Dossier
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'layers'}
          className={`kw-tab ${tab === 'layers' ? 'active' : ''}`}
          onClick={() => setTab('layers')}
        >
          <Layers size={12} /> Layers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'display'}
          className={`kw-tab ${tab === 'display' ? 'active' : ''}`}
          onClick={() => setTab('display')}
        >
          <Sliders size={12} /> Display
        </button>
      </div>

      <div className="kw-drawer-body">
        {tab === 'dossier' && (
          selectedLocation ? (
            <div className="kw-dossier">
              <div className="kw-dossier-badges">
                <span className="kw-badge">{selectedLocation.continent}</span>
                <span className="kw-badge">{selectedLocation.type}</span>
                <span className="kw-badge kw-badge--canon">{selectedLocation.canon}</span>
                {selectedLocation.detailTier && (
                  <span className="kw-badge kw-badge--tier">
                    {DETAIL_TIER_LABELS[selectedLocation.detailTier] || selectedLocation.detailTier}
                  </span>
                )}
                {selectedLocation.approxLocation && (
                  <span className="kw-badge kw-badge--approx">Approx. Cartography</span>
                )}
              </div>

              <h2 className="kw-dossier-title">{selectedLocation.name}</h2>

              {parentLocation && (
                <div className="kw-parent-banner">
                  <span>WITHIN {parentLocation.name.toUpperCase()}</span>
                  <button
                    type="button"
                    className="kw-parent-return-btn"
                    onClick={() => onSelectLocation?.(parentLocation)}
                  >
                    <CornerUpLeft size={12} /> Return to {parentLocation.name} Overview
                  </button>
                </div>
              )}

              <div className="kw-dossier-facts">
                <div><span>Region</span><strong>{selectedLocation.region}</strong></div>
                <div><span>Kingdom</span><strong>{selectedLocation.kingdom}</strong></div>
                <div><span>House / Order</span><strong>{selectedLocation.house}</strong></div>
                <div><span>Atmosphere</span><strong style={{ textTransform: 'capitalize' }}>{selectedLocation.weather}</strong></div>
              </div>

              <button
                type="button"
                className="btn-forged kw-explore-btn"
                onClick={() => onExploreLocation(selectedLocation.id)}
              >
                <Navigation size={14} /> Explore Location
              </button>

              <div className="kw-return-row">
                <button type="button" className="kw-mini-btn" onClick={onReturnPrevious}>
                  <RotateCcw size={12} /> Previous
                </button>
                <button
                  type="button"
                  className="kw-mini-btn"
                  onClick={() => onReturnContinent(selectedLocation.continent)}
                >
                  <Compass size={12} /> {selectedLocation.continent}
                </button>
                <button type="button" className="kw-mini-btn" onClick={onReturnWorld}>
                  <Globe size={12} /> World
                </button>
              </div>

              <p className="kw-dossier-summary">{selectedLocation.summary}</p>

              {childLocations.length > 0 && (
                <div className="kw-dossier-block kw-city-cluster-block">
                  <h3>
                    <Building2 size={12} /> Landmarks &amp; Districts Within {selectedLocation.name} ({childLocations.length})
                  </h3>
                  <div className="kw-city-children-list">
                    {childLocations.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        className="kw-city-child-btn"
                        onClick={() => onSelectLocation?.(child)}
                      >
                        <strong>{child.name}</strong>
                        <span>{child.type}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {siblingLocations.length > 0 && (
                <div className="kw-dossier-block">
                  <h3>
                    <Building2 size={12} /> Also Inside {parentLocation.name}
                  </h3>
                  <div className="kw-chip-wrap">
                    {siblingLocations.map((sib) => (
                      <button
                        key={sib.id}
                        type="button"
                        className="kw-chip kw-chip--interactive"
                        onClick={() => onSelectLocation?.(sib)}
                      >
                        {sib.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="kw-dossier-block">
                <h3><Shield size={12} /> Historical Significance</h3>
                <p>{selectedLocation.significance}</p>
              </div>

              {selectedLocation.rulers?.length > 0 && (
                <div className="kw-dossier-block">
                  <h3><Crown size={12} /> Known Rulers</h3>
                  <div className="kw-chip-wrap">
                    {selectedLocation.rulers.map((r) => <span key={r} className="kw-chip">{r}</span>)}
                  </div>
                </div>
              )}

              {selectedLocation.events?.length > 0 && (
                <div className="kw-dossier-block">
                  <h3><BookOpen size={12} /> Important Events</h3>
                  <ul className="kw-dossier-list">
                    {selectedLocation.events.map((ev) => <li key={ev}>{ev}</li>)}
                  </ul>
                </div>
              )}

              {selectedLocation.characters?.length > 0 && (
                <div className="kw-dossier-block">
                  <h3><Users size={12} /> Associated Characters</h3>
                  <div className="kw-chip-wrap">
                    {selectedLocation.characters.map((c) => <span key={c} className="kw-chip">{c}</span>)}
                  </div>
                </div>
              )}

              {selectedLocation.battles?.length > 0 && (
                <div className="kw-dossier-block">
                  <h3><Swords size={12} /> Associated Battles</h3>
                  <div className="kw-chip-wrap">
                    {selectedLocation.battles.map((b) => <span key={b} className="kw-chip kw-chip--battle">{b}</span>)}
                  </div>
                </div>
              )}

              {selectedLocation.canonNote && (
                <div className="kw-canon-callout">
                  <strong>Book vs. TV Continuity:</strong> {selectedLocation.canonNote}
                </div>
              )}

              {selectedLocation.houseId && (
                <button
                  type="button"
                  className="btn-oath kw-house-link-btn"
                  onClick={() => onOpenHouse(selectedLocation.houseId)}
                >
                  Inspect {selectedLocation.house} Archive →
                </button>
              )}
            </div>
          ) : (
            <div className="kw-dossier-empty">
              <Compass size={28} color="var(--gold)" />
              <h3>Select a Landmark</h3>
              <p>
                Click any castle, city, or landmark on the flat 3D map — or search in the Atlas Navigator — to open its dossier and watch its 3D architecture rise from the terrain.
              </p>
              <button type="button" className="btn-oath" onClick={onReturnWorld}>
                <Globe size={14} /> Center Known World
              </button>
            </div>
          )
        )}

        {tab === 'layers' && (
          <div className="kw-layers">
            <div className="kw-layer-section">
              <span className="kw-section-label">GEOGRAPHICAL &amp; HISTORICAL OVERLAYS</span>
              <div className="kw-layer-list">
                {MAP_OVERLAY_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`kw-layer-btn ${overlayMode === m.id ? 'active' : ''}`}
                    onClick={() => onChangeOverlay(m.id)}
                  >
                    <strong>{m.label}</strong>
                    <span>{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="kw-layer-section">
              <span className="kw-section-label">SPOILER &amp; CHRONOLOGY CONTROL</span>
              <div className="kw-chrono-box">
                <div className="kw-chrono-head">
                  <strong>{activeChrono.label}</strong>
                  <span className="kw-badge kw-badge--canon">{activeChrono.canon}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={CHRONOLOGY_STEPS.length}
                  value={chronologyStep}
                  onChange={(e) => onChangeChronology(Number(e.target.value))}
                  aria-label="Chronology and spoiler progression step"
                  className="kw-chrono-slider"
                />
                <p className="kw-chrono-note">{activeChrono.note}</p>
                {overlayMode === 'journeys' && (
                  <div className="kw-journey-legend">
                    {CHARACTER_JOURNEYS.map((j) => (
                      <span key={j.id} className="kw-journey-key">
                        <i style={{ background: j.color }} /> {j.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="kw-layer-section">
              <span className="kw-section-label">HISTORICAL WORLD TOUR · 7 ERAS</span>
              <div className="kw-era-pills">
                {HISTORICAL_ERAS.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className={`kw-era-pill ${eraId === e.id ? 'active' : ''}`}
                    onClick={() => onChangeEra(e.id)}
                  >
                    <strong>{e.label}</strong>
                    <span>{e.year}</span>
                  </button>
                ))}
              </div>

              <div className="kw-era-card">
                <div className="kw-era-card-head">
                  <strong>{activeEra.label}</strong>
                  <span>{activeEra.year}</span>
                </div>
                <p>{activeEra.summary}</p>
                <div className="kw-era-meta">
                  <div><span>The North:</span> {activeEra.activeRulers.north}</div>
                  <div><span>Iron Throne:</span> {activeEra.activeRulers.south}</div>
                  <div><span>Essos:</span> {activeEra.activeRulers.essos}</div>
                </div>
                <small>{activeEra.canonNote}</small>
              </div>
            </div>
          </div>
        )}

        {tab === 'display' && (
          <div className="kw-layers">
            <div className="kw-layer-section">
              <span className="kw-section-label">GRAPHICAL QUALITY PROFILE</span>
              {deviceProfile && (
                <p className="kw-device-note">
                  Device: <strong>{deviceProfile.tier.replace('-', ' ')}</strong> · WebGL{deviceProfile.webglVersion || 1} · Active: <strong>{qualityToDisplayLabel(effectiveQuality || quality)}</strong>
                </p>
              )}
              <div className="kw-quality-grid">
                {QUALITY_PROFILE_OPTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className={`kw-layer-btn ${quality === q.id ? 'active' : ''}`}
                    onClick={() => onChangeQuality(q.id)}
                  >
                    <strong>{q.label}</strong>
                    <span>{q.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="kw-layer-section">
              <span className="kw-section-label">LANDMARK VISIBILITY MODE</span>
              <div className="kw-layer-list">
                {VISIBILITY_MODES.map((vm) => (
                  <button
                    key={vm.id}
                    type="button"
                    className={`kw-layer-btn ${viewMode === vm.id ? 'active' : ''}`}
                    onClick={() => onChangeViewMode?.(vm.id)}
                  >
                    <strong>{vm.label}</strong>
                    <span>{vm.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="kw-layer-section">
              <span className="kw-section-label">ATMOSPHERIC LIGHTING</span>
              <div className="kw-return-row">
                {['day', 'dusk', 'night'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`kw-mini-btn ${lightingMode === mode ? 'active' : ''}`}
                    onClick={() => onChangeLighting(mode)}
                  >
                    {mode === 'day' ? 'Day' : mode === 'dusk' ? 'Dusk' : 'Night'}
                  </button>
                ))}
              </div>
            </div>

            {displaySettings && (
              <div className="kw-layer-section">
                <div className="kw-tuning-head">
                  <span className="kw-section-label">LIGHTING &amp; VISUAL TUNING</span>
                  <button
                    type="button"
                    className="kw-tuning-reset"
                    onClick={onResetDisplaySettings}
                    title="Restore balanced cinematic defaults"
                  >
                    <RotateCcw size={11} /> Reset
                  </button>
                </div>

                <div className="kw-tuning-box">
                  <label className="kw-slider-row">
                    <span>
                      <strong>Brightness / Exposure</strong>
                      <em>{Math.round(displaySettings.exposure * 100)}%</em>
                    </span>
                    <input
                      type="range"
                      min={0.65}
                      max={1.4}
                      step={0.05}
                      value={displaySettings.exposure}
                      onChange={(e) => onChangeDisplaySettings?.({ exposure: Number(e.target.value) })}
                      className="kw-chrono-slider"
                      aria-label="Brightness and exposure"
                    />
                  </label>

                  <label className="kw-slider-row">
                    <span>
                      <strong>Ambient &amp; Fill Light</strong>
                      <em>{Math.round(displaySettings.ambient * 100)}%</em>
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.05}
                      value={displaySettings.ambient}
                      onChange={(e) => onChangeDisplaySettings?.({ ambient: Number(e.target.value) })}
                      className="kw-chrono-slider"
                      aria-label="Ambient lighting intensity"
                    />
                  </label>

                  <label className="kw-slider-row">
                    <span>
                      <strong>Atmospheric Effects</strong>
                      <em>{Math.round(displaySettings.atmosphere * 100)}%</em>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={displaySettings.atmosphere}
                      onChange={(e) => onChangeDisplaySettings?.({ atmosphere: Number(e.target.value) })}
                      className="kw-chrono-slider"
                      aria-label="Atmospheric fog, clouds, and weather intensity"
                    />
                  </label>

                  <label className="kw-slider-row">
                    <span>
                      <strong>Bloom &amp; Emissive Glow</strong>
                      <em>{Math.round(displaySettings.bloom * 100)}%</em>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={displaySettings.bloom}
                      onChange={(e) => onChangeDisplaySettings?.({ bloom: Number(e.target.value) })}
                      className="kw-chrono-slider"
                      aria-label="Bloom and emissive glow intensity"
                    />
                  </label>

                  <div className="kw-shadow-row">
                    <span className="kw-shadow-label">Shadow Quality</span>
                    <div className="kw-return-row">
                      {[
                        { id: 'off', label: 'Off' },
                        { id: 'soft', label: 'Soft' },
                        { id: 'crisp', label: 'Crisp' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`kw-mini-btn ${displaySettings.shadowQuality === opt.id ? 'active' : ''}`}
                          onClick={() => onChangeDisplaySettings?.({ shadowQuality: opt.id })}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="kw-layer-section">
              <span className="kw-section-label">360° ORBIT &amp; TOUCH CONTROLS</span>
              <ul className="kw-controls-guide">
                <li><strong>360° Explore Mode:</strong> Left-drag (or 1-finger drag on mobile) rotates 360° horizontally &amp; vertically around the selected landmark</li>
                <li><strong>Right-Drag / Two-Finger Drag:</strong> Pan smoothly across cities &amp; continents</li>
                <li><strong>Mouse Wheel / Two-Finger Pinch:</strong> Zoom through all 5 progressive 3D levels</li>
                <li><strong>Tap Landmark:</strong> Focus camera dead-center on its 3D structure &amp; open Dossier</li>
                <li><strong>Explore / Arch / Atlas Modes:</strong> Fade foreground occluders or inspect aerial city plans</li>
              </ul>
            </div>

            <button type="button" className="btn-oath kw-house-link-btn" onClick={onOpenClassicMap}>
              <Map size={14} /> Switch to Classic 2D Maester&apos;s Map
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
