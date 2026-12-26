import { BookOpen, Compass, Eye, Film, MapPin, Play, X } from 'lucide-react'
import { getCanonMeta, getLocationCoordsById } from '../historicalTimeline'
import { SCENE_PHASES } from '../engine/HistoricalTimeMachineEngine'

function resolveSimulationPhaseLabel(ev, phase, activeConstructionHere) {
  const isDoom = ev?.id?.startsWith('doom-')
  if (isDoom) {
    if (phase === SCENE_PHASES.CAMERA_APPROACH || phase === SCENE_PHASES.SCENE_INTRODUCTION) {
      return 'CATACLYSM APPROACHING'
    }
    if (phase === SCENE_PHASES.ANIMATION_RUNNING) {
      return ev.id === 'doom-fourteen-flames-erupt' || ev.id === 'doom-destruction-valyria'
        ? 'FOURTEEN FLAMES ERUPTING'
        : 'VALYRIAN CATACLYSM ACTIVE'
    }
    if (phase === SCENE_PHASES.CAMERA_HOLD || phase === SCENE_PHASES.SCENE_CONCLUSION) {
      return 'AFTERMATH — THE SMOKING SEA'
    }
  }
  if (activeConstructionHere && phase === SCENE_PHASES.ANIMATION_RUNNING) {
    return 'CONSTRUCTION IN PROGRESS'
  }
  const defaults = {
    [SCENE_PHASES.PREPARING]: 'PREPARING CHRONICLE',
    [SCENE_PHASES.CAMERA_APPROACH]: 'APPROACHING LOCATION',
    [SCENE_PHASES.SCENE_INTRODUCTION]: 'ENTERING SCENE',
    [SCENE_PHASES.ANIMATION_RUNNING]: 'SIMULATION ACTIVE',
    [SCENE_PHASES.CAMERA_HOLD]: 'OBSERVING AFTERMATH',
    [SCENE_PHASES.SCENE_CONCLUSION]: 'CONCLUDING SCENE',
    [SCENE_PHASES.TRANSITIONING]: 'ADVANCING TIMELINE',
    [SCENE_PHASES.COMPLETED]: 'CHRONICLE COMPLETE',
  }
  return defaults[phase] || 'HISTORICAL SIMULATION'
}

