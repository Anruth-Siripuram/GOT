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
} from 'lucide-react'
import { MAP_OVERLAY_MODES, HISTORICAL_ERAS, CHRONOLOGY_STEPS, CHARACTER_JOURNEYS } from '../data/historicalOverlays'

const QUALITY_OPTIONS = [
  { id: 'low', label: 'Low', desc: 'Fastest for mobile & battery' },
  { id: 'medium', label: 'Medium', desc: 'Balanced lighting & terrain' },
  { id: 'high', label: 'High', desc: 'Crisp textures & soft shadows' },
  { id: 'ultra', label: 'Ultra', desc: 'Max terrain detail & 2K shadows' },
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
  lightingMode,
  onClose,
  onExploreLocation,
  onReturnPrevious,
  onReturnContinent,
  onReturnWorld,
  onChangeOverlay,
  onChangeEra,
  onChangeChronology,
  onChangeQuality,
  onChangeLighting,
  onOpenClassicMap,
  onOpenHouse,
}) {
  const tab = activeTab
  const setTab = (next) => onChangeTab?.(next)
  const activeEra = HISTORICAL_ERAS.find((e) => e.id === eraId) || HISTORICAL_ERAS[5]
  const activeChrono = CHRONOLOGY_STEPS.find((c) => c.step === chronologyStep) || CHRONOLOGY_STEPS[CHRONOLOGY_STEPS.length - 1]

  if (!open) return null

  return (
    <aside
      className={`kw-drawer kw-drawer--right ${isMobile ? 'kw-sheet' : ''} ${sheetExpanded ? 'kw-sheet--expanded' : ''}`}
      aria-label="Location Dossier and Map Layers"
    >
      {isMobile && (
        <button
          type="button"
          className="kw-sheet-handle"
          onClick={onToggleSheetExpand}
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
              <span className="kw-section-label">GRAPHICAL QUALITY</span>
              {deviceProfile && (
                <p className="kw-device-note">
                  Auto-detected: <strong>{deviceProfile.tier.replace('-', ' ')}</strong> · WebGL{deviceProfile.webglVersion || 1} · Recommended: <strong>{deviceProfile.recommendedQuality}</strong>
                </p>
              )}
              <div className="kw-quality-grid">
                {QUALITY_OPTIONS.map((q) => (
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

            <div className="kw-layer-section">
              <span className="kw-section-label">FLIGHT &amp; TOUCH CONTROLS</span>
              <ul className="kw-controls-guide">
                <li><strong>One-Finger / Drag:</strong> Pan smoothly across the flat Known World map</li>
                <li><strong>Two-Finger Pinch / Scroll:</strong> Zoom through all 5 progressive 3D levels</li>
                <li><strong>Two-Finger Drag / Right-Drag:</strong> Reposition camera &amp; adjust perspective tilt</li>
                <li><strong>Tap Landmark:</strong> Open Dossier &amp; inspect the stronghold</li>
                <li><strong>Double-Tap:</strong> Zoom straight into a castle or map location</li>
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
