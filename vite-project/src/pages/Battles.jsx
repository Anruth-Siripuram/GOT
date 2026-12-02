import { useMemo, useState } from 'react'
import { Swords } from 'lucide-react'
import { BATTLES } from '../data/battles'

export default function Battles() {
  const [seasonFilter, setSeasonFilter] = useState('All')
  const [houseFilter, setHouseFilter] = useState('All')
  const [regionFilter, setRegionFilter] = useState('All')
  const [search, setSearch] = useState('')

  const seasons = ['All', ...Array.from(new Set(BATTLES.map((b) => b.season)))]
  const regions = ['All', ...Array.from(new Set(BATTLES.map((b) => b.region)))]
  const houses = ['All', 'Stark', 'Lannister', 'Targaryen', 'Baratheon', 'Tyrell', 'Greyjoy', 'Martell', 'Bolton', "Night's Watch"]

  const filtered = useMemo(() => {
    return BATTLES.filter((b) => {
      if (seasonFilter !== 'All' && b.season !== seasonFilter) return false
      if (regionFilter !== 'All' && b.region !== regionFilter) return false
      if (houseFilter !== 'All' && !b.houses.includes(houseFilter)) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          b.name.toLowerCase().includes(q) ||
          b.summary.toLowerCase().includes(q) ||
          b.characters.some((c) => c.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [seasonFilter, houseFilter, regionFilter, search])

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">MILITARY ANNALS OF THE SEVEN KINGDOMS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Battle <em>Chronicles</em>
          </h1>
          <p className="chronicle-subtitle">
            From the Field of Fire and the Ruby Ford to the Blackwater and the Long Night — filter by season, House, region, or commander.
          </p>
        </header>

        <div className="manuscript-panel" style={{ marginBottom: 32 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 14 }}>
            <input
              type="text"
              className="realm-input"
              placeholder="Filter by battle or character..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select className="realm-input" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} aria-label="Filter by Season or Era">
              {seasons.map((s) => (
                <option key={s} value={s} style={{ background: '#0e0c0a' }}>
                  Season/Era: {s}
                </option>
              ))}
            </select>
            <select className="realm-input" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} aria-label="Filter by Region">
              {regions.map((r) => (
                <option key={r} value={r} style={{ background: '#0e0c0a' }}>
                  Region: {r}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-bar" style={{ marginBottom: 0 }}>
            {houses.map((h) => (
              <button key={h} type="button" className={`filter-pill ${houseFilter === h ? 'active' : ''}`} onClick={() => setHouseFilter(h)}>
                {h}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2">
          {filtered.map((b) => (
            <article key={b.id} className="manuscript-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.26em', color: 'var(--gold)' }}>
                  <Swords size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  {b.year} · {b.region.toUpperCase()}
                </span>
                <span className={`canon-badge ${b.canon.includes('TV Canon Only') ? 'canon-badge--tv' : b.canon.includes('HOTD') ? 'canon-badge--hotd' : 'canon-badge--book'}`}>
                  {b.canon}
                </span>
              </div>

              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 23, color: 'var(--parchment-light)' }}>
                {b.name}
              </h2>
              <p style={{ fontSize: 13.5, color: 'var(--gold-bright)' }}>
                <strong>Outcome:</strong> {b.outcome}
              </p>
              <p style={{ fontSize: 15, color: 'var(--ash)' }}>{b.summary}</p>

              <div style={{ padding: 12, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(201,168,76,0.14)', fontSize: 13.5, color: 'var(--parchment-dim)' }}>
                <div>
                  <strong style={{ color: 'var(--parchment)' }}>Forces:</strong> {b.belligerents}
                </div>
                <div style={{ marginTop: 4 }}>
                  <strong style={{ color: 'var(--parchment)' }}>Notable Casualties:</strong> {b.casualties}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <span className="canon-badge">{b.season}</span>
                {b.characters.slice(0, 4).map((c) => (
                  <span key={c} className="canon-badge" style={{ borderColor: 'rgba(201,168,76,0.2)', color: 'var(--ash)' }}>
                    {c}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