export default function HistoricalTitleCard({
  historyState,
  hudMode = 'cinematic',
  dossierOpen = false,
  isMobile,
  tourActive,
  onResumeCinematicTour,
  onToggleDossier,
  onRestoreHud,
}) {
  if (tourActive || !historyState?.active || !historyState?.currentEvent) return null

  const ev = historyState.currentEvent
  const nextEv = historyState.nextEvent
  const phase = historyState.phase
  const mode = historyState.mode
  const playing = Boolean(historyState.playing)
  const cameraSuspended = Boolean(historyState.cameraSuspended)
  const canonMeta = getCanonMeta(ev.canonStatus)
  const loc = getLocationCoordsById(ev.locationId)
  const pct = Math.round((historyState.sceneProgress || 0) * 100)
  const worldState = historyState.worldState || null
  const primaryStructureState = worldState?.structures?.[ev.locationId] || null
  const activeConstructionHere =
    worldState?.activeConstructions?.find((c) => c.id === ev.locationId || c.parentId === ev.locationId) || null

  const statusTag = activeConstructionHere
    ? `UNDER CONSTRUCTION (${Math.round((activeConstructionHere.constructionProgress || 0.4) * 100)}%) · ${activeConstructionHere.name}`
    : primaryStructureState && primaryStructureState.state !== 'COMPLETED' && primaryStructureState.state !== 'NOT_YET_BUILT'
      ? `STATE: ${primaryStructureState.state.replace(/_/g, ' ')}`
      : null

  const shortLocation = loc ? loc.name : ev.locationId.replace(/-/g, ' ')
  const locationLine = loc
    ? `${loc.name}${loc.region ? ` · ${loc.region}` : ''}`
    : shortLocation

  const phaseLabel = resolveSimulationPhaseLabel(ev, phase, activeConstructionHere)
  const shortEra = (ev.era?.shortLabel || ev.era?.title || '').toUpperCase()

  // Mode 3: Clean Cinematic View — preserve minimal corner caption + subtle Restore HUD pill
  if (hudMode === 'clean') {
    return (
      <div
        className={`kw-hist-corner-wrap kw-hist-corner-wrap--clean ${isMobile ? 'kw-hist-corner-wrap--mobile' : ''}`}
        aria-live="polite"
      >
        <div
          className={`kw-hist-caption kw-hist-caption--clean ${isMobile ? 'kw-hist-caption--m-clean' : ''}`}
          data-testid="kw-hist-caption"
          data-lifecycle-state="clean"
          key={ev.id}
        >
          {isMobile ? (
            <div className="kw-hist-m-row">
              <div className="kw-hist-m-main">
                <div className="kw-hist-m-meta">
                  <span className={`kw-hist-live-dot ${playing ? 'is-playing' : ''}`} aria-hidden="true" />
                  <span className="kw-hist-caption-era">{shortEra}</span>
                  <span className="kw-hist-caption-sep">·</span>
                  <span className="kw-hist-caption-date">{ev.date}</span>
                </div>
                <h2 className="kw-hist-m-title">{ev.title}</h2>
              </div>
              <button
                type="button"
                className="kw-hist-restore-pill"
                data-testid="kw-restore-hud-btn"
                onClick={onRestoreHud}
                title="Restore Cinematic HUD without interrupting playback"
              >
                <Eye size={12} /> <span>HUD</span>
              </button>
            </div>
          ) : (
            <>
              <div className="kw-hist-caption-eyebrow">
                <span className="kw-hist-caption-era">{ev.era?.title?.toUpperCase()}</span>
                <span className="kw-hist-caption-sep">·</span>
                <span className="kw-hist-caption-date">{ev.date}</span>
                <span className={`kw-hist-live-dot ${playing ? 'is-playing' : ''}`} aria-hidden="true" />
              </div>
              <h2 className="kw-hist-caption-title">{ev.title}</h2>
              <div className="kw-hist-caption-clean-foot">
                <span className="kw-hist-caption-loc">
                  <MapPin size={10} /> {locationLine}
                </span>
                <button
                  type="button"
                  className="kw-hist-restore-pill"
                  data-testid="kw-restore-hud-btn"
                  onClick={onRestoreHud}
                  title="Restore Cinematic HUD without interrupting playback"
                >
                  <Eye size={11} /> Restore HUD
                </button>
              </div>
            </>
          )}
          <div className="kw-hist-caption-progress" aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    )
  }

  // Dedicated Ultra-Compact Lifecycle-Aware Mobile Floating Event Caption (<= 8-15% of viewport!)
  // - CAMERA_APPROACH / SCENE_INTRODUCTION / CAMERA_HOLD / TRANSITIONING: sleek compact floating caption
  // - ANIMATION_RUNNING: collapses smoothly to a whisper-thin single-row floating pill so 85-90% of screen is pure 3D map!
  if (isMobile) {
    const isMinimalActive =
      playing &&
      !dossierOpen &&
      phase === SCENE_PHASES.ANIMATION_RUNNING

    return (
      <div className="kw-hist-corner-wrap kw-hist-corner-wrap--mobile" aria-live="polite">
        <article
          className={`kw-hist-caption kw-hist-caption--mobile ${isMinimalActive ? 'kw-hist-caption--m-minimal' : ''}`}
          data-testid="kw-hist-caption"
          data-lifecycle-state={isMinimalActive ? 'minimal' : 'compact'}
          key={ev.id}
        >
          <div className="kw-hist-m-row">
            <div className="kw-hist-m-main">
              {isMinimalActive ? (
                <>
                  <h2 className="kw-hist-m-title kw-hist-m-title--single">{ev.title}</h2>
                  <div className="kw-hist-m-meta">
                    <span className="kw-hist-live-dot is-playing" aria-hidden="true" />
                    <span className="kw-hist-caption-date">{ev.date}</span>
                    <span className="kw-hist-caption-sep">·</span>
                    <span className="kw-hist-m-loc">{shortLocation}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="kw-hist-m-meta">
                    <span className="kw-hist-caption-era">{shortEra}</span>
                    <span className="kw-hist-caption-sep">·</span>
                    <span className="kw-hist-caption-date">{ev.date}</span>
                  </div>
                  <h2 className="kw-hist-m-title">{ev.title}</h2>
                  <div className="kw-hist-m-sub">
                    <MapPin size={10} />
                    <span className="kw-hist-m-loc">{shortLocation}</span>
                    <span className="kw-hist-caption-sep">·</span>
                    <span className="kw-hist-m-live">
                      <i className={`kw-hist-live-dot ${playing ? 'is-playing' : ''}`} aria-hidden="true" />
                      {playing ? 'LIVE' : 'PAUSED'}
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              className={`kw-hist-m-details-btn ${dossierOpen ? 'active' : ''}`}
              data-testid="kw-event-details-btn"
              aria-expanded={dossierOpen}
              aria-label={dossierOpen ? 'Close Event Details' : 'Open Event Details'}
              onClick={onToggleDossier}
            >
              {dossierOpen ? <X size={13} /> : <BookOpen size={13} />}
              <span>{dossierOpen ? 'Close' : 'Details'}</span>
            </button>
          </div>

          <div className="kw-hist-caption-progress" aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </div>
        </article>

        {mode === 'cinematic-tour' && cameraSuspended && (
          <div className="kw-hist-resume-banner kw-hist-resume-banner--mobile" role="status">
            <span className="kw-hist-resume-note">
              <Compass size={11} /> Free Camera
            </span>
            <button
              type="button"
              className="kw-hist-resume-btn"
              onClick={onResumeCinematicTour}
            >
              <Play size={10} /> Resume Tour
            </button>
          </div>
        )}
      </div>
    )
  }

  // Desktop & Tablet Corner Caption (preserved rich documentary style, never covering center!)
  const isIntroBeat =
    mode === 'cinematic-tour' &&
    !cameraSuspended &&
    (phase === SCENE_PHASES.CAMERA_APPROACH || phase === SCENE_PHASES.SCENE_INTRODUCTION)

  return (
    <div className="kw-hist-corner-wrap" aria-live="polite">
      <article
        className={`kw-hist-caption ${isIntroBeat ? 'kw-hist-caption--intro' : ''}`}
        data-testid="kw-hist-caption"
        data-lifecycle-state={isIntroBeat ? 'intro' : 'steady'}
        key={ev.id}
      >
        <div className="kw-hist-caption-eyebrow">
          <span className="kw-hist-caption-era">{ev.era?.title?.toUpperCase()}</span>
          <span className="kw-hist-caption-sep">·</span>
          <span className="kw-hist-caption-date">{ev.date}</span>
          <span
            className="kw-hist-canon-mini"
            style={{
              color: canonMeta.color,
              borderColor: canonMeta.border,
              background: canonMeta.bg,
            }}
            title={canonMeta.description}
          >
            {canonMeta.label}
          </span>
        </div>

        <h2 className="kw-hist-caption-title">{ev.title}</h2>

        <div className="kw-hist-caption-subrow">
          <span className="kw-hist-caption-loc">
            <MapPin size={10} /> {locationLine}
          </span>
        </div>

        <div className="kw-hist-caption-phase-row">
          <span className="kw-hist-caption-phase">
            <Film size={10} /> PHASE: {phaseLabel}
          </span>
          {playing && (
            <span className="kw-hist-live-tag" title="Historical timeline playback active">
              <i className="kw-hist-live-dot is-playing" aria-hidden="true" /> LIVE
            </span>
          )}
        </div>

        {statusTag && (
          <div className="kw-hist-caption-state">{statusTag}</div>
        )}

        {isIntroBeat && ev.summary && (
          <p className="kw-hist-caption-hook">{ev.summary}</p>
        )}

        <div className="kw-hist-caption-actions">
          <button
            type="button"
            className={`kw-hist-details-btn ${dossierOpen ? 'active' : ''}`}
            data-testid="kw-event-details-btn"
            aria-expanded={dossierOpen}
            onClick={onToggleDossier}
            title="Open expandable Historical Event Details without pausing playback"
          >
            <BookOpen size={11} />
            <span>{dossierOpen ? 'Hide Details' : 'Event Details'}</span>
          </button>

          {nextEv && (
            <span className="kw-hist-caption-next" title={`Next scene: ${nextEv.title}`}>
              Next: {nextEv.title}
            </span>
          )}
        </div>

        <div className="kw-hist-caption-progress" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
      </article>

      {mode === 'cinematic-tour' && cameraSuspended && (
        <div className="kw-hist-resume-banner kw-hist-resume-banner--corner" role="status">
          <span className="kw-hist-resume-note">
            <Compass size={12} /> Free Camera · Playing
          </span>
          <button
            type="button"
            className="kw-hist-resume-btn"
            onClick={onResumeCinematicTour}
          >
            <Play size={11} /> Resume Tour
          </button>
        </div>
      )}
    </div>
  )
}
