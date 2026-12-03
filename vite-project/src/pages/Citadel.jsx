import { useMemo, useState } from 'react'
import { Search, BookOpen, ArrowRight } from 'lucide-react'
import { HOUSES } from '../data/houses'
import { CHARACTERS } from '../data/characters'
import { DRAGONS } from '../data/dragons'
import { BATTLES } from '../data/battles'
import { LOCATIONS } from '../data/locations'
import { WEAPONS } from '../data/weapons'
import { RULERS } from '../data/rulers'
import { RELIGIONS } from '../data/religions'
import { ORGANIZATIONS } from '../data/organizations'
import { useRealm } from '../systems/RealmContext'

const ALL_ENTRIES = [
  ...CHARACTERS.map((c) => ({
    id: `c-${c.id}`,
    type: 'Character',
    title: c.name,
    subtitle: `${c.title} · House ${c.house?.toUpperCase?.() || ''}`,
    summary: c.bio || c.role || '',
    canon: c.bookVsShow ? 'Book & TV Divergence Noted' : 'Shared Canon',
    route: `/characters/${c.id}`,
  })),
  ...HOUSES.map((h) => ({
    id: `h-${h.id}`,
    type: 'House',
    title: h.fullName || `House ${h.name}`,
    subtitle: `${h.region} · "${h.words}"`,
    summary: h.history || h.lore || '',
    canon: 'Book & TV Canon',
    route: `/houses/${h.id}`,
  })),
  ...DRAGONS.map((d) => ({
    id: `d-${d.id}`,
    type: 'Dragon',
    title: d.name,
    subtitle: `${d.era} · Rider: ${d.riders?.join(', ') || 'Wild'}`,
    summary: d.lore || d.description || '',
    canon: 'Shared Canon',
    route: '/dragons',
  })),
  ...BATTLES.map((b) => ({
    id: `b-${b.id}`,
    type: 'Battle',
    title: b.name,
    subtitle: `${b.year} · ${b.conflict}`,
    summary: b.summary || b.outcome || '',
    canon: b.canon || 'Shared Canon',
    route: '/battles',
  })),
  ...LOCATIONS.map((l) => ({
    id: `l-${l.id}`,
    type: 'Location',
    title: l.name,
    subtitle: `${l.region} · ${l.house || l.type || 'Stronghold'}`,
    summary: l.description || l.lore || '',
    canon: 'Book & TV Canon',
    route: '/map',
  })),
  ...WEAPONS.map((w) => ({
    id: `w-${w.id}`,
    type: 'Weapon',
    title: w.name,
    subtitle: `${w.material} · ${w.house}`,
    summary: w.history || w.significance || '',
    canon: w.continuityDiff ? 'Book & TV Noted' : 'Shared Canon',
    route: '/weapons',
  })),
  ...RULERS.map((r) => ({
    id: `r-${r.id}`,
    type: 'Ruler',
    title: r.name,
    subtitle: `${r.reign} · ${r.epithet || r.dynasty}`,
    summary: r.summary,
    canon: r.canon,
    route: `/rulers/${r.id}`,
  })),
  ...RELIGIONS.map((rel) => ({
    id: `rel-${rel.id}`,
    type: 'Religion',
    title: rel.name,
    subtitle: `${rel.epithet} · ${rel.symbol}`,
    summary: rel.beliefs,
    canon: rel.canon,
    route: '/religions',
  })),
  ...ORGANIZATIONS.map((o) => ({
    id: `org-${o.id}`,
    type: 'Organization',
    title: o.name,
    subtitle: `${o.hq} · ${o.motto}`,
    summary: o.purpose,
    canon: o.canon,
    route: '/organizations',
  })),
]

const CATEGORIES = ['All', 'Character', 'House', 'Dragon', 'Battle', 'Location', 'Weapon', 'Ruler', 'Religion', 'Organization']

export default function Citadel() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const { chronicle, setContinuityMode, navigateRealm } = useRealm()
  const continuity = chronicle.continuityMode || 'both'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_ENTRIES.filter((item) => {
      if (category !== 'All' && item.type !== category) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      )
    })
  }, [query, category])

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">OLDTOWN · CONCLAVE OF ARCHMAESTERS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">The Citadel — Maester Library</h1>
          <p className="chronicle-subtitle">
            Instant cross-encyclopedia search across {ALL_ENTRIES.length} scrolls covering characters, great houses, dragons, battles, strongholds, Valyrian blades, monarchs, faiths, and sworn orders.
          </p>
        </header>

        <section className="parchment-panel" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 16 }}>
            <div style={{ position: 'relative', flex: '1 1 280px' }}>
              <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gold-dim)' }} />
              <input
                type="text"
                className="realm-input"
                style={{ width: '100%', paddingLeft: 40 }}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any person, house, dragon, battle, sword, faith, or region..."
              />
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <BookOpen size={14} style={{ color: 'var(--gold)' }} />
              {['both', 'book', 'tv'].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`filter-pill ${continuity === m ? 'active' : ''}`}
                  onClick={() => setContinuityMode(m)}
                >
                  {m === 'both' ? 'ALL CANON' : m === 'book' ? 'BOOKS' : 'TV'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold-dim)', marginBottom: 14 }}>
          SHOWING {filtered.length} OF {ALL_ENTRIES.length} ARCHIVED SCROLLS
        </p>

        <div className="realm-grid-3">
          {filtered.slice(0, 60).map((entry) => (
            <article key={entry.id} className="parchment-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span className="realm-badge">{entry.type}</span>
                  <span style={{ fontSize: 10, fontFamily: 'var(--font-heading)', letterSpacing: '0.14em', color: 'var(--gold-dim)' }}>
                    {entry.canon}
                  </span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--parchment-light)', marginBottom: 4 }}>
                  {entry.title}
                </h3>
                <p style={{ fontStyle: 'italic', color: 'var(--gold-bright)', fontSize: 13, marginBottom: 8 }}>
                  {entry.subtitle}
                </p>
                <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ash)', margin: 0 }}>
                  {entry.summary.length > 165 ? `${entry.summary.slice(0, 165)}…` : entry.summary}
                </p>
              </div>

              <button
                type="button"
                className="btn-oath"
                style={{ alignSelf: 'flex-start', padding: '7px 14px' }}
                onClick={() => navigateRealm(entry.route)}
              >
                Open Scroll <ArrowRight size={13} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
