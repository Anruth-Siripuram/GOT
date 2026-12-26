import { X } from 'lucide-react'
import { getActiveFactionsForEvent } from '../historicalTimeline'

export default function HistoricalLegend({ open, event, isMobile, onClose }) {
  if (!open || !event) return null
  const factions = getActiveFactionsForEvent(event)

  return (
    <aside
      className={`kw-hist-legend ${isMobile ? 'kw-hist-legend--mobile' : ''}`}
      aria-label="Historical Map Legend"
    >
      <div className="kw-hist-panel-head">
        <div>
          <span className="kw-hist-panel-eyebrow">ACTIVE ERA KEY</span>
          <h3>Territories &amp; Forces</h3>
        </div>
        <button type="button" className="kw-hist-icon-btn" onClick={onClose} aria-label="Close Legend">
          <X size={14} />
        </button>
      </div>

      <div className="kw-hist-legend-body">
        <div className="kw-hist-legend-section">
          <span className="kw-hist-legend-label">FACTIONS ON MAP</span>
          {factions.map((f) => (
            <div key={f.id} className="kw-hist-legend-row">
              <span className="kw-hist-swatch" style={{ background: f.color }} />
              <span>{f.label}</span>
            </div>
          ))}
        </div>

        <div className="kw-hist-legend-section">
          <span className="kw-hist-legend-label">BOUNDARIES &amp; 3D MARKERS</span>
          <div className="kw-hist-legend-row">
            <span className="kw-hist-line kw-hist-line--solid" />
            <span>Established Realm Border</span>
          </div>
          <div className="kw-hist-legend-row">
            <span className="kw-hist-line kw-hist-line--dashed" />
            <span>Approximate / Disputed Territory</span>
          </div>
          <div className="kw-hist-legend-row">
            <span className="kw-hist-swatch" style={{ background: '#f97316' }} />
            <span>Dragon Flight / Fire &amp; Destruction</span>
          </div>
          <div className="kw-hist-legend-row">
            <span className="kw-hist-swatch" style={{ background: '#38bdf8' }} />
            <span>Long Night Frost Front / Ice Wall</span>
          </div>
          <div className="kw-hist-legend-row">
            <span className="kw-hist-swatch" style={{ background: '#22c55e' }} />
            <span>Wildfire / Green Faction</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
