import { useRef, useState } from 'react'
import { Compass, Shield, Swords, ZoomIn, ZoomOut, RotateCcw, Route, Waves, ArrowRight } from 'lucide-react'
import { LOCATIONS, MAP_MOUNTAINS, MAP_REGIONS, MAP_RIVERS, MAP_ROADS } from '../data/locations'
import { GREAT_HOUSES } from '../data/houses'
import { useRealm } from '../systems/RealmContext'
import Sigil from '../components/Sigil/Sigil'
import { soundEngine } from '../systems/sound'
import './Map.css'

const WAR_ARCS = [
  { from: [268, 282], to: [242, 588], type: 'ally', label: 'Stark–Tully Pact' },
  { from: [268, 282], to: [378, 556], type: 'ally', label: 'North–Vale Alliance' },
  { from: [158, 664], to: [374, 696], type: 'ally', label: 'Lannister Crown Line' },
  { from: [214, 806], to: [374, 696], type: 'ally', label: 'Tyrell Roseroad Supply' },
  { from: [444, 668], to: [374, 696], type: 'clash', label: 'Blackwater Assault' },
  { from: [138, 556], to: [268, 282], type: 'clash', label: 'Ironborn Raids' },
  { from: [926, 868], to: [444, 668], type: 'clash', label: 'Targaryen Crossing' },
]

const FOCUS_PRESETS = [
  { label: 'Known World', zoom: 1, panX: 0, panY: 0 },
  { label: 'The North & Wall', zoom: 1.85, panX: 220, panY: 260 },
  { label: 'Trident & Capital', zoom: 1.95, panX: 205, panY: -75 },
  { label: 'Reach & Dorne', zoom: 1.9, panX: 220, panY: -340 },
  { label: 'Essos & Valyria', zoom: 1.75, panX: -275, panY: -175 },
]

