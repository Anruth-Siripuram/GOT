import {
  ZoomIn,
  ZoomOut,
  Compass,
  Map,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  RotateCw,
  Orbit,
  Move3d,
  CloudSnow,
} from 'lucide-react'

const VIEW_MODES = [
  { id: 'normal', label: 'Normal', title: 'Normal View — all buildings displayed naturally' },
  { id: 'explore', label: 'Explore', title: 'Explore View — foreground obstructions fade selectively' },
  { id: 'architectural', label: 'Arch', title: 'Architectural View — prioritize selected structure & reduce clutter' },
  { id: 'atlas', label: 'Atlas', title: 'Atlas View — elevated overview highlighting all city landmarks' },
]

function formatCoord(val, posDir, negDir) {
  const dir = val >= 0 ? posDir : negDir
  return `${Math.abs(val).toFixed(1)}° ${dir}`
}

export default function WorldBottomBar({
  telemetry,
  cleanHud,
  dimmed,
  viewMode = 'explore',
  onChangeViewMode,
  onToggleExplore360,
  onZoomIn,
  onZoomOut,
  onTiltUp,
  onTiltDown,
  onRotateLeft,
  onRotateRight,
  onToggleOrbit,
  onResetNorth,
  onReturnWorld,
}) {
  if (cleanHud) return null

  const dist = telemetry?.distance ?? 180
  const scaleLeagues = Math.max(2, Math.round(dist * 12))
  const canRotate = dist < 120
  const explore360 = Boolean(telemetry?.explore360)
  const orbitActive = Boolean(telemetry?.orbitActive)

  return (
    <footer
      className={`kw-bottombar ${dimmed ? 'kw-hud-dimmed' : ''}`}
      aria-label="Known World Map Telemetry and Controls"
    >
      <div className="kw-telemetry">
        <div className="kw-telemetry-cell">
          <span className="kw-telemetry-label">MAP SCALE</span>
          <strong>
            L{telemetry?.zoomMeta?.level || 1} · {scaleLeagues.toLocaleString()} leagues
          </strong>
        </div>
        <div className="kw-telemetry-cell">
          <span className="kw-telemetry-label">COORDINATES</span>
          <strong>
            {formatCoord(telemetry?.lat ?? 12, 'N', 'S')}, {formatCoord(telemetry?.lon ?? 14, 'E', 'W')}
          </strong>
        </div>
        <div className="kw-telemetry-cell kw-telemetry-cell--region">
          <span className="kw-telemetry-label">
            <CloudSnow size={10} /> REGION &amp; CLIMATE
          </span>
          <strong>
            {telemetry?.regionName || 'Open Seas'} ·{' '}
            <span style={{ textTransform: 'capitalize', color: 'var(--gold)' }}>
              {telemetry?.weatherType || 'clear'}
            </span>
          </strong>
        </div>
      </div>

      {/* Compact 4-Mode Landmark Visibility Switcher */}
      <div className="kw-viewmode-strip" role="group" aria-label="Landmark Visibility Mode">
        {VIEW_MODES.map((vm) => (
          <button
            key={vm.id}
            type="button"
            className={`kw-viewmode-pill ${viewMode === vm.id ? 'active' : ''}`}
            onClick={() => onChangeViewMode?.(vm.id)}
            title={vm.title}
          >
            {vm.label}
          </button>
        ))}
      </div>

      <div className="kw-flight-controls" role="group" aria-label="Map Camera Controls">
        <button
          type="button"
          className={`kw-ctrl-pill ${explore360 ? 'active' : ''}`}
          onClick={onToggleExplore360}
          aria-pressed={explore360}
          title={
            explore360
              ? '360° Explore ON — Left-drag orbits 360°, Right-drag pans'
              : 'Enable 360° Explore — Left-drag orbits freely around landmarks'
          }
        >
          <Move3d size={14} />
          <span>360° EXPLORE</span>
        </button>

        <button type="button" className="kw-ctrl-btn" onClick={onZoomIn} aria-label="Zoom In" title="Zoom In">
          <ZoomIn size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onZoomOut} aria-label="Zoom Out" title="Zoom Out">
          <ZoomOut size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onTiltUp} aria-label="Lower Viewing Angle" title="Lower Viewing Angle">
          <ChevronUp size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onTiltDown} aria-label="Higher Aerial Angle" title="Higher Aerial Angle">
          <ChevronDown size={16} />
        </button>
        {canRotate && (
          <>
            <button type="button" className="kw-ctrl-btn" onClick={onRotateLeft} aria-label="Rotate Camera Left" title="Rotate Left">
              <RotateCcw size={15} />
            </button>
            <button type="button" className="kw-ctrl-btn" onClick={onRotateRight} aria-label="Rotate Camera Right" title="Rotate Right">
              <RotateCw size={15} />
            </button>
            <button
              type="button"
              className={`kw-ctrl-btn ${orbitActive ? 'active' : ''}`}
              onClick={onToggleOrbit}
              aria-label={orbitActive ? 'Stop Automatic Orbit' : 'Start Automatic 360° Orbit'}
              title={orbitActive ? 'Stop Automatic Orbit' : 'Automatic 360° Orbit'}
            >
              <Orbit size={15} />
            </button>
          </>
        )}
        <button type="button" className="kw-ctrl-btn" onClick={onResetNorth} aria-label="Reset Camera Orientation" title="Reset Camera">
          <Compass size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onReturnWorld} aria-label="Return to Entire Known World Overview" title="World Overview">
          <Map size={16} />
        </button>
      </div>
    </footer>
  )
}
