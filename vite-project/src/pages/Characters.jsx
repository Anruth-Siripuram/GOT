import { useMemo, useState } from 'react'
import { X, Network, Users, ExternalLink } from 'lucide-react'
import { CHARACTER_CATEGORIES, CHARACTERS, getCharacterById } from '../data/characters'
import { useRealm } from '../systems/RealmContext'
import Sigil from '../components/Sigil/Sigil'

const REL_COLORS = {
  family: '#8fafc4',
  alliance: '#5e9b52',
  marriage: '#d4a84b',
  rivalry: '#d95b26',
  betrayal: '#c0392b',
}

export default function Characters() {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [view, setView] = useState('database') // database | web
  const [selectedModal, setSelectedModal] = useState(null)
  const [webCenterId, setWebCenterId] = useState('eddard-stark')
  const { navigateRealm, triggerEasterEgg } = useRealm()

  const filtered = useMemo(() => {
    return CHARACTERS.filter((c) => {
      if (category !== 'All' && c.category !== category) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.house.toLowerCase().includes(q) ||
          c.titles.some((t) => t.toLowerCase().includes(q)) ||
          c.region.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [category, search])

  const centerChar = getCharacterById(webCenterId) || CHARACTERS[0]

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">DRAMATIS PERSONAE OF THE KNOWN WORLD</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Characters of <em>Westeros</em>
          </h1>
          <p className="chronicle-subtitle">
            Explore {CHARACTERS.length} canonical figures with explicit Book vs. TV continuity notes, or trace their alliances and betrayals in the Relationship Web.
          </p>
        </header>

        {/* View Toggle */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
          <button type="button" className={view === 'database' ? 'btn-forged' : 'btn-oath'} onClick={() => setView('database')}>
            <Users size={15} /> Character Database
          </button>
          <button type="button" className={view === 'web' ? 'btn-forged' : 'btn-oath'} onClick={() => setView('web')}>
            <Network size={15} /> Interactive Relationship Web
          </button>
        </div>

        {view === 'database' ? (
          <>
            <div className="manuscript-panel" style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, marginBottom: 16 }}>
                <input
                  type="text"
                  className="realm-input"
                  placeholder="Search character, title, house, or whisper a secret..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    const v = e.target.value.trim().toLowerCase()
                    if (['valar morghulis', 'hodor', 'chaos', 'dracarys', 'winter'].includes(v)) {
                      triggerEasterEgg(v)
                    }
                  }}
                  style={{ flex: '1 1 280px' }}
                />
                <span style={{ alignSelf: 'center', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)' }}>
                  SHOWING {filtered.length} OF {CHARACTERS.length}
                </span>
              </div>

              <div className="filter-bar" style={{ marginBottom: 0 }}>
                {CHARACTER_CATEGORIES.map((cat) => (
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
            </div>

            <div className="grid-3">
              {filtered.map((ch) => (
                <article
                  key={ch.id}
                  className="manuscript-panel interactive"
                  style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
                  onClick={() => setSelectedModal(ch)}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <Sigil type={ch.houseId} size={34} color="var(--gold)" />
                      <span
                        className={`canon-badge ${
                          ch.statusCanon.includes('Divergence')
                            ? 'canon-badge--book'
                            : ch.statusCanon.includes('HOTD')
                            ? 'canon-badge--hotd'
                            : 'canon-badge--tv'
                        }`}
                      >
                        {ch.statusCanon}
                      </span>
                    </div>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 21, color: 'var(--parchment-light)', marginBottom: 4 }}>
                      {ch.name}
                    </h2>
                    <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.22em', color: 'var(--gold)', marginBottom: 10 }}>
                      {ch.house.toUpperCase()}
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--ash)', marginBottom: 10 }}>
                      <strong style={{ color: 'var(--parchment)' }}>Title:</strong> {ch.titles[0]}
                    </p>
                    <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--ash-dim)' }}>
                      {ch.bio.slice(0, 140)}...
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid rgba(201,168,76,0.14)' }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold-dim)' }}>
                      INSPECT DOSSIER
                    </span>
                    <button
                      type="button"
                      className="filter-pill"
                      style={{ padding: '5px 10px', fontSize: 9 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        navigateRealm(`/characters/${ch.id}`, {
                          title: ch.name.toUpperCase(),
                          sub: ch.house.toUpperCase(),
                          sigil: ch.houseId,
                        })
                      }}
                    >
                      Cinematic Profile <ExternalLink size={10} style={{ marginLeft: 4 }} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          /* ─── INTERACTIVE CHARACTER RELATIONSHIP WEB ─── */
          <div className="manuscript-panel" style={{ padding: '32px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)' }}>
                  Bloodlines, Alliances & Betrayals
                </h2>
                <p style={{ fontStyle: 'italic', color: 'var(--ash)' }}>
                  Select any connected character node to recenter the web and trace Westeros’s tangled allegiances.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {Object.entries(REL_COLORS).map(([type, col]) => (
                  <span key={type} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontFamily: 'var(--font-heading)', letterSpacing: '0.16em', textTransform: 'uppercase', color: col }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: col, display: 'inline-block' }} />
                    {type}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Dynasty Presets */}
            <div className="filter-bar">
              {[
                ['eddard-stark', 'House Stark Web'],
                ['aerys-ii', 'House Targaryen Web'],
                ['tywin-lannister', 'House Lannister Web'],
                ['stannis-baratheon', 'House Baratheon Web'],
                ['jon-snow', 'Jon Snow Web'],
                ['daenerys-targaryen', 'Daenerys Web'],
              ].map(([cid, label]) => (
                <button
                  key={cid}
                  type="button"
                  className={`filter-pill ${webCenterId === cid ? 'active' : ''}`}
                  onClick={() => setWebCenterId(cid)}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Interactive SVG Relationship Graph */}
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox="0 0 820 460" style={{ width: '100%', minWidth: 560, height: 'auto', background: 'rgba(6,5,4,0.85)', border: '1px solid rgba(201,168,76,0.2)' }}>
                {/* Radial subtle rings */}
                <circle cx="410" cy="230" r="165" fill="none" stroke="rgba(201,168,76,0.12)" strokeDasharray="4 6" />
                <circle cx="410" cy="230" r="95" fill="none" stroke="rgba(201,168,76,0.08)" />

                {/* Edges */}
                {centerChar.relationships.map((rel, i) => {
                  const angle = (i / Math.max(1, centerChar.relationships.length)) * Math.PI * 2 - Math.PI / 2
                  const tx = 410 + Math.cos(angle) * 185
                  const ty = 230 + Math.sin(angle) * 155
                  const col = REL_COLORS[rel.type] || '#c9a84c'
                  const midX = (410 + tx) / 2
                  const midY = (230 + ty) / 2

                  return (
                    <g key={`${rel.target}-${i}`}>
                      <line
                        x1="410"
                        y1="230"
                        x2={tx}
                        y2={ty}
                        stroke={col}
                        strokeWidth="2"
                        strokeOpacity="0.75"
                        strokeDasharray={rel.type === 'betrayal' ? '6 4' : undefined}
                      />
                      <rect x={midX - 58} y={midY - 11} width="116" height="20" rx="2" fill="#0b0907" stroke={col} strokeOpacity="0.5" />
                      <text x={midX} y={midY + 3} textAnchor="middle" fill={col} fontSize="9" fontFamily="Cinzel, serif">
                        {rel.type.toUpperCase()}
                      </text>
                    </g>
                  )
                })}

                {/* Outer Character Nodes */}
                {centerChar.relationships.map((rel, i) => {
                  const angle = (i / Math.max(1, centerChar.relationships.length)) * Math.PI * 2 - Math.PI / 2
                  const tx = 410 + Math.cos(angle) * 185
                  const ty = 230 + Math.sin(angle) * 155
                  const col = REL_COLORS[rel.type] || '#c9a84c'
                  const linkedChar = getCharacterById(rel.target)

                  return (
                    <g
                      key={`node-${rel.target}-${i}`}
                      style={{ cursor: linkedChar ? 'pointer' : 'default' }}
                      onClick={() => linkedChar && setWebCenterId(linkedChar.id)}
                    >
                      <circle cx={tx} cy={ty} r="36" fill="#13100c" stroke={col} strokeWidth="2" />
                      <text x={tx} y={ty - 3} textAnchor="middle" fill="#f5e6c8" fontSize="10.5" fontFamily="Cinzel, serif">
                        {rel.name.split(' ')[0]}
                      </text>
                      <text x={tx} y={ty + 11} textAnchor="middle" fill="#a89d8b" fontSize="8.5" fontFamily="IM Fell English, serif">
                        {rel.name.split(' ').slice(1).join(' ') || ''}
                      </text>
                    </g>
                  )
                })}

                {/* Center Focal Node */}
                <g
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedModal(centerChar)}
                >
                  <circle cx="410" cy="230" r="52" fill="#1b160f" stroke="#e8c97a" strokeWidth="2.5" />
                  <text x="410" y="226" textAnchor="middle" fill="#f5e6c8" fontSize="12" fontFamily="Cinzel Decorative, serif">
                    {centerChar.name.split(' ')[0]}
                  </text>
                  <text x="410" y="242" textAnchor="middle" fill="#c9a84c" fontSize="9.5" fontFamily="Cinzel, serif">
                    {centerChar.name.split(' ').slice(1).join(' ')}
                  </text>
                </g>
              </svg>
            </div>

            {/* Selected Node Connection Details */}
            <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {centerChar.relationships.map((r, i) => (
                <div
                  key={`${r.target}-${i}`}
                  style={{
                    padding: 12,
                    background: 'rgba(12,11,9,0.85)',
                    borderLeft: `3px solid ${REL_COLORS[r.type] || '#c9a84c'}`,
                  }}
                >
                  <strong style={{ color: 'var(--parchment-light)', fontSize: 15 }}>{r.name}</strong>
                  <p style={{ fontSize: 13, color: 'var(--ash)', marginTop: 2 }}>{r.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Character Detail Modal */}
        {selectedModal && (
          <div className="realm-modal-backdrop" onClick={() => setSelectedModal(null)}>
            <div className="realm-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={selectedModal.name}>
              <button type="button" className="realm-modal-close" onClick={() => setSelectedModal(null)} aria-label="Close">
                <X size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
                <Sigil type={selectedModal.houseId} size={56} color="var(--gold)" />
                <div>
                  <span className="canon-badge" style={{ marginBottom: 6 }}>
                    {selectedModal.statusCanon}
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)' }}>
                    {selectedModal.name}
                  </h2>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.25em', color: 'var(--gold)' }}>
                    {selectedModal.house} · {selectedModal.region}
                  </p>
                </div>
              </div>

              <p style={{ color: 'var(--ash)', fontSize: 16, marginBottom: 18 }}>{selectedModal.bio}</p>

              <div className="grid-2" style={{ gap: 14, marginBottom: 18 }}>
                <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>TITLES</p>
                  <p style={{ fontSize: 14, color: 'var(--parchment)' }}>{selectedModal.titles.join(' · ')}</p>
                </div>
                <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>BIRTHPLACE & ALLEGIANCE</p>
                  <p style={{ fontSize: 14, color: 'var(--parchment)' }}>
                    {selectedModal.birthplace} — {selectedModal.allegiance}
                  </p>
                </div>
                <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>FATE / STATUS</p>
                  <p style={{ fontSize: 14, color: 'var(--parchment)' }}>{selectedModal.status}</p>
                </div>
                <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>FIRST APPEARANCE</p>
                  <p style={{ fontSize: 14, color: 'var(--parchment)' }}>{selectedModal.firstAppearance}</p>
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 8 }}>
                  NOTABLE QUOTES
                </p>
                {selectedModal.quotes.map((q) => (
                  <p key={q} style={{ fontStyle: 'italic', color: 'var(--parchment-light)', marginBottom: 6 }}>
                    &ldquo;{q}&rdquo;
                  </p>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-forged"
                  onClick={() => {
                    const ch = selectedModal
                    setSelectedModal(null)
                    navigateRealm(`/characters/${ch.id}`, { title: ch.name.toUpperCase(), sub: ch.house.toUpperCase(), sigil: ch.houseId })
                  }}
                >
                  Open Cinematic Character Page
                </button>
                <button
                  type="button"
                  className="btn-oath"
                  onClick={() => {
                    setWebCenterId(selectedModal.id)
                    setSelectedModal(null)
                    setView('web')
                  }}
                >
                  View in Relationship Web
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
