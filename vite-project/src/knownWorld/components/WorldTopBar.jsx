import {
  ArrowLeft,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Film,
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

const HUD_MODE_META = {
  cinematic: {
    label: 'Cinematic',
    nextTitle: 'HUD Mode: Cinematic HUD — Click for Full Historical HUD',
    aria: 'HUD Mode: Cinematic HUD. Switch to Full Historical HUD',
  },
  full: {
    label: 'Full HUD',
    nextTitle: 'HUD Mode: Full Historical HUD — Click for Clean Cinematic View',
    aria: 'HUD Mode: Full Historical HUD. Switch to Clean Cinematic View',
  },
  clean: {
    label: 'Restore HUD',
    nextTitle: 'HUD Mode: Clean Cinematic View — Click to restore Cinematic HUD',
    aria: 'HUD Mode: Clean Cinematic View. Restore HUD controls',
  },
}

export default function WorldTopBar({
  zoomMeta,
  leftOpen,
  rightOpen,
  hudMode = 'full',
  cleanHud,
  tourActive,
  historyActive,
  lightingMode,
  isFullscreen,
  supportsFullscreen = true,
  onExit,
  onToggleLeft,
  onToggleRight,
  onCycleHudMode,
  onToggleCleanHud,
  onToggleTour,
  onToggleHistory,
  onCycleLighting,
  onToggleFullscreen,
}) {
  const effectiveHudMode = hudMode || (cleanHud ? 'clean' : 'full')
  const isClean = effectiveHudMode === 'clean'
  const isCinematicHistory = Boolean(historyActive && effectiveHudMode === 'cinematic')
  const LightIcon = lightingMode === 'night' ? Moon : lightingMode === 'dusk' ? Sunset : Sun
  const nextMode = LIGHT_ORDER[(LIGHT_ORDER.indexOf(lightingMode) + 1) % LIGHT_ORDER.length]
  const hudMeta = HUD_MODE_META[effectiveHudMode] || HUD_MODE_META.full
  const handleEyeClick = onCycleHudMode || onToggleCleanHud

  const EyeModeIcon = isClean ? Eye : effectiveHudMode === 'cinematic' && historyActive ? Film : EyeOff

  return (
    <header className={`kw-topbar ${isClean ? 'kw-topbar--minimal' : ''} ${isCinematicHistory ? 'kw-topbar--cinematic' : ''}`}>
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

        {!isClean && !isCinematicHistory && (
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

      {!isClean && (
        <div className="kw-topbar-brand">
          <span className="kw-brand-title">THE KNOWN WORLD</span>
          {zoomMeta && (
            <span className="kw-zoom-pill">
              <Compass size={11} /> L{zoomMeta.level} · {zoomMeta.name}
            </span>
          )}
        </div>
      )}

      <div className="kw-topbar-group kw-topbar-group--right">
        {!isClean && (
          <>
            <button
              type="button"
              className={`kw-icon-btn ${historyActive ? 'active' : ''}`}
              onClick={onToggleHistory}
              aria-label={historyActive ? 'Toggle Historical Timeline expansion' : 'Open Historical Time Machine'}
              title="Historical Time Machine (15 Eras)"
            >
              <Clock size={14} />
              <span className="kw-btn-label">History</span>
            </button>

            {!isCinematicHistory && (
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
            )}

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
          className={`kw-icon-btn kw-hud-mode-btn ${isClean || isCinematicHistory ? 'active' : ''}`}
          data-testid="kw-hud-mode-btn"
          data-hud-mode={effectiveHudMode}
          onClick={handleEyeClick}
          aria-label={historyActive ? hudMeta.aria : isClean ? 'Show HUD controls' : 'Hide HUD for clean view'}
          title={historyActive ? hudMeta.nextTitle : isClean ? 'Show interface' : 'Clean cinematic view'}
        >
          <EyeModeIcon size={15} />
          {historyActive && <span className="kw-btn-label">{hudMeta.label}</span>}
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

        {!isClean && !isCinematicHistory && (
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
