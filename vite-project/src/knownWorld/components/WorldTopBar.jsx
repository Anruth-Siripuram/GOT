import {
  ArrowLeft,
  Compass,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
  Play,
  Square,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react'

const LIGHT_ORDER = ['day', 'dusk', 'night']
const LIGHT_LABELS = { day: 'Day', dusk: 'Dusk', night: 'Night' }

export default function WorldTopBar({
  zoomMeta,
  leftOpen,
  rightOpen,
  cleanHud,
  tourActive,
  lightingMode,
  isFullscreen,
  supportsFullscreen = true,
  onExit,
  onToggleLeft,
  onToggleRight,
  onToggleCleanHud,
  onToggleTour,
  onCycleLighting,
  onToggleFullscreen,
}) {
  const LightIcon = lightingMode === 'night' ? Moon : lightingMode === 'dusk' ? Sunset : Sun
  const nextMode = LIGHT_ORDER[(LIGHT_ORDER.indexOf(lightingMode) + 1) % LIGHT_ORDER.length]

  return (
    <header className={`kw-topbar ${cleanHud ? 'kw-topbar--minimal' : ''}`}>
      <div className="kw-topbar-group">
        <button
          type="button"
          className="kw-icon-btn kw-exit-btn"
          onClick={onExit}
          aria-label="Exit Known World and return to Realm"
        >
          <ArrowLeft size={15} />
          <span className="kw-btn-label">Exit</span>
        </button>

        {!cleanHud && (
          <button
            type="button"
            className={`kw-icon-btn ${leftOpen ? 'active' : ''}`}
            onClick={onToggleLeft}
            aria-label="Toggle Atlas Explorer panel"
            aria-expanded={leftOpen}
          >
            <PanelLeft size={16} />
            <span className="kw-btn-label">Atlas</span>
          </button>
        )}
      </div>

      <div className="kw-topbar-brand">
        <span className="kw-brand-title">THE KNOWN WORLD</span>
        {zoomMeta && (
          <span className="kw-zoom-pill">
            <Compass size={11} /> L{zoomMeta.level} · {zoomMeta.name}
          </span>
        )}
      </div>

      <div className="kw-topbar-group kw-topbar-group--right">
        {!cleanHud && (
          <>
            <button
              type="button"
              className={`kw-icon-btn ${tourActive ? 'active' : ''}`}
              onClick={onToggleTour}
              aria-label={tourActive ? 'Stop Cinematic Tour' : 'Start Cinematic Tour'}
              title={tourActive ? 'Stop Cinematic Flight Tour' : 'Start Cinematic Flight Tour'}
            >
              {tourActive ? <Square size={14} /> : <Play size={14} />}
              <span className="kw-btn-label">{tourActive ? 'Stop Tour' : 'Tour'}</span>
            </button>

            <button
              type="button"
              className="kw-icon-btn"
              onClick={() => onCycleLighting(nextMode)}
              aria-label={`Lighting: ${LIGHT_LABELS[lightingMode]}. Switch to ${LIGHT_LABELS[nextMode]}`}
              title={`Switch lighting (${LIGHT_LABELS[lightingMode]})`}
            >
              <LightIcon size={15} />
              <span className="kw-btn-label">{LIGHT_LABELS[lightingMode]}</span>
            </button>
          </>
        )}

        <button
          type="button"
          className={`kw-icon-btn ${cleanHud ? 'active' : ''}`}
          onClick={onToggleCleanHud}
          aria-label={cleanHud ? 'Show HUD controls' : 'Hide HUD for clean view'}
          title={cleanHud ? 'Show interface' : 'Clean cinematic view'}
        >
          {cleanHud ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>

        {supportsFullscreen && (
          <button
            type="button"
            className="kw-icon-btn"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        )}

        {!cleanHud && (
          <button
            type="button"
            className={`kw-icon-btn ${rightOpen ? 'active' : ''}`}
            onClick={onToggleRight}
            aria-label="Toggle Dossier and Layers panel"
            aria-expanded={rightOpen}
          >
            <PanelRight size={16} />
            <span className="kw-btn-label">Dossier</span>
          </button>
        )}
      </div>
    </header>
  )
}
