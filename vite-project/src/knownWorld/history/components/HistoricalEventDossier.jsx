import { useRef, useState } from 'react'
import {
  X,
  Compass,
  Shield,
  Users,
  Flame,
  MapPin,
  ScrollText,
  Hammer,
  AlertTriangle,
  Globe,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { getCanonMeta, getLocationCoordsById } from '../historicalTimeline'

export default function HistoricalEventDossier({
  open,
  event,
  worldState = null,
  playing = false,
  isMobile,
  onClose,
  onFlyToScene,
}) {
  const [sheetTall, setSheetTall] = useState(false)
  const dragStartYRef = useRef(null)

  if (!open || !event) return null

  const canon = getCanonMeta(event.canonStatus)
  const loc = getLocationCoordsById(event.locationId)
  const activeConstructions = worldState?.activeConstructions || []
  const activeRuins = worldState?.activeRuins || []
  const stats = worldState?.stats || null
  const localConstructions = activeConstructions.filter(
    (c) => c.id === event.locationId || c.parentId === event.locationId
  )
  const highlightedConstructions =
    localConstructions.length > 0 ? localConstructions : activeConstructions.slice(0, 4)
  const highlightedRuins = activeRuins
    .filter((r) => r.id === event.locationId)
    .concat(activeRuins.filter((r) => r.id !== event.locationId))
    .slice(0, 4)

  const hasMapChanges =
    (event.castleStates?.length || 0) > 0 ||
    highlightedConstructions.length > 0 ||
    highlightedRuins.length > 0 ||
    Boolean(stats)

  // Touch drag handle for mobile bottom sheet: drag up -> expand (62dvh), drag down -> shrink or dismiss!
  const handleTouchStart = (e) => {
    dragStartYRef.current = e.touches?.[0]?.clientY ?? null
  }
  const handleTouchEnd = (e) => {
    const startY = dragStartYRef.current
    dragStartYRef.current = null
    if (startY == null) return
    const endY = e.changedTouches?.[0]?.clientY ?? startY
    const dy = endY - startY
    if (dy > 52) {
      if (sheetTall) setSheetTall(false)
      else onClose?.()
    } else if (dy < -42) {
      setSheetTall(true)
    }
  }

  return (
    <aside
      className={`kw-hist-dossier ${isMobile ? 'kw-hist-dossier--mobile' : ''} ${isMobile && sheetTall ? 'kw-hist-dossier--tall' : ''}`}
      data-testid="kw-hist-dossier"
      aria-label="Historical Event Details"
    >
      {isMobile && (
        <button
          type="button"
          className="kw-hist-sheet-handle"
          onClick={() => setSheetTall((v) => !v)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-label={sheetTall ? 'Reduce Event Details height' : 'Expand Event Details height'}
        >
          <span className="kw-hist-sheet-pill" aria-hidden="true" />
        </button>
      )}

      <div className="kw-hist-panel-head">
        <div>
          <span className="kw-hist-panel-eyebrow">
            ERA {event.era?.index} · {event.era?.title?.toUpperCase()} · {event.date}
          </span>
          <h3>{event.title}</h3>
          {playing && (
            <span className="kw-hist-dossier-live">
              <i className="kw-hist-live-dot is-playing" aria-hidden="true" /> Playback continues while reading
            </span>
          )}
        </div>
        <div className="kw-hist-panel-head-btns">
          {isMobile && (
            <button
              type="button"
              className="kw-hist-icon-btn"
              onClick={() => setSheetTall((v) => !v)}
              aria-label={sheetTall ? 'Compact sheet height' : 'Expand sheet height'}
            >
              {sheetTall ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
            </button>
          )}
          <button
            type="button"
            className="kw-hist-icon-btn"
            data-testid="kw-hist-dossier-close"
            onClick={onClose}
            aria-label="Close Event Details"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="kw-hist-dossier-body">
        <div className="kw-hist-dossier-badges">
          <span
            className="kw-hist-canon-badge"
            style={{ color: canon.color, background: canon.bg, borderColor: canon.border }}
          >
            {canon.label}
          </span>
          {loc && (
            <span className="kw-hist-loc-pill">
              <MapPin size={11} /> {loc.name} · {loc.region}
            </span>
          )}
        </div>

        {/* What Happened */}
        <div className="kw-hist-dossier-section">
          <span className="kw-hist-dossier-label">WHAT HAPPENED</span>
          <p className="kw-hist-dossier-summary">{event.summary}</p>
        </div>

        {/* Why It Happened / Historical Significance */}
        {event.significance && (
          <div className="kw-hist-dossier-box">
            <span>
              <ScrollText size={11} /> WHY IT HAPPENED &amp; SIGNIFICANCE
            </span>
            <p>{event.significance}</p>
          </div>
        )}

        {/* Who Was Involved */}
        {event.characters?.length > 0 && (
          <div className="kw-hist-dossier-meta">
            <span>
              <Users size={11} /> KEY FIGURES INVOLVED
            </span>
            <div className="kw-hist-tags">
              {event.characters.map((c) => (
                <em key={c}>{c}</em>
              ))}
            </div>
          </div>
        )}

        {event.houses?.length > 0 && (
          <div className="kw-hist-dossier-meta">
            <span>
              <Shield size={11} /> HOUSES &amp; FACTIONS
            </span>
            <div className="kw-hist-tags">
              {event.houses.map((h) => (
                <em key={h}>{h}</em>
              ))}
            </div>
          </div>
        )}

        {event.dragons?.length > 0 && (
          <div className="kw-hist-dossier-meta">
            <span>
              <Flame size={11} /> DRAGONS IN THIS SCENE
            </span>
            <div className="kw-hist-tags">
              {event.dragons.map((d) => (
                <em key={d.name}>{d.name}</em>
              ))}
            </div>
          </div>
        )}

        {/* Geographical & Structural Changes Live on the Map */}
        {hasMapChanges && (
          <div className="kw-hist-dossier-meta kw-hist-dossier-mapchanges">
            <span>
              <Globe size={11} /> WHAT IS CHANGING ON THE MAP
            </span>

            {stats && (
              <div className="kw-hist-dossier-stats-row">
                <span>{stats.builtCount} Active Sites</span>
                <span>{stats.activeRoadCount} Roads</span>
                {stats.underConstructionCount > 0 && <span>{stats.underConstructionCount} Rising</span>}
                {stats.ruinCount > 0 && <span>{stats.ruinCount} Ruins</span>}
              </div>
            )}

            {highlightedConstructions.length > 0 && (
              <ul className="kw-hist-changes-list">
                {highlightedConstructions.map((c) => (
                  <li key={`build-${c.id}`}>
                    <Hammer size={11} className="kw-hist-inline-ic" />{' '}
                    <strong>{c.name}:</strong> Under construction ({Math.round((c.constructionProgress || 0.4) * 100)}%)
                  </li>
                ))}
              </ul>
            )}

            {highlightedRuins.length > 0 && (
              <ul className="kw-hist-changes-list">
                {highlightedRuins.map((r) => (
                  <li key={`ruin-${r.id}`}>
                    <AlertTriangle size={11} className="kw-hist-inline-ic kw-hist-inline-ic--warn" />{' '}
                    <strong>{r.name}:</strong> {String(r.state || 'RUINED').replace(/_/g, ' ')}
                  </li>
                ))}
              </ul>
            )}

            {event.castleStates?.length > 0 && (
              <ul className="kw-hist-changes-list">
                {event.castleStates.map((cs) => (
                  <li key={`${cs.locationId}-${cs.label}`}>
                    <strong>{getLocationCoordsById(cs.locationId)?.name || cs.locationId}:</strong> {cs.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <p className="kw-hist-canon-note">{canon.description}</p>

        <button type="button" className="kw-hist-fly-cta" onClick={onFlyToScene}>
          <Compass size={14} />
          <span>Focus Camera on {loc?.name || 'Scene Location'}</span>
        </button>
      </div>
    </aside>
  )
}
