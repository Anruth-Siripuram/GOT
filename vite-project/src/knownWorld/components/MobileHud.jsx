import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Search,
  X,
  Play,
  Square,
  Compass,
  Layers,
  BookOpen,
  MapPin,
  ZoomIn,
  ZoomOut,
  Globe,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Map,
  Move3d,
  Orbit,
  RotateCcw,
  RotateCw,
} from 'lucide-react'
import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations'

export default function MobileHud({
  zoomMeta,
  selectedLocation,
  discoveredIds,
  tourActive,
  leftOpen,
  rightOpen,
  rightTab,
  cleanHud,
  dimmed,
  isFullscreen,
  supportsFullscreen,
  onExit,
  onToggleCleanHud,
  onToggleFullscreen,
  onToggleTour,
  onOpenAtlas,
  onOpenDossier,
  onOpenLayers,
  onSelectSearchLocation,
  explore360,
  orbitActive,
  onToggleExplore360,
  onToggleOrbit,
  onRotateLeft,
  onRotateRight,
  onZoomIn,
  onZoomOut,
  onResetNorth,
  onReturnWorld,
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')

  const quickResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return KNOWN_WORLD_LOCATIONS.filter((l) => l.featured && !l.secret).slice(0, 6)
    }
    return KNOWN_WORLD_LOCATIONS.filter((loc) => {
      const hay = [loc.name, loc.region, loc.continent, loc.house, loc.type].filter(Boolean).join(' ').toLowerCase()
      return hay.includes(q)
    }).slice(0, 6)
  }, [query])

  const sheetActive = leftOpen || rightOpen

  return (
    <>
      {/* Compact Mobile Top Bar */}
      <header className={`kw-m-topbar ${cleanHud ? 'kw-topbar--minimal' : ''}`}>
        <div className="kw-m-topbar-left">
          <button
            type="button"
            className="kw-m-icon-btn"
            onClick={onExit}
            aria-label="Exit to Classic 2D Map"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="kw-m-brand">
            <span className="kw-m-title">KNOWN WORLD</span>
            {zoomMeta && <span className="kw-m-level">L{zoomMeta.level}</span>}
          </div>
        </div>

        <div className="kw-m-topbar-right">
          {!cleanHud && (
            <>
              <button
                type="button"
                className={`kw-m-icon-btn ${searchOpen ? 'active' : ''}`}
                onClick={() => setSearchOpen((v) => !v)}
                aria-label={searchOpen ? 'Close search' : 'Search locations'}
                aria-expanded={searchOpen}
              >
                {searchOpen ? <X size={16} /> : <Search size={16} />}
              </button>

              <button
                type="button"
                className={`kw-m-pill-btn ${tourActive ? 'active' : ''}`}
                onClick={onToggleTour}
                aria-label={tourActive ? 'Exit Cinematic Tour' : 'Start Complete World Tour'}
              >
                {tourActive ? <Square size={12} /> : <Play size={12} />}
                <span>{tourActive ? 'Exit Tour' : 'Tour'}</span>
              </button>
            </>
          )}

          {supportsFullscreen && (
            <button
              type="button"
              className="kw-m-icon-btn"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          )}

          <button
            type="button"
            className={`kw-m-icon-btn ${cleanHud ? 'active' : ''}`}
            onClick={onToggleCleanHud}
            aria-label={cleanHud ? 'Show mobile controls' : 'Hide HUD for clean view'}
          >
            {cleanHud ? <Eye size={15} /> : <EyeOff size={15} />}
          </button>
        </div>
      </header>

      {/* Collapsible Mobile Quick Search */}
      {!cleanHud && searchOpen && (
        <div className="kw-m-search-drop" role="search" aria-label="Quick location search">
          <div className="kw-m-search-row">
            <Search size={14} className="kw-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="kw-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to Winterfell, Dragonstone, Valyria..."
              autoFocus
            />
            {query && (
              <button
                type="button"
                className="kw-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <div className="kw-m-search-results">
            {quickResults.length === 0 ? (
              <p className="kw-empty-msg">No strongholds match “{query}”.</p>
            ) : (
              quickResults.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  className="kw-m-search-item"
                  onClick={() => {
                    onSelectSearchLocation(loc)
                    setSearchOpen(false)
                    setQuery('')
                  }}
                >
                  <MapPin size={13} />
                  <span>
                    <strong>{loc.name}</strong>
                    <small>
                      {loc.region}
                      {loc.secret && !discoveredIds.has(loc.id) ? ' · Secret' : ''}
                    </small>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Right-Edge Thumb-Accessible Zoom Controls (hidden when a bottom sheet is open) */}
      {!cleanHud && !sheetActive && (
        <div
          className={`kw-m-zoom-rail ${tourActive ? 'kw-m-zoom-rail--tour' : ''} ${dimmed ? 'kw-hud-dimmed' : ''}`}
          role="group"
          aria-label="Mobile Zoom and 360° Orientation Controls"
        >
          <button
            type="button"
            className={`kw-m-rail-btn ${explore360 ? 'active' : ''}`}
            onClick={onToggleExplore360}
            aria-label={explore360 ? 'Disable 360° Explore Orbit' : 'Enable 360° Explore Orbit'}
            title="360° Explore"
          >
            <Move3d size={16} />
          </button>
          {explore360 && (
            <>
              <button type="button" className="kw-m-rail-btn" onClick={onRotateLeft} aria-label="Rotate Left">
                <RotateCcw size={15} />
              </button>
              <button type="button" className="kw-m-rail-btn" onClick={onRotateRight} aria-label="Rotate Right">
                <RotateCw size={15} />
              </button>
              <button
                type="button"
                className={`kw-m-rail-btn ${orbitActive ? 'active' : ''}`}
                onClick={onToggleOrbit}
                aria-label="Toggle Auto-Orbit"
              >
                <Orbit size={15} />
              </button>
            </>
          )}
          <button type="button" className="kw-m-rail-btn" onClick={onZoomIn} aria-label="Zoom In">
            <ZoomIn size={17} />
          </button>
          <button type="button" className="kw-m-rail-btn" onClick={onZoomOut} aria-label="Zoom Out">
            <ZoomOut size={17} />
          </button>
          <button type="button" className="kw-m-rail-btn" onClick={onResetNorth} aria-label="Reset Camera">
            <Compass size={16} />
          </button>
          <button type="button" className="kw-m-rail-btn" onClick={onReturnWorld} aria-label="World Overview">
            <Globe size={16} />
          </button>
        </div>
      )}

      {/* Dedicated Bottom Mobile Exploration Dock (yields cleanly when Tour Bar is active) */}
      {!cleanHud && !tourActive && (
        <nav className={`kw-m-dock ${dimmed ? 'kw-hud-dimmed' : ''}`} aria-label="Mobile Known World Navigation">
          <button
            type="button"
            className={`kw-m-dock-btn ${leftOpen ? 'active' : ''}`}
            onClick={onOpenAtlas}
          >
            <Map size={16} />
            <span>Atlas</span>
          </button>
          <button
            type="button"
            className="kw-m-dock-btn"
            onClick={onToggleTour}
          >
            <Play size={16} />
            <span>Tour</span>
          </button>
          <button
            type="button"
            className={`kw-m-dock-btn ${rightOpen && rightTab !== 'dossier' ? 'active' : ''}`}
            onClick={onOpenLayers}
          >
            <Layers size={16} />
            <span>Layers</span>
          </button>
          <button
            type="button"
            className={`kw-m-dock-btn ${rightOpen && rightTab === 'dossier' ? 'active' : ''}`}
            onClick={onOpenDossier}
          >
            <BookOpen size={16} />
            <span>
              {selectedLocation ? selectedLocation.name.split(' ')[0] : 'Dossier'}
              {selectedLocation && <i className="kw-m-dot" aria-hidden="true" />}
            </span>
          </button>
        </nav>
      )}
    </>
  )
}
