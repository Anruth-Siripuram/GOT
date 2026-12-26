import { Compass, Film, Play, Sparkles } from 'lucide-react'
import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations'

const QUICK_DIVES = [
  { id: 'winterfell', label: 'Winterfell' },
  { id: 'kings-landing', label: "King's Landing" },
  { id: 'dragonstone', label: 'Dragonstone' },
  { id: 'the-wall', label: 'The Wall' },
  { id: 'braavos', label: 'Braavos' },
  { id: 'valyria', label: 'Old Valyria' },
]

export default function OpeningSequence({ onEnter, onStartFullTour, onStartHistoricalTour, onQuickDive }) {
  return (
    <div className="kw-opening" role="dialog" aria-modal="true" aria-label="The Known World Introduction">
      <div className="kw-opening-backdrop" />
      <div className="kw-opening-card">
        <span className="kw-opening-eyebrow">THREE-DIMENSIONAL RELIEF ATLAS OF ICE AND FIRE</span>
        <div className="kw-opening-divider" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <h1 className="kw-opening-title">THE KNOWN WORLD</h1>
        <p className="kw-opening-tagline">
          Beyond the Wall, beyond the Narrow Sea, beyond the edge of every known map.
        </p>

        <div className="kw-opening-actions">
          <button type="button" className="btn-forged kw-enter-btn" onClick={onEnter}>
            <Compass size={16} /> Free Exploration
          </button>
          <button type="button" className="btn-oath kw-enter-btn" onClick={onStartFullTour}>
            <Play size={15} /> Complete World Tour ({KNOWN_WORLD_LOCATIONS.length} Sites)
          </button>
          {onStartHistoricalTour && (
            <button type="button" className="btn-oath kw-enter-btn" onClick={onStartHistoricalTour}>
              <Film size={15} /> Cinematic Historical Tour (15 Eras)
            </button>
          )}
        </div>

        <div className="kw-opening-quick">
          <span className="kw-opening-quick-label">
            <Sparkles size={11} /> OR DESCEND DIRECTLY TO
          </span>
          <div className="kw-opening-pills">
            {QUICK_DIVES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="kw-quick-pill"
                onClick={() => onQuickDive(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
