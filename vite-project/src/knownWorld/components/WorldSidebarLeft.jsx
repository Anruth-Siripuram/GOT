import { useMemo, useState } from 'react'
import { Search, X, Globe, MapPin, Compass, Eye, Sparkles, Play, Waves, Route, ChevronUp, ChevronDown, CornerDownRight } from 'lucide-react'
import { WORLD_CONTINENTS, WORLD_REGIONS, WORLD_RIVERS, WORLD_ROADS } from '../data/knownWorldGeography'
import { KNOWN_WORLD_LOCATIONS, TOP_LEVEL_LOCATIONS, getLocationById } from '../data/knownWorldLocations'

export default function WorldSidebarLeft({
  open,
  selectedId,
  discoveredIds,
  tourActive,
  isMobile,
  sheetExpanded,
  onToggleSheetExpand,
  onClose,
  onSelectContinent,
  onSelectRegion,
  onSelectLocation,
  onFollowRiver,
  onFollowRoad,
  onStartFullTour,
  onFreeExplore,
}) {
  const [query, setQuery] = useState('')
  const [section, setSection] = useState('landmarks')

  const secrets = useMemo(
    () => KNOWN_WORLD_LOCATIONS.filter((l) => l.secret),
    []
  )

  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) {
      return KNOWN_WORLD_LOCATIONS.filter((loc) => {
        const parent = loc.parentId ? getLocationById(loc.parentId) : null
        const hay = [
          loc.name,
          parent?.name,
          loc.continent,
          loc.region,
          loc.kingdom,
          loc.house,
          loc.type,
          ...(loc.characters || []),
          ...(loc.events || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }
    // Hierarchical atlas listing: parent cities followed immediately by their nested landmarks
    const ordered = []
    for (const top of TOP_LEVEL_LOCATIONS) {
      if (top.secret && !discoveredIds.has(top.id)) continue
      ordered.push(top)
      if (top.children?.length) {
        for (const cid of top.children) {
          const child = getLocationById(cid)
          if (!child) continue
          if (child.secret && !discoveredIds.has(child.id)) continue
          ordered.push(child)
        }
      }
    }
    return ordered
  }, [query, discoveredIds])

  if (!open) return null

  return (
    <aside
      className={`kw-drawer kw-drawer--left ${isMobile ? 'kw-sheet' : ''} ${sheetExpanded ? 'kw-sheet--expanded' : ''}`}
      aria-label="Known World Atlas Explorer"
    >
      {isMobile && (
        <button
          type="button"
          className="kw-sheet-handle"
          onClick={onToggleSheetExpand}
          aria-label={sheetExpanded ? 'Shrink Atlas sheet' : 'Expand Atlas sheet'}
        >
          <span className="kw-sheet-bar" aria-hidden="true" />
        </button>
      )}
      <div className="kw-drawer-head">
        <span className="kw-drawer-eyebrow">ATLAS NAVIGATOR ({KNOWN_WORLD_LOCATIONS.length} SITES)</span>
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
          <button type="button" className="kw-drawer-close" onClick={onClose} aria-label="Close Atlas Explorer">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Quick Exploration Mode Strip */}
      <div className="kw-mode-strip">
        <button
          type="button"
          className={`kw-mode-btn ${tourActive ? 'active' : ''}`}
          onClick={onStartFullTour}
        >
          <Play size={12} /> Full World Tour
        </button>
        <button
          type="button"
          className={`kw-mode-btn ${!tourActive ? 'active' : ''}`}
          onClick={onFreeExplore}
        >
          <Compass size={12} /> Free Explore
        </button>
      </div>

      {/* Location Search */}
      <div className="kw-search-wrap">
        <Search size={14} className="kw-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="kw-search-input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (e.target.value.trim()) setSection('landmarks')
          }}
          placeholder={`Search ${KNOWN_WORLD_LOCATIONS.length} sites: Winterfell, Starfall, Yi Ti...`}
          aria-label="Search Known World locations"
        />
        {query && (
          <button type="button" className="kw-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="kw-tabs kw-tabs--wrap" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={section === 'landmarks'}
          className={`kw-tab ${section === 'landmarks' ? 'active' : ''}`}
          onClick={() => setSection('landmarks')}
        >
          Sites
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'rivers'}
          className={`kw-tab ${section === 'rivers' ? 'active' : ''}`}
          onClick={() => setSection('rivers')}
        >
          Rivers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'roads'}
          className={`kw-tab ${section === 'roads' ? 'active' : ''}`}
          onClick={() => setSection('roads')}
        >
          Roads
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'continents'}
          className={`kw-tab ${section === 'continents' ? 'active' : ''}`}
          onClick={() => setSection('continents')}
        >
          Lands
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'regions'}
          className={`kw-tab ${section === 'regions' ? 'active' : ''}`}
          onClick={() => setSection('regions')}
        >
          Regions
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'secrets'}
          className={`kw-tab ${section === 'secrets' ? 'active' : ''}`}
          onClick={() => setSection('secrets')}
        >
          Secrets ({discoveredIds.size}/{secrets.length})
        </button>
      </div>

      <div className="kw-drawer-body">
        {section === 'rivers' && (
          <div className="kw-list">
            <p className="kw-secrets-intro">
              <Waves size={13} /> Select any river to fly smoothly along its course from mountain source to coastal mouth.
            </p>
            {WORLD_RIVERS.map((river) => (
              <button
                key={river.id}
                type="button"
                className="kw-list-item"
                onClick={() => onFollowRiver(river.id)}
              >
                <Waves size={14} className="kw-item-icon" />
                <div>
                  <strong>{river.name}</strong>
                  <span>{river.source} → {river.mouth}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {section === 'roads' && (
          <div className="kw-list">
            <p className="kw-secrets-intro">
              <Route size={13} /> Follow royal highways, mountain passes, ancient Valyrian stone roads, and eastern caravan routes.
            </p>
            {WORLD_ROADS.map((road) => (
              <button
                key={road.id}
                type="button"
                className="kw-list-item"
                onClick={() => onFollowRoad(road.id)}
              >
                <Route size={14} className="kw-item-icon" />
                <div>
                  <strong>{road.name}</strong>
                  <span>{road.origin} → {road.destination}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {section === 'continents' && (
          <div className="kw-list">
            {WORLD_CONTINENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="kw-list-item"
                onClick={() => onSelectContinent(c)}
              >
                <Globe size={14} className="kw-item-icon" />
                <div>
                  <strong>{c.name}</strong>
                  <span>{c.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {section === 'regions' && (
          <div className="kw-list">
            {WORLD_REGIONS.map((reg) => (
              <button
                key={reg.id}
                type="button"
                className="kw-list-item"
                onClick={() => onSelectRegion(reg)}
              >
                <Compass size={14} className="kw-item-icon" />
                <div>
                  <strong>{reg.name}</strong>
                  <span>{reg.continent} · Climate: {reg.weather}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {section === 'landmarks' && (
          <div className="kw-list">
            {filteredLocations.length === 0 ? (
              <p className="kw-empty-msg">No strongholds match “{query}”.</p>
            ) : (
              filteredLocations.map((loc) => {
                const parent = loc.parentId ? getLocationById(loc.parentId) : null
                return (
                <button
                  key={loc.id}
                  type="button"
                  className={`kw-list-item ${loc.parentId ? 'kw-list-item--child' : ''} ${selectedId === loc.id ? 'active' : ''}`}
                  onClick={() => onSelectLocation(loc)}
                >
                  {loc.parentId ? (
                    <CornerDownRight size={13} className="kw-item-icon" />
                  ) : (
                    <MapPin size={14} className="kw-item-icon" />
                  )}
                  <div>
                    <strong>
                      {loc.name}
                      {loc.children?.length > 0 && <em className="kw-cluster-tag">{loc.children.length} sites</em>}
                      {loc.secret && <em className="kw-secret-tag">Secret</em>}
                      {loc.approxLocation && <em className="kw-approx-tag">Approx.</em>}
                    </strong>
                    <span>
                      {parent ? `Inside ${parent.name} · ${loc.type}` : `${loc.region} · ${loc.type}`}
                    </span>
                  </div>
                </button>
                )
              })
            )}
          </div>
        )}

        {section === 'secrets' && (
          <div className="kw-list">
            <p className="kw-secrets-intro">
              <Sparkles size={13} /> Fly close to remote corners of the Known World to unveil hidden landmarks during your session.
            </p>
            {secrets.map((sec) => {
              const found = discoveredIds.has(sec.id)
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`kw-list-item ${found ? 'kw-secret-found' : 'kw-secret-veiled'} ${selectedId === sec.id ? 'active' : ''}`}
                  onClick={() => onSelectLocation(sec)}
                >
                  <Eye size={14} className="kw-item-icon" />
                  <div>
                    <strong>{found ? sec.name : 'Uncharted Secret'}</strong>
                    <span>{found ? `${sec.region} · Discovered` : sec.discoveryHint}</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </aside>
  )
}
