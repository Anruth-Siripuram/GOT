import { useMemo, useState } from 'react'
import { X, Search, Compass, Flame, MapPin } from 'lucide-react'
import {
  HISTORICAL_EVENTS,
  HISTORICAL_TIMELINE_ERAS,
  getCanonMeta,
  getLocationCoordsById,
} from '../historicalTimeline'

export default function HistoricalSceneList({
  open,
  activeEventId,
  isMobile,
  onClose,
  onSelectEvent,
  onSelectAndFly,
}) {
  const [query, setQuery] = useState('')
  const [eraFilter, setEraFilter] = useState('all')

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    return HISTORICAL_TIMELINE_ERAS.filter((era) => eraFilter === 'all' || era.id === eraFilter)
      .map((era) => {
        const events = HISTORICAL_EVENTS.filter((ev) => {
          if (ev.eraId !== era.id) return false
          if (!q) return true
          const hay = [
            ev.title,
            ev.date,
            ev.summary,
            ev.canonStatus,
            ...(ev.characters || []),
            ...(ev.houses || []),
          ]
            .join(' ')
            .toLowerCase()
          return hay.includes(q)
        })
        return { era, events }
      })
      .filter((g) => g.events.length > 0)
  }, [query, eraFilter])

  if (!open) return null

  return (
    <aside
      className={`kw-hist-scenes ${isMobile ? 'kw-hist-scenes--mobile' : ''}`}
      aria-label="Historical Scene List"
    >
      <div className="kw-hist-panel-head">
        <div>
          <span className="kw-hist-panel-eyebrow">CHRONICLE OF WESTEROS</span>
          <h3>Historical Scenes ({HISTORICAL_EVENTS.length})</h3>
        </div>
        <button type="button" className="kw-hist-icon-btn" onClick={onClose} aria-label="Close Scene List">
          <X size={15} />
        </button>
      </div>

      <div className="kw-hist-scenes-tools">
        <div className="kw-hist-search-wrap">
          <Search size={13} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search battle, king, house, dragon..."
            aria-label="Search historical scenes"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={12} />
            </button>
          )}
        </div>

        <select
          className="kw-hist-era-select"
          value={eraFilter}
          onChange={(e) => setEraFilter(e.target.value)}
          aria-label="Filter scenes by era"
        >
          <option value="all">All 15 Historical Eras</option>
          {HISTORICAL_TIMELINE_ERAS.map((era) => (
            <option key={era.id} value={era.id}>
              {String(era.index).padStart(2, '0')}. {era.title}
            </option>
          ))}
        </select>
      </div>

      <div className="kw-hist-scenes-scroll">
        {grouped.length === 0 ? (
          <p className="kw-empty-msg">No historical scenes match &ldquo;{query}&rdquo;.</p>
        ) : (
          grouped.map(({ era, events }) => (
            <div key={era.id} className="kw-hist-era-group">
              <div className="kw-hist-era-group-head" style={{ borderLeftColor: era.accentColor }}>
                <span>
                  ERA {era.index} · {era.period}
                </span>
                <strong>{era.title}</strong>
              </div>

              <div className="kw-hist-scene-items">
                {events.map((ev) => {
                  const isActive = ev.id === activeEventId
                  const canon = getCanonMeta(ev.canonStatus)
                  const loc = getLocationCoordsById(ev.locationId)
                  const hasDragons = (ev.dragons || []).length > 0
                  return (
                    <div
                      key={ev.id}
                      className={`kw-hist-scene-card ${isActive ? 'active' : ''}`}
                    >
                      <button
                        type="button"
                        className="kw-hist-scene-main"
                        onClick={() => onSelectEvent?.(ev.index)}
                      >
                        <div className="kw-hist-scene-top">
                          <span className="kw-hist-scene-date">{ev.date}</span>
                          <span
                            className="kw-hist-canon-dot"
                            style={{ color: canon.color, borderColor: canon.border, background: canon.bg }}
                          >
                            {canon.shortLabel}
                          </span>
                        </div>
                        <strong>{ev.title}</strong>
                        <small>
                          <MapPin size={10} /> {loc?.name || ev.locationId}
                          {hasDragons && (
                            <>
                              {' '}
                              · <Flame size={10} /> {ev.dragons.length} Dragon{ev.dragons.length > 1 ? 's' : ''}
                            </>
                          )}
                        </small>
                      </button>

                      <button
                        type="button"
                        className="kw-hist-scene-fly"
                        onClick={() => onSelectAndFly?.(ev.index)}
                        title={`Activate & Fly to ${loc?.name || 'Scene'}`}
                        aria-label={`Fly to ${ev.title}`}
                      >
                        <Compass size={13} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  )
}
