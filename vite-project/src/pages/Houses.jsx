import { useState } from 'react'
import { HOUSES } from '../data/houses'
import { HouseCard } from '../components/Section1'
import { useRealm } from '../systems/RealmContext'

const REGIONS = ['All', 'The North', 'The Westerlands', 'The Crownlands', 'The Stormlands', 'The Iron Islands', 'The Reach', 'Dorne', 'The Vale', 'The Riverlands']

export default function Houses() {
  const [tier, setTier] = useState('All')
  const [region, setRegion] = useState('All')
  const [search, setSearch] = useState('')
  const { triggerEasterEgg } = useRealm()

  const filtered = HOUSES.filter((h) => {
    if (tier !== 'All' && h.tier !== tier) return false
    if (region !== 'All' && h.region !== region) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return (
        h.name.toLowerCase().includes(q) ||
        h.seat.toLowerCase().includes(q) ||
        h.words.toLowerCase().includes(q) ||
        h.region.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">HERALDRY OF THE SEVEN KINGDOMS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            The Houses of <em>Westeros</em>
          </h1>
          <p className="chronicle-subtitle">
            All 18 Great and Vassal Houses — inspect their ancestral seats, words, bloodlines, military might, and swear your allegiance.
          </p>
        </header>

        <div className="manuscript-panel" style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['All', 'Great House', 'Vassal House'].map((t) => (
                <button key={t} type="button" className={`filter-pill ${tier === t ? 'active' : ''}`} onClick={() => setTier(t)}>
                  {t} ({t === 'All' ? HOUSES.length : HOUSES.filter((h) => h.tier === t).length})
                </button>
              ))}
            </div>
            <input
              type="text"
              className="realm-input"
              placeholder="Search house, seat, or words..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                if (e.target.value.trim().toLowerCase() === 'winter' || e.target.value.trim().toLowerCase() === 'dracarys') {
                  triggerEasterEgg(e.target.value)
                }
              }}
              style={{ flex: '1 1 220px', minWidth: 0, width: '100%' }}
            />
          </div>

          <div className="filter-bar" style={{ marginBottom: 0 }}>
            {REGIONS.map((r) => (
              <button key={r} type="button" className={`filter-pill ${region === r ? 'active' : ''}`} onClick={() => setRegion(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="houses-grid" style={{ maxWidth: '100%' }}>
          {filtered.map((house, i) => (
            <HouseCard key={house.id} house={house} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="manuscript-panel" style={{ textAlign: 'center', padding: 48 }}>
            <p style={{ fontStyle: 'italic', color: 'var(--ash)' }}>No houses match your archive query.</p>
          </div>
        )}
      </div>
    </div>
  )
}
