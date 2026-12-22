import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  FastForward,
  RotateCcw,
  RefreshCw,
  Compass,
  X,
  Waves,
  Route,
  Sparkles,
} from 'lucide-react'
import { TOUR_PACES } from '../data/tourManifest'

const PACE_LIST = Object.values(TOUR_PACES)
const MOBILE_PACE_SHORT = {
  short: 'Fast',
  standard: 'Std',
  extended: 'Ext',
  cinematic: 'Cine',
}

export default function TourControlBar({
  tourState,
  onPause,
  onResume,
  onPrev,
  onNext,
  onSkipChapter,
  onRestartChapter,
  onRestartTour,
  onJumpChapter,
  onSetPace,
  onFreeExplore,
}) {
  if (!tourState || !tourState.active) return null

  // Celebratory Completion Screen when all mapped locations have been visited
  if (tourState.completed) {
    return (
      <div className="kw-tour-complete" role="dialog" aria-modal="false" aria-label="Known World Tour Completed">
        <div className="kw-tour-complete-card">
          <span className="kw-opening-eyebrow">
            <Sparkles size={12} /> COMPLETE CHRONICLE CONCLUDED
          </span>
          <h2>THE KNOWN WORLD — EXPLORED</h2>
          <p>
            You have journeyed across all {tourState.totalStops} mapped strongholds, Free Cities, rivers, ruins, and distant shores from the Lands of Always Winter to Asshai and Ulthos.
          </p>
          <div className="kw-tour-complete-actions">
            <button type="button" className="btn-forged" onClick={onRestartTour}>
              <RefreshCw size={14} /> Restart Complete Tour
            </button>
            <button type="button" className="btn-oath" onClick={onFreeExplore}>
              <Compass size={14} /> Enter Free Exploration
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Guided River or Road Flight HUD
  if (tourState.mode === 'river' || tourState.mode === 'road') {
    const g = tourState.guide
    if (!g) return null
    const isRiver = g.kind === 'river'
    return (
      <div className="kw-tour-bar kw-tour-bar--guide" role="region" aria-label={isRiver ? 'Follow the River Controls' : 'Follow the Road Controls'}>
        <div className="kw-tour-head">
          <div className="kw-tour-titles">
            <span className="kw-tour-eyebrow">
              {isRiver ? <Waves size={11} /> : <Route size={11} />}
              {isRiver ? ' FOLLOW THE RIVERS' : ' FOLLOW THE ROADS'} · STEP {g.step}/{g.totalSteps}
            </span>
            <strong>{g.item.name}</strong>
            <small>
              {isRiver
                ? `${g.item.source} → ${g.item.mouth}`
                : `${g.item.origin} → ${g.item.destination}`}
            </small>
            {(g.item.settlements?.length > 0 || g.item.landmarks?.length > 0) && (
              <small className="kw-tour-meta-line">
                {isRiver ? 'Passes: ' : 'Landmarks: '}
                {(g.item.settlements || g.item.landmarks).join(' · ')}
              </small>
            )}
          </div>
          <div className="kw-tour-actions">
            <button
              type="button"
              className="kw-tour-btn kw-tour-btn--primary"
              onClick={tourState.paused ? onResume : onPause}
              title={tourState.paused ? 'Resume Flight' : 'Pause Flight'}
            >
              {tourState.paused ? <Play size={14} /> : <Pause size={14} />}
              <span>{tourState.paused ? 'Resume' : 'Pause'}</span>
            </button>
            <button type="button" className="kw-tour-btn" onClick={onFreeExplore} title="Switch to Free Exploration">
              <Compass size={14} />
              <span>Free Explore</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Complete 9-Chapter 79-Location Cinematic World Tour Director Bar
  const loc = tourState.location
  const chapter = tourState.chapter

  return (
    <div className="kw-tour-bar" role="region" aria-label="Complete Known World Cinematic Tour Controls">
      <div className="kw-tour-head">
        <div className="kw-tour-titles">
          <span className="kw-tour-eyebrow">
            CHAPTER {chapter?.numeral} · {chapter?.title?.toUpperCase()}
            {tourState.paused ? ' · PAUSED (MANUAL CONTROL)' : ''}
          </span>
          <div className="kw-tour-loc-line">
            <strong>{loc?.name}</strong>
            <span>
              {tourState.currentIndex + 1} / {tourState.totalStops} ({tourState.percent}%)
            </span>
          </div>
          <small>
            {loc?.region} · {loc?.house}
          </small>
        </div>

        <button
          type="button"
          className="kw-tour-close"
          onClick={onFreeExplore}
          aria-label="Exit tour and enter free exploration"
          title="Exit Tour (Free Exploration)"
        >
          <X size={15} />
        </button>
      </div>

      {/* Progress Track */}
      <div className="kw-tour-progress" aria-hidden="true">
        <div className="kw-tour-progress-fill" style={{ width: `${tourState.percent}%` }} />
      </div>

      {/* Main Transport + Chapter + Pace Controls */}
      <div className="kw-tour-controls">
        <div className="kw-tour-transport">
          <button type="button" className="kw-tour-btn" onClick={onPrev} title="Previous Location" aria-label="Previous location">
            <SkipBack size={13} />
          </button>
          <button
            type="button"
            className="kw-tour-btn kw-tour-btn--primary"
            onClick={tourState.paused ? onResume : onPause}
            title={tourState.paused ? 'Resume Tour' : 'Pause Tour'}
          >
            {tourState.paused ? <Play size={13} /> : <Pause size={13} />}
            <span>{tourState.paused ? 'Resume' : 'Pause'}</span>
          </button>
          <button type="button" className="kw-tour-btn" onClick={onNext} title="Next Location" aria-label="Next location">
            <SkipForward size={13} />
          </button>
          <button type="button" className="kw-tour-btn" onClick={onSkipChapter} title="Skip to Next Chapter">
            <FastForward size={13} />
            <span className="kw-hide-xs">Next Ch.</span>
          </button>
          <button type="button" className="kw-tour-btn" onClick={onRestartChapter} title="Restart Current Chapter">
            <RotateCcw size={13} />
          </button>
          <button type="button" className="kw-tour-btn" onClick={onRestartTour} title="Restart Full Tour">
            <RefreshCw size={13} />
          </button>
        </div>

        <div className="kw-tour-meta-controls">
          <select
            className="kw-tour-select"
            value={chapter?.id || 1}
            onChange={(e) => onJumpChapter(Number(e.target.value))}
            aria-label="Jump to Tour Chapter"
          >
            {(tourState.chapters || []).map((c) => (
              <option key={c.id} value={c.id}>
                Ch. {c.numeral}: {c.title}
              </option>
            ))}
          </select>

          <div className="kw-pace-group" role="group" aria-label="Tour Duration Pace">
            {PACE_LIST.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`kw-pace-btn ${tourState.paceId === p.id ? 'active' : ''}`}
                onClick={() => onSetPace(p.id)}
                title={`${p.label} Tour Pace`}
                aria-label={`${p.label} tour pace`}
              >
                <span className="kw-pace-full">{p.label}</span>
                <span className="kw-pace-short" aria-hidden="true">
                  {MOBILE_PACE_SHORT[p.id] || p.label}
                </span>
              </button>
            ))}
          </div>

          <button type="button" className="kw-tour-btn kw-tour-free-btn" onClick={onFreeExplore} title="Take Full Manual Camera Control">
            <Compass size={13} />
            <span>Free</span>
          </button>
        </div>
      </div>
    </div>
  )
}
