import {
  ZoomIn,
  ZoomOut,
  Compass,
  Map,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  RotateCw,
  CloudSnow,
} from 'lucide-react'

function formatCoord(val, posDir, negDir) {
  const dir = val >= 0 ? posDir : negDir
  return `${Math.abs(val).toFixed(1)}° ${dir}`
}

export default function WorldBottomBar({
  telemetry,
  cleanHud,
  dimmed,
  onZoomIn,
  onZoomOut,
  onTiltUp,
  onTiltDown,
  onRotateLeft,
  onRotateRight,
  onResetNorth,
  onReturnWorld,
}) {
  if (cleanHud) return null

  const dist = telemetry?.distance ?? 180
  const scaleLeagues = Math.max(2, Math.round(dist * 12))
  const canRotate = dist < 48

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

      <div className="kw-flight-controls" role="group" aria-label="Map Camera Controls">
        <button type="button" className="kw-ctrl-btn" onClick={onZoomIn} aria-label="Zoom In" title="Zoom In">
          <ZoomIn size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onZoomOut} aria-label="Zoom Out" title="Zoom Out">
          <ZoomOut size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onTiltUp} aria-label="Tilt Perspective" title="Tilt Perspective">
          <ChevronUp size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onTiltDown} aria-label="Flatten Top-Down View" title="Flatten Top-Down">
          <ChevronDown size={16} />
        </button>
        {canRotate && (
          <>
            <button type="button" className="kw-ctrl-btn" onClick={onRotateLeft} aria-label="Rotate View Left" title="Rotate Left">
              <RotateCcw size={15} />
            </button>
            <button type="button" className="kw-ctrl-btn" onClick={onRotateRight} aria-label="Rotate View Right" title="Rotate Right">
              <RotateCw size={15} />
            </button>
          </>
        )}
        <button type="button" className="kw-ctrl-btn" onClick={onResetNorth} aria-label="Reset North Alignment" title="Reset North">
          <Compass size={16} />
        </button>
        <button type="button" className="kw-ctrl-btn" onClick={onReturnWorld} aria-label="Return to Entire Known World Overview" title="World Overview">
          <Map size={16} />
        </button>
      </div>
    </footer>
  )
}
