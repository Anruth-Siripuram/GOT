import { useEffect, useRef, useState } from 'react'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Compass,
  Clock,
  List,
  BookOpen,
  Info,
  ChevronDown,
  ChevronUp,
  Film,
  Sliders,
  Navigation,
} from 'lucide-react'
import {
  HISTORICAL_EVENTS,
  HISTORICAL_TIMELINE_ERAS,
  getCanonMeta,
  getLocationCoordsById,
} from '../historicalTimeline'
import { DEFAULT_TOUR_SETTINGS } from '../engine/HistoricalTimeMachineEngine'
import { QUALITY_PROFILE_OPTIONS } from '../../engine/deviceCapabilities'

const SPEED_OPTIONS = [0.5, 1, 2]

const DURATION_OPTIONS = [
  { label: 'Fast', value: 0.75 },
  { label: 'Standard', value: 1 },
  { label: 'Documentary', value: 1.35 },
]

const ORBIT_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: 'Subtle', value: 0.5 },
  { label: 'Cinematic', value: 1 },
]

export default function HistoricalTimeline({
  historyState,
  hudMode = 'full',
  qualityMode = 'auto',
  expanded,
  scenesOpen,
  dossierOpen,
  legendOpen,
  isMobile,
  hideLauncher = false,
  tourActive,
  onToggleExpanded,
  onEnableHistory,
  onStartCinematicTour,
  onResumeCinematicTour,
  onDisableHistory,
  onSelectEra,
  onSelectEventIndex,
  onTogglePlay,
  onPrevEvent,
  onNextEvent,
  onChangeSpeed,
  onChangeQuality,
  onUpdateSettings,
  onChangeMode,
  onFlyToScene,
  onToggleScenes,
  onToggleDossier,
  onToggleLegend,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const eraRailRef = useRef(null)

  const eraId = historyState?.eraId || HISTORICAL_TIMELINE_ERAS[0].id

  useEffect(() => {
    if (!expanded || !eraRailRef.current) return
    const activeChip = eraRailRef.current.querySelector('.kw-hist-era-chip.active')
    activeChip?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [eraId, expanded])

  if (tourActive || hudMode === 'clean') return null

  const active = Boolean(historyState?.active)
  const ev = historyState?.currentEvent || HISTORICAL_EVENTS[0]
  const nextEv = historyState?.nextEvent || null
  const eventIndex = historyState?.eventIndex ?? 0
  const totalEvents = HISTORICAL_EVENTS.length
  const playing = Boolean(historyState?.playing)
  const mode = historyState?.mode || 'explore'
  const cameraSuspended = Boolean(historyState?.cameraSuspended)
  const settings = historyState?.settings || DEFAULT_TOUR_SETTINGS
  const speed = settings.speed || 1
  const scenePct = Math.round((historyState?.sceneProgress || 0) * 100)
  const worldStats = historyState?.worldState?.stats || null
  const canonMeta = getCanonMeta(ev.canonStatus)
  const loc = getLocationCoordsById(ev.locationId)
  const shortDate = String(ev.date || '').replace(/\s*\([^)]*\)/g, '').trim()

  // 1) When Historical Mode is NOT active yet: compact non-intrusive bottom launcher pill
  //    (Hidden cleanly on mobile while a Citadel Dossier or Atlas bottom sheet is open!)
  if (!active && !expanded) {
    if (hideLauncher) return null
    return (
      <div className={`kw-hist-launcher ${isMobile ? 'kw-hist-launcher--mobile' : ''}`}>
        <button
          type="button"
          className="kw-hist-pill"
          onClick={() => {
            onEnableHistory?.()
            onToggleExpanded?.(true)
          }}
          aria-label="Open Historical Time Machine Timeline"
        >
          <Clock size={14} />
          <span className="kw-hist-pill-text">Historical Time Machine · 15 Eras</span>
          <ChevronUp size={14} />
        </button>

        {!isMobile && (
          <button
            type="button"
            className="kw-hist-pill kw-hist-pill--tour"
            onClick={() => {
              onStartCinematicTour?.()
            }}
            aria-label="Start Cinematic Historical Tour"
            title="Launch Autonomous 3D Cinematic Historical Camera Tour"
          >
            <Film size={13} />
            <span>Cinematic Historical Tour</span>
          </button>
        )}
      </div>
    )
  }

  // 2) When Historical Mode IS active and Timeline is collapsed (default in Cinematic HUD):
  //    Mobile uses an ultra-clean 5-control floating dock (Prev, Play/Pause, Next, Progress, Expand)
  //    so controls never crowd narrow screens; full scenes/reset/era/speed/mode live in Expanded Mode!
  if (!expanded) {
    return (
      <section
        className={`kw-hist-compact-bar ${isMobile ? 'kw-hist-compact-bar--mobile' : ''} ${hudMode === 'cinematic' ? 'kw-hist-compact-bar--cinematic' : ''}`}
        data-testid="kw-hist-compact-bar"
        aria-label="Compact Historical Playback Bar"
      >
        <div className="kw-hist-compact-transport">
          <button
            type="button"
            className="kw-hist-icon-btn"
            onClick={onPrevEvent}
            aria-label="Previous Historical Event"
            title="Previous Event"
          >
            <SkipBack size={13} />
          </button>

          <button
            type="button"
            className={`kw-hist-btn kw-hist-btn--play ${playing ? 'active' : ''}`}
            data-testid="kw-hist-play-btn"
            onClick={onTogglePlay}
            aria-label={playing ? 'Pause Historical Playback' : 'Play Historical Timeline'}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {!isMobile && <span>{playing ? 'Pause' : 'Play'}</span>}
          </button>

          <button
            type="button"
            className="kw-hist-icon-btn"
            onClick={onNextEvent}
            aria-label="Next Historical Event"
            title="Next Event"
          >
            <SkipForward size={13} />
          </button>
        </div>

        <div className="kw-hist-compact-mid">
          <div className="kw-hist-compact-meta">
            <span className="kw-hist-compact-date">{isMobile ? shortDate : ev.date}</span>
            {!isMobile && (
              <>
                <span className="kw-hist-compact-sep">·</span>
                <span className="kw-hist-compact-era-name">{ev.era?.shortLabel || ev.era?.title}</span>
              </>
            )}
            <span className="kw-hist-compact-count">
              {eventIndex + 1}/{totalEvents}
            </span>
          </div>
          {isMobile ? (
            <div className="kw-hist-compact-prog-rail" aria-hidden="true">
              <span style={{ width: `${Math.max(4, Math.round(((eventIndex + (historyState?.sceneProgress || 0)) / totalEvents) * 100))}%` }} />
            </div>
          ) : (
            <div className="kw-hist-compact-scrub-wrap">
              <input
                type="range"
                className="kw-hist-scrubber"
                min={0}
                max={totalEvents - 1}
                step={1}
                value={eventIndex}
                onChange={(e) => onSelectEventIndex?.(Number(e.target.value))}
                aria-label="Scrub historical timeline"
              />
              <div className="kw-hist-compact-scene-fill" style={{ width: `${scenePct}%` }} aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="kw-hist-compact-actions">
          {!isMobile && (
            <button
              type="button"
              className={`kw-hist-icon-btn ${scenesOpen ? 'active' : ''}`}
              onClick={onToggleScenes}
              aria-label="Open Historical Scene List"
              title="Browse all 81 Historical Scenes"
            >
              <List size={13} />
            </button>
          )}

          <button
            type="button"
            className="kw-hist-btn kw-hist-compact-expand"
            data-testid="kw-hist-expand-btn"
            onClick={() => onToggleExpanded?.(true)}
            aria-label="Expand Full 15-Era Timeline"
            title="Expand Full 15-Era Timeline"
          >
            <ChevronUp size={14} />
            <span className="kw-hist-hide-xs">Timeline</span>
          </button>

          {!isMobile && (
            <button
              type="button"
              className="kw-hist-icon-btn kw-hist-btn--reset"
              onClick={() => {
                onDisableHistory?.()
                onToggleExpanded?.(false)
              }}
              aria-label="Reset to Present Default Map"
              title="Exit Historical Mode & Reset to Present Default Map"
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      </section>
    )
  }

  // 3) Expanded Full 15-Era Historical Timeline Dock (Full Historical HUD or user-expanded)
  return (
    <section
      className={`kw-hist-bar ${isMobile ? 'kw-hist-bar--mobile' : ''}`}
      data-testid="kw-hist-expanded-bar"
      aria-label="Historical Time Machine Interactive Timeline"
    >
      {/* Inline Camera Tour Settings Popover */}
      {settingsOpen && (
        <div className="kw-hist-settings-pop" role="dialog" aria-label="Cinematic Historical Tour Settings">
          <div className="kw-hist-settings-row">
            <span>Scene Duration</span>
            <div className="kw-hist-seg">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`kw-hist-seg-btn ${settings.sceneDurationScale === opt.value ? 'active' : ''}`}
                  onClick={() => onUpdateSettings?.({ sceneDurationScale: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="kw-hist-settings-row">
            <span>Cinematic Orbit</span>
            <div className="kw-hist-seg">
              {ORBIT_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`kw-hist-seg-btn ${settings.orbitIntensity === opt.value ? 'active' : ''}`}
                  onClick={() => onUpdateSettings?.({ orbitIntensity: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="kw-hist-settings-row">
            <span>Camera Motion</span>
            <div className="kw-hist-seg">
              <button
                type="button"
                className={`kw-hist-seg-btn ${settings.cameraIntensity <= 0.6 ? 'active' : ''}`}
                onClick={() => onUpdateSettings?.({ cameraIntensity: 0.5 })}
              >
                Calm
              </button>
              <button
                type="button"
                className={`kw-hist-seg-btn ${settings.cameraIntensity > 0.6 ? 'active' : ''}`}
                onClick={() => onUpdateSettings?.({ cameraIntensity: 1 })}
              >
                Dynamic
              </button>
            </div>
          </div>

          <div className="kw-hist-settings-row">
            <span>Auto Transitions</span>
            <button
              type="button"
              className={`kw-hist-btn ${settings.autoTransitions ? 'active' : ''}`}
              onClick={() => onUpdateSettings?.({ autoTransitions: !settings.autoTransitions })}
            >
              {settings.autoTransitions ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {onChangeQuality && (
            <div className="kw-hist-settings-row">
              <span>Graphics</span>
              <div className="kw-hist-seg">
                {QUALITY_PROFILE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`kw-hist-seg-btn ${qualityMode === opt.id ? 'active' : ''}`}
                    onClick={() => onChangeQuality(opt.id)}
                    title={opt.desc}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Row 1: Current Historical Event Summary + Quick Utility Toggles */}
      <div className="kw-hist-head">
        <div className="kw-hist-title-block">
          <div className="kw-hist-meta-row">
            <span className="kw-hist-era-tag">
              ERA {ev.era?.index || 1}/15 · {ev.era?.title?.toUpperCase()}
            </span>
            <span className="kw-hist-date">{ev.date}</span>
            <span
              className="kw-hist-canon-badge"
              style={{
                color: canonMeta.color,
                background: canonMeta.bg,
                borderColor: canonMeta.border,
              }}
              title={canonMeta.description}
            >
              {canonMeta.label}
            </span>
            {worldStats && !isMobile && (
              <span
                className="kw-hist-world-stats"
                title="Live evolving 3D world state at this historical date (reverts cleanly on reverse scrub)"
              >
                {worldStats.builtCount} Sites · {worldStats.activeRoadCount} Roads
                {worldStats.underConstructionCount > 0 ? ` · ${worldStats.underConstructionCount} Rising` : ''}
                {worldStats.ruinCount > 0 ? ` · ${worldStats.ruinCount} Ruins` : ''}
              </span>
            )}
          </div>
          <div className="kw-hist-event-line">
            <strong>{ev.title}</strong>
            {loc && <span className="kw-hist-loc-tag">· {loc.name}</span>}
            {nextEv && !isMobile && (
              <span className="kw-hist-next-inline">Next → {nextEv.title}</span>
            )}
          </div>
        </div>

        <div className="kw-hist-head-actions">
          {mode === 'cinematic-tour' && cameraSuspended ? (
            <button
              type="button"
              className="kw-hist-btn kw-hist-btn--gold"
              onClick={onResumeCinematicTour}
              title="Resume automatic cinematic camera following historical scenes"
            >
              <Film size={13} />
              <span>Resume Tour</span>
            </button>
          ) : (
            <button
              type="button"
              className="kw-hist-btn kw-hist-btn--gold"
              onClick={onFlyToScene}
              title="Smoothly fly camera to this event's location and play its choreography"
            >
              <Compass size={13} />
              <span>Fly to Scene</span>
            </button>
          )}

          <button
            type="button"
            className={`kw-hist-btn ${scenesOpen ? 'active' : ''}`}
            onClick={onToggleScenes}
            aria-expanded={scenesOpen}
            title="Open full era-grouped Historical Scene List"
          >
            <List size={13} />
            <span>Scenes ({totalEvents})</span>
          </button>

          <button
            type="button"
            className={`kw-hist-btn ${dossierOpen ? 'active' : ''}`}
            onClick={onToggleDossier}
            aria-expanded={dossierOpen}
            title="Toggle Historical Event Details"
          >
            <BookOpen size={13} />
            <span className="kw-hist-hide-xs">Details</span>
          </button>

          <button
            type="button"
            className={`kw-hist-btn ${legendOpen ? 'active' : ''}`}
            onClick={onToggleLegend}
            aria-expanded={legendOpen}
            title="Toggle Map Legend"
          >
            <Info size={13} />
            <span className="kw-hist-hide-sm">Legend</span>
          </button>

          <button
            type="button"
            className={`kw-hist-icon-btn ${settingsOpen ? 'active' : ''}`}
            onClick={() => setSettingsOpen((v) => !v)}
            aria-label="Tour Camera Settings"
            title="Camera Tour Speed, Duration, Orbit & Auto-Transition Settings"
          >
            <Sliders size={13} />
          </button>

          <button
            type="button"
            className="kw-hist-icon-btn"
            data-testid="kw-hist-collapse-btn"
            onClick={() => {
              setSettingsOpen(false)
              onToggleExpanded?.(false)
            }}
            aria-label="Collapse Timeline to Compact Bar"
            title="Collapse to Compact Playback Bar"
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      {/* Live Scene Choreography Progress Line */}
      <div className="kw-hist-scene-progress-track" aria-hidden="true">
        <div className="kw-hist-scene-progress-fill" style={{ width: `${scenePct}%` }} />
      </div>

      {/* Row 2: Horizontal 15-Era Selector Rail */}
      <div ref={eraRailRef} className="kw-hist-era-rail" role="tablist" aria-label="15 Historical Eras of Westeros">
        {HISTORICAL_TIMELINE_ERAS.map((era) => {
          const isCurrent = era.id === eraId
          return (
            <button
              key={era.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`kw-hist-era-chip ${isCurrent ? 'active' : ''}`}
              style={{ '--era-accent': era.accentColor }}
              onClick={() => onSelectEra?.(era.id)}
              title={`${era.title} (${era.period})`}
            >
              <span className="kw-hist-era-num">{String(era.index).padStart(2, '0')}</span>
              <span>{era.shortLabel}</span>
            </button>
          )
        })}
      </div>

      {/* Row 3: Interactive Event Scrubber + 3 Interaction Modes + Transport */}
      <div className="kw-hist-controls-row">
        <div className="kw-hist-transport">
          <button
            type="button"
            className="kw-hist-icon-btn"
            onClick={onPrevEvent}
            aria-label="Previous Historical Event"
            title="Previous Event"
          >
            <SkipBack size={14} />
          </button>

          <button
            type="button"
            className={`kw-hist-btn kw-hist-btn--play ${playing ? 'active' : ''}`}
            data-testid="kw-hist-play-btn"
            onClick={onTogglePlay}
            aria-label={playing ? 'Pause Historical Playback' : 'Play Historical Timeline'}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="kw-hist-icon-btn"
            onClick={onNextEvent}
            aria-label="Next Historical Event"
            title="Next Event"
          >
            <SkipForward size={14} />
          </button>
        </div>

        <div className="kw-hist-scrubber-wrap">
          <input
            type="range"
            className="kw-hist-scrubber"
            min={0}
            max={totalEvents - 1}
            step={1}
            value={eventIndex}
            onChange={(e) => onSelectEventIndex?.(Number(e.target.value))}
            aria-label="Scrub through historical events"
          />
          <span className="kw-hist-counter">
            {eventIndex + 1} / {totalEvents}
          </span>
        </div>

        <div className="kw-hist-right-controls">
          <div className="kw-hist-seg" role="group" aria-label="Historical Exploration Mode">
            <button
              type="button"
              className={`kw-hist-seg-btn ${mode === 'cinematic-tour' ? 'active' : ''}`}
              onClick={() => onChangeMode?.('cinematic-tour')}
              title="Cinematic Historical Tour — camera automatically flies, hovers, orbits and transitions across every scene"
            >
              <Film size={10} /> Cinematic Tour
            </button>
            <button
              type="button"
              className={`kw-hist-seg-btn ${mode === 'explore' ? 'active' : ''}`}
              onClick={() => onChangeMode?.('explore')}
              title="Historical Free Exploration — map shows era state with zero automated camera movement"
            >
              Free Explore
            </button>
            <button
              type="button"
              className={`kw-hist-seg-btn ${mode === 'manual' ? 'active' : ''}`}
              onClick={() => onChangeMode?.('manual')}
              title="Manual Scene Tour — select scenes and click Fly to Scene to play choreography on demand"
            >
              <Navigation size={10} /> Manual
            </button>
          </div>

          <div className="kw-hist-seg" role="group" aria-label="Playback Speed">
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                className={`kw-hist-seg-btn ${speed === sp ? 'active' : ''}`}
                onClick={() => onChangeSpeed?.(sp)}
              >
                {sp}×
              </button>
            ))}
          </div>

          <button
            type="button"
            className="kw-hist-btn kw-hist-btn--reset"
            onClick={() => {
              setSettingsOpen(false)
              onDisableHistory?.()
              onToggleExpanded?.(false)
            }}
            title="Reset to Present Default 3D Map"
          >
            <RotateCcw size={12} />
            <span className="kw-hist-hide-sm">Reset Map</span>
          </button>
        </div>
      </div>
    </section>
  )
}