export default function MapPage() {
  const [selectedLoc, setSelectedLoc] = useState(LOCATIONS.find((l) => l.id === 'winterfell') || LOCATIONS[0])
  const [hoveredRegion, setHoveredRegion] = useState(null)
  const [warRoomMode, setWarRoomMode] = useState(false)
  const [showRoads, setShowRoads] = useState(true)
  const [showRivers, setShowRivers] = useState(true)
  const [continentFilter, setContinentFilter] = useState('All')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [activePreset, setActivePreset] = useState('Known World')
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 })

  const { visitLocation, setWeatherOverride, chronicle, navigateRealm } = useRealm()

  const handleSelectLocation = (loc) => {
    soundEngine.playClick()
    setSelectedLoc(loc)
    visitLocation(loc.id)
    setWeatherOverride(loc.weather)
  }

  const applyPreset = (p) => {
    soundEngine.playClick()
    setActivePreset(p.label)
    setZoom(p.zoom)
    setPan({ x: p.panX, y: p.panY })
  }

  const onPointerDown = (e) => {
    if (e.target.closest('[data-pin="true"]')) return
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }
  }
  const onPointerMove = (e) => {
    if (!isDragging) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y
    setPan({
      x: Math.max(-420, Math.min(420, dragStartRef.current.panX + dx)),
      y: Math.max(-440, Math.min(440, dragStartRef.current.panY + dy)),
    })
  }
  const onPointerUp = () => {
    setIsDragging(false)
  }

  const visibleLocations = LOCATIONS.filter((l) => continentFilter === 'All' || l.continent === continentFilter)

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header map-page-header">
          <span className="chronicle-eyebrow">THE LANDS OF ICE AND FIRE · MAESTER&apos;S ATLAS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Map of the <em>Known World</em>
          </h1>
          <p className="chronicle-subtitle">
            Interactive cartography of Westeros &amp; Essos with {LOCATIONS.length} strongholds ({chronicle.visitedLocations.length}/{LOCATIONS.length} visited).
          </p>
        </header>

        {/* Dedicated Separate Experience Portal — DIVE INTO THE KNOWN WORLD (Flat 3D Relief Map) */}
        <section className="known-world-portal-card" aria-label="Dive Into the Known World 3D Experience">
          <svg
            className="known-world-portal-bg"
            viewBox="0 0 960 280"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="kw-portal-vignette" cx="56%" cy="50%" r="68%">
                <stop offset="0%" stopColor="rgba(48, 86, 114, 0.32)" />
                <stop offset="55%" stopColor="rgba(14, 24, 34, 0.72)" />
                <stop offset="100%" stopColor="rgba(7, 9, 13, 0.96)" />
              </radialGradient>
            </defs>
            <rect width="960" height="280" fill="#091520" />
            {/* Stylized Westeros & Essos physical relief silhouette */}
            <path
              d="M170,18 L235,14 L268,52 L252,96 L278,128 L254,162 L272,196 L252,238 L206,256 L168,242 L152,198 L164,148 L142,102 L156,56 Z"
              fill="#2c3e32"
              stroke="rgba(201,168,76,0.42)"
              strokeWidth="1.2"
            />
            <path
              d="M358,56 L472,42 L614,48 L748,44 L864,72 L912,138 L882,216 L760,210 L654,188 L560,214 L498,194 L424,186 L364,158 L348,108 Z"
              fill="#4a4431"
              stroke="rgba(201,168,76,0.38)"
              strokeWidth="1.2"
            />
            <path
              d="M498,230 L612,226 L632,272 L488,272 Z"
              fill="#233a27"
              stroke="rgba(201,168,76,0.28)"
              strokeWidth="1"
            />
            {/* Engraved golden elevation contours & latitude lines */}
            <g stroke="rgba(201,168,76,0.14)" fill="none" strokeWidth="0.9">
              <line x1="0" y1="70" x2="960" y2="70" />
              <line x1="0" y1="140" x2="960" y2="140" />
              <line x1="0" y1="210" x2="960" y2="210" />
              <circle cx="315" cy="138" r="54" strokeDasharray="3 5" />
              <circle cx="315" cy="138" r="96" strokeDasharray="2 6" />
            </g>
            {/* Subtle glowing stronghold beacons */}
            <g fill="#e8c97a">
              <circle cx="204" cy="78" r="3" />
              <circle cx="242" cy="158" r="3.4" />
              <circle cx="272" cy="148" r="2.6" />
              <circle cx="378" cy="84" r="3" />
              <circle cx="536" cy="196" r="2.8" />
              <circle cx="662" cy="176" r="3" />
            </g>
            <rect width="960" height="280" fill="url(#kw-portal-vignette)" />
          </svg>

          <div className="known-world-portal-content">
            <div className="known-world-portal-copy">
              <span className="known-world-portal-eyebrow">
                SEPARATE 3D GEOGRAPHICAL EXPERIENCE · RISING CASTLES &amp; TERRAIN
              </span>
              <h2 className="known-world-portal-title">DIVE INTO THE KNOWN WORLD</h2>
              <p className="known-world-portal-desc">
                Explore the lands of ice and fire through an immersive three-dimensional geographical experience.
              </p>
            </div>

            <div className="known-world-portal-action">
              <button
                type="button"
                className="btn-forged known-world-portal-btn"
                onClick={() => {
                  soundEngine.playTransition?.()
                  navigateRealm('/known-world')
                }}
              >
                <Compass size={15} /> Explore the Known World <ArrowRight size={15} />
              </button>
              <span className="known-world-portal-note">
                Flat 3D relief map · 5 zoom levels · Classic 2D map remains below
              </span>
            </div>
          </div>
        </section>

        {/* Cartography Controls & Swipeable Regional Presets */}
        <div className="manuscript-panel map-controls-panel">
          <div className="map-controls-top">
            <div className="map-preset-rail" role="tablist" aria-label="Map Region Presets">
              {FOCUS_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`filter-pill map-preset-pill ${activePreset === p.label ? 'active' : ''}`}
                  onClick={() => applyPreset(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="map-layer-row">
              <button type="button" className={`filter-pill map-layer-pill ${showRoads ? 'active' : ''}`} onClick={() => setShowRoads((r) => !r)}>
                <Route size={13} /> Roads
              </button>
              <button type="button" className={`filter-pill map-layer-pill ${showRivers ? 'active' : ''}`} onClick={() => setShowRivers((r) => !r)}>
                <Waves size={13} /> Rivers
              </button>
              <button
                type="button"
                className={`${warRoomMode ? 'btn-forged' : 'btn-oath'} map-war-toggle`}
                onClick={() => {
                  soundEngine.playSword()
                  setWarRoomMode((w) => !w)
                }}
              >
                <Swords size={13} /> {warRoomMode ? 'War Room ON' : 'War Room Overlay'}
              </button>
            </div>
          </div>

          <div className="map-controls-bottom">
            <div className="map-continent-group">
              {['All', 'Westeros', 'Essos'].map((c) => (
                <button key={c} type="button" className={`filter-pill ${continentFilter === c ? 'active' : ''}`} style={{ padding: '7px 12px', fontSize: 9.5 }} onClick={() => setContinentFilter(c)}>
                  {c}
                </button>
              ))}
            </div>

            <div className="map-zoom-group">
              <span className="map-zoom-hint">
                DRAG TO PAN · ZOOM {Math.round(zoom * 100)}%
              </span>
              <button type="button" className="filter-pill map-zoom-btn" onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.3).toFixed(2)))} aria-label="Zoom in">
                <ZoomIn size={14} />
              </button>
              <button type="button" className="filter-pill map-zoom-btn" onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(2)))} aria-label="Zoom out">
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                className="filter-pill map-zoom-btn"
                onClick={() => {
                  setActivePreset('Known World')
                  setZoom(1)
                  setPan({ x: 0, y: 0 })
                }}
                aria-label="Reset map view"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Main Interactive Map + Dossier Split */}
        <div className="map-main-grid">
          {/* Book-Accurate Interactive Cartographic Atlas */}
          <div
            className="manuscript-panel map-viewport-frame"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          >
            <span className="map-touch-hint">Drag to Pan · {Math.round(zoom * 100)}%</span>

            <div className="map-floating-zoom" onPointerDown={(e) => e.stopPropagation()}>
              <button type="button" className="filter-pill" onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.3).toFixed(2)))} aria-label="Zoom in map">
                <ZoomIn size={15} />
              </button>
              <button type="button" className="filter-pill" onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(2)))} aria-label="Zoom out map">
                <ZoomOut size={15} />
              </button>
              <button
                type="button"
                className="filter-pill"
                onClick={() => {
                  setActivePreset('Known World')
                  setZoom(1)
                  setPan({ x: 0, y: 0 })
                }}
                aria-label="Reset map"
              >
                <RotateCcw size={15} />
              </button>
            </div>

            <div
              className="map-svg-stage"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.22,1,0.36,1)',
              }}
            >
              <svg viewBox="0 0 1160 1100" className="map-svg-canvas" role="img" aria-label="Book-accurate Map of Westeros and Essos">
                <defs>
                  <radialGradient id="oceanVellum" cx="46%" cy="50%" r="68%">
                    <stop offset="0%" stopColor="#16212c" />
                    <stop offset="65%" stopColor="#0e161f" />
                    <stop offset="100%" stopColor="#080c12" />
                  </radialGradient>
                  <linearGradient id="essosParchment" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#262016" />
                    <stop offset="60%" stopColor="#1f1911" />
                    <stop offset="100%" stopColor="#1a140e" />
                  </linearGradient>
                  <radialGradient id="valyriaGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(217, 68, 32, 0.38)" />
                    <stop offset="100%" stopColor="rgba(217, 68, 32, 0)" />
                  </radialGradient>
                </defs>

                {/* Deep Cartographic Sea & Subtle Rhumb Lines */}
                <rect x="0" y="0" width="1160" height="1100" fill="url(#oceanVellum)" />
                <g stroke="rgba(201,168,76,0.08)" strokeWidth="0.8">
                  <line x1="0" y1="550" x2="1160" y2="550" />
                  <line x1="510" y1="0" x2="510" y2="1100" />
                  <line x1="60" y1="100" x2="960" y2="1000" />
                  <line x1="960" y1="100" x2="60" y2="1000" />
                  <circle cx="510" cy="550" r="320" fill="none" strokeDasharray="4 6" />
                  <circle cx="510" cy="550" r="480" fill="none" strokeDasharray="3 8" />
                </g>

                {/* Sea Labels */}
                <text x="58" y="420" fill="rgba(201,168,76,0.28)" fontFamily="Cinzel, serif" fontSize="16" letterSpacing="8" transform="rotate(-90 58 420)">
                  THE SUNSET SEA
                </text>
                <text x="640" y="210" fill="rgba(185,215,232,0.28)" fontFamily="Cinzel, serif" fontSize="15" letterSpacing="8">
                  THE SHIVERING SEA
                </text>
                <text x="502" y="640" fill="rgba(201,168,76,0.34)" fontFamily="Cinzel, serif" fontSize="13" letterSpacing="6" transform="rotate(90 502 640)">
                  THE NARROW SEA
                </text>
                <text x="480" y="1062" fill="rgba(201,168,76,0.26)" fontFamily="Cinzel, serif" fontSize="16" letterSpacing="8">
                  THE SUMMER SEA
                </text>
                <text x="150" y="236" fill="rgba(185,215,232,0.3)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="12">
                  Bay of Ice
                </text>
                <text x="392" y="428" fill="rgba(185,215,232,0.32)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="12">
                  The Bite
                </text>
                <text x="424" y="886" fill="rgba(201,168,76,0.35)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="11">
                  Sea of Dorne
                </text>

                {/* ─── ESSOS CONTINENT (BOOK CARTOGRAPHY) ─── */}
                <path
                  d="M 556 518 L 604 494 L 680 518 L 774 492 L 882 478 L 1018 492 L 1142 482 L 1146 984 L 1044 1024 L 976 992 L 948 928 L 916 902 L 892 940 L 842 930 L 822 868 L 768 874 L 742 924 L 686 894 L 656 842 L 622 872 L 580 828 L 574 756 L 606 716 L 576 668 L 548 592 Z"
                  fill="url(#essosParchment)"
                  stroke="#9c7f41"
                  strokeWidth="1.8"
                />
                {/* Shattered Peninsula of Old Valyria & Smoking Sea */}
                <circle cx="786" cy="966" r="56" fill="url(#valyriaGlow)" />
                <g fill="#2d1914" stroke="#c04b2d" strokeWidth="1.2">
                  <path d="M 756 942 L 778 934 L 784 958 L 760 964 Z" />
                  <path d="M 792 948 L 814 956 L 806 984 L 784 976 Z" />
                  <path d="M 766 974 L 782 982 L 772 998 L 758 988 Z" />
                </g>
                <text x="786" y="1020" textAnchor="middle" fill="rgba(235,118,64,0.65)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="11">
                  Smoking Sea
                </text>
                <text x="874" y="618" textAnchor="middle" fill="rgba(201,168,76,0.34)" fontFamily="Cinzel Decorative, serif" fontSize="22" letterSpacing="8">
                  ESSOS
                </text>
                <text x="888" y="644" textAnchor="middle" fill="rgba(201,168,76,0.38)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="13">
                  The Dothraki Sea
                </text>
                <text x="646" y="758" textAnchor="middle" fill="rgba(201,168,76,0.34)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="12">
                  Disputed Lands
                </text>
                <text x="900" y="962" textAnchor="middle" fill="rgba(201,168,76,0.36)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="11">
                  Slaver&apos;s Bay
                </text>

                {/* ─── BOOK-ACCURATE WESTEROS REGIONS ─── */}
                {MAP_REGIONS.map((reg) => {
                  const isHover = hoveredRegion === reg.id
                  return (
                    <g
                      key={reg.id}
                      onMouseEnter={() => setHoveredRegion(reg.id)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      <path
                        d={reg.path}
                        fill={isHover || warRoomMode ? `${reg.accent}4a` : `${reg.accent}24`}
                        stroke={isHover ? '#f5e6c8' : reg.accent}
                        strokeWidth={isHover ? '2.4' : '1.4'}
                        strokeLinejoin="round"
                        style={{ transition: 'fill 0.25s, stroke 0.25s' }}
                      />
                    </g>
                  )
                })}

                {/* Book-Accurate Iconic Islands & Peninsulas */}
                <g fill="#222a30" stroke="#9eaab4" strokeWidth="1.2">
                  {/* Bear Island (Bay of Ice) */}
                  <ellipse cx="164" cy="196" rx="11" ry="8" />
                  {/* Skagos (Shivering Sea) */}
                  <path d="M 416 146 L 438 140 L 444 166 L 420 170 Z" />
                  {/* Three Sisters (The Bite) */}
                  <circle cx="380" cy="442" r="4" />
                  <circle cx="394" cy="446" r="4.5" />
                  <circle cx="408" cy="440" r="3.5" />
                  {/* The Fingers (Vale jagged peninsulas) */}
                  <path d="M 422 478 L 456 462 L 434 494 L 466 488 L 442 508" fill="none" stroke="#6c9cc4" strokeWidth="2.4" />
                  {/* Iron Islands Archipelago (Pyke, Great Wyk, Harlaw, Old Wyk) */}
                  <ellipse cx="122" cy="544" rx="9" ry="6" fill="#2c291b" stroke="#b8a040" />
                  <ellipse cx="144" cy="542" rx="7" ry="5" fill="#2c291b" stroke="#b8a040" />
                  <ellipse cx="136" cy="564" rx="6" ry="5" fill="#2c291b" stroke="#b8a040" />
                  <circle cx="116" cy="568" r="4.5" fill="#2c291b" stroke="#b8a040" />
                  {/* Dragonstone & Driftmark (Blackwater Bay) */}
                  <circle cx="444" cy="668" r="9" fill="#321614" stroke="#d9534f" />
                  <circle cx="424" cy="676" r="5" fill="#25282e" stroke="#8fafc4" />
                  {/* Tarth (Shipbreaker Bay) */}
                  <ellipse cx="468" cy="792" rx="9" ry="15" fill="#28261a" stroke="#c9a84c" />
                  {/* The Stepstones Archipelago */}
                  <circle cx="496" cy="924" r="5" fill="#2b2419" stroke="#b59450" />
                  <circle cx="516" cy="914" r="6" fill="#2b2419" stroke="#b59450" />
                  <circle cx="534" cy="928" r="5" fill="#2b2419" stroke="#b59450" />
                  <circle cx="552" cy="910" r="6" fill="#2b2419" stroke="#b59450" />
                  {/* The Arbor (off Oldtown) */}
                  <ellipse cx="126" cy="956" rx="14" ry="9" fill="#24301f" stroke="#7ab648" />
                </g>

                {/* Gods Eye Lake & Sacred Isle of Faces */}
                <ellipse cx="308" cy="650" rx="15" ry="11" fill="#17324a" stroke="#6aa6d6" strokeWidth="1.2" />
                <circle cx="308" cy="650" r="3" fill="#4f7a53" />

                {/* The Wall (700ft Ice Fortification) */}
                <path d="M 204 162 Q 288 158 368 152" fill="none" stroke="#d9f2ff" strokeWidth="5.5" strokeLinecap="round" />

                {/* Rivers Layer */}
                {showRivers && (
                  <g fill="none" stroke="#5ea0d1" strokeWidth="1.8" strokeOpacity="0.68" strokeLinecap="round">
                    {MAP_RIVERS.map((riv) => (
                      <path key={riv.name} d={riv.path} />
                    ))}
                  </g>
                )}

                {/* Mountain Ranges */}
                {showRivers && (
                  <g fill="none" stroke="rgba(210,198,175,0.45)" strokeWidth="1.4">
                    {MAP_MOUNTAINS.map((m) => (
                      <g key={m.label} transform={`translate(${m.x}, ${m.y})`}>
                        <path d="M-18 6 L-10 -6 L-2 6 M-4 6 L4 -8 L12 6 M8 6 L16 -4 L24 6" />
                        <text y="18" textAnchor="middle" fill="rgba(218,205,180,0.48)" fontFamily="IM Fell English, serif" fontStyle="italic" fontSize="9.5" stroke="none">
                          {m.label}
                        </text>
                      </g>
                    ))}
                  </g>
                )}

                {/* Royal Roads Layer (Kingsroad, Roseroad, Goldroad) */}
                {showRoads && (
                  <g fill="none" stroke="#e8c97a" strokeWidth="1.5" strokeOpacity="0.6" strokeDasharray="5 4">
                    {MAP_ROADS.map((road) => (
                      <path key={road.name} d={road.path} />
                    ))}
                  </g>
                )}

                {/* War Room Strategic Arcs */}
                {warRoomMode && (
                  <g>
                    {WAR_ARCS.map((arc, i) => {
                      const mx = (arc.from[0] + arc.to[0]) / 2
                      const my = (arc.from[1] + arc.to[1]) / 2 - 34
                      const col = arc.type === 'ally' ? '#6ac460' : '#e34a4f'
                      return (
                        <path
                          key={i}
                          d={`M ${arc.from[0]} ${arc.from[1]} Q ${mx} ${my} ${arc.to[0]} ${arc.to[1]}`}
                          fill="none"
                          stroke={col}
                          strokeWidth="2.2"
                          strokeDasharray={arc.type === 'clash' ? '6 4' : undefined}
                          strokeOpacity="0.82"
                        />
                      )
                    })}
                  </g>
                )}

                {/* Ornate Medieval Compass Rose */}
                <g transform="translate(88, 1004)" opacity="0.72">
                  <circle r="36" fill="rgba(10,12,16,0.72)" stroke="#c9a84c" strokeWidth="1.2" />
                  <polygon points="0,-30 6,0 0,30 -6,0" fill="#c9a84c" />
                  <polygon points="-30,0 0,-6 30,0 0,6" fill="rgba(201,168,76,0.5)" />
                  <text y="-39" textAnchor="middle" fill="#e8c97a" fontFamily="Cinzel, serif" fontSize="11">N</text>
                </g>

                {/* Interactive Stronghold Pins */}
                {visibleLocations.map((loc) => {
                  const active = selectedLoc?.id === loc.id
                  const visited = chronicle.visitedLocations.includes(loc.id)
                  return (
                    <g
                      key={loc.id}
                      data-pin="true"
                      transform={`translate(${loc.x}, ${loc.y})`}
                      onClick={() => handleSelectLocation(loc)}
                      style={{ cursor: 'pointer' }}
                    >
                      {active && (
                        <circle
                          r="15"
                          fill="none"
                          stroke="#e8c97a"
                          strokeWidth="1.6"
                          style={{ animation: 'map-beacon 1.8s ease-out infinite' }}
                        />
                      )}
                      <circle
                        r={active ? 7.5 : 5}
                        fill={active ? '#e8c97a' : visited ? '#c9a84c' : '#181410'}
                        stroke={active ? '#fff5dc' : '#c9a84c'}
                        strokeWidth="2"
                      />
                      <text
                        y={-11}
                        textAnchor="middle"
                        fill={active ? '#fff3d4' : '#ded3be'}
                        fontSize={active ? '11.5' : '9.5'}
                        fontFamily="Cinzel, serif"
                        fontWeight={active ? '700' : '500'}
                        style={{ textShadow: '0 2px 6px #000, 0 0 3px #000' }}
                      >
                        {loc.name.split(' (')[0]}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            {hoveredRegion && (
              <p style={{ textAlign: 'center', marginTop: 8, fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.26em', color: 'var(--gold)' }}>
                REALM: {MAP_REGIONS.find((r) => r.id === hoveredRegion)?.name.toUpperCase()} —{' '}
                {MAP_REGIONS.find((r) => r.id === hoveredRegion)?.house.toUpperCase()}
              </p>
            )}
          </div>

          {/* Right Panel: Selected Stronghold Dossier */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {selectedLoc && (
              <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.45)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                  <span className="canon-badge">{selectedLoc.region}</span>
                  <span className="canon-badge canon-badge--book">{selectedLoc.canon}</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 6 }}>
                  {selectedLoc.name}
                </h2>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 14 }}>
                  RULING HOUSE: {selectedLoc.house.toUpperCase()}
                </p>

                <p style={{ color: 'var(--parchment)', fontSize: 15.5, marginBottom: 12 }}>{selectedLoc.summary}</p>
                <p style={{ color: 'var(--ash)', fontSize: 14.5, marginBottom: 12 }}>{selectedLoc.history}</p>
                <p style={{ color: 'var(--ash)', fontSize: 14, fontStyle: 'italic', marginBottom: 16 }}>
                  <strong style={{ color: 'var(--gold)' }}>Strategic Significance:</strong> {selectedLoc.significance}
                </p>

                <div style={{ marginBottom: 14 }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
                    NOTABLE FIGURES
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selectedLoc.notableFigures.map((f) => (
                      <span key={f} className="canon-badge">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
                    MAJOR EVENTS
                  </p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5, color: 'var(--ash)', fontSize: 13.5 }}>
                    {selectedLoc.events.map((ev) => (
                      <li key={ev}>⚔ {ev}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {selectedLoc.id === 'kings-landing' && (
                    <button type="button" className="btn-forged" onClick={() => navigateRealm('/kings-landing')}>
                      Enter City Chambers
                    </button>
                  )}
                  {(selectedLoc.id === 'the-wall' || selectedLoc.id === 'castle-black') && (
                    <button type="button" className="btn-forged" onClick={() => navigateRealm('/the-wall')}>
                      Ascend The Wall
                    </button>
                  )}
                  <button type="button" className="btn-oath" onClick={() => navigateRealm('/battles')}>
                    <Compass size={14} /> Battle Chronicles
                  </button>
                </div>
              </div>
            )}

            {/* Quick Stronghold Directory */}
            <div className="manuscript-panel">
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: 'var(--gold)', marginBottom: 10 }}>
                STRONGHOLDS ({visibleLocations.length})
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {visibleLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    className={`filter-pill ${selectedLoc?.id === loc.id ? 'active' : ''}`}
                    style={{ padding: '6px 10px', fontSize: 9 }}
                    onClick={() => handleSelectLocation(loc)}
                  >
                    {loc.name.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Great Houses War Room Panel */}
        {warRoomMode && (
          <section className="manuscript-panel" style={{ marginTop: 28, borderColor: 'rgba(201,168,76,0.45)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Shield size={20} color="var(--gold)" />
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)' }}>
                  The Great Houses War Room
                </h2>
              </div>
              <div style={{ display: 'flex', gap: 14, fontSize: 12 }}>
                <span style={{ color: '#6ac460' }}>━━ Sworn Alliance</span>
                <span style={{ color: '#e34a4f' }}>╌╌ Active Invasion / Conflict</span>
              </div>
            </div>
            <div className="grid-3">
              {GREAT_HOUSES.map((h) => (
                <div key={h.id} style={{ padding: 18, background: 'rgba(10,9,7,0.85)', border: `1px solid ${h.accent}44` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <Sigil type={h.sigilKey} size={42} color={h.accent} />
                    <div>
                      <strong style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.2em', color: 'var(--parchment-light)' }}>
                        HOUSE {h.name}
                      </strong>
                      <div style={{ fontSize: 12, color: 'var(--ash-dim)' }}>{h.region} · {h.seat}</div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ash)' }}>
                      <span>Military Strength</span>
                      <span style={{ color: h.accent }}>{h.militaryStrength}</span>
                    </div>
                    <div className="stat-bar-track" style={{ marginTop: 4 }}>
                      <div className="stat-bar-fill" style={{ width: `${h.militaryStrength}%`, background: h.accent }} />
                    </div>
                  </div>
                  <p style={{ fontSize: 12.5, color: '#7ab648', marginTop: 8 }}>Allies: {h.allies.slice(0, 3).join(', ')}</p>
                  <p style={{ fontSize: 12.5, color: '#d96a6a' }}>Rivals: {h.rivals.slice(0, 3).join(', ')}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
