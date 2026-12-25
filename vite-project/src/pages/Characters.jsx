import { useMemo, useState } from 'react'
import { X, Network, Users, ExternalLink, Tv, BookOpen } from 'lucide-react'
import { CHARACTER_CATEGORIES, CHARACTERS, getCharacterById } from '../data/characters'
import { ADAPTATION_FILTERS, REPRESENTATION_FILTERS, getCharacterRepresentation } from '../data/characterRepresentations'
import { assetUrl } from '../utils/assetUrl'
import { useRealm } from '../systems/RealmContext'
import Sigil from '../components/Sigil/Sigil'
import '../components/CharacterVisuals/CharacterComparison.css'

const REL_COLORS = {
  family: '#8fafc4',
  alliance: '#5e9b52',
  marriage: '#d4a84b',
  rivalry: '#d95b26',
  betrayal: '#c0392b',
}

export default function Characters() {
  const [category, setCategory] = useState('All')
  const [repFilter, setRepFilter] = useState('all')
  const [adaptationFilter, setAdaptationFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [view, setView] = useState('database') // database | web
  const [selectedModal, setSelectedModal] = useState(null)
  const [webCenterId, setWebCenterId] = useState('eddard-stark')
  const { navigateRealm, triggerEasterEgg } = useRealm()

  const { repCounts, adaptationCounts } = useMemo(() => {
    const rCounts = { all: CHARACTERS.length, both: 0, tv: 0, book: 0, 'book-only': 0, 'tv-only': 0 }
    const aCounts = { all: CHARACTERS.length, got: 0, hotd: 0, 'novels-only': 0 }
    for (const c of CHARACTERS) {
      const r = getCharacterRepresentation(c.id)
      if (!r) continue
      if (r.presence === 'both') rCounts.both += 1
      if (r.tv) rCounts.tv += 1
      if (r.book) rCounts.book += 1
      if (r.presence === 'book-only') rCounts['book-only'] += 1
      if (r.presence === 'tv-only') rCounts['tv-only'] += 1

      const adapt = (r.tv?.adaptation || '').toLowerCase()
      if (adapt.includes('game of thrones')) aCounts.got += 1
      if (adapt.includes('house of the dragon')) aCounts.hotd += 1
      if (!r.tv) aCounts['novels-only'] += 1
    }
    return { repCounts: rCounts, adaptationCounts: aCounts }
  }, [])

  const filtered = useMemo(() => {
    return CHARACTERS.filter((c) => {
      if (category !== 'All' && c.category !== category) return false
      const rep = getCharacterRepresentation(c.id)
      if (repFilter === 'both' && rep?.presence !== 'both') return false
      if (repFilter === 'tv' && !rep?.tv) return false
      if (repFilter === 'book' && !rep?.book) return false
      if (repFilter === 'book-only' && rep?.presence !== 'book-only') return false
      if (repFilter === 'tv-only' && rep?.presence !== 'tv-only') return false

      const adapt = (rep?.tv?.adaptation || '').toLowerCase()
      if (adaptationFilter === 'got' && !adapt.includes('game of thrones')) return false
      if (adaptationFilter === 'hotd' && !adapt.includes('house of the dragon')) return false
      if (adaptationFilter === 'novels-only' && rep?.tv) return false

      if (search.trim()) {
        const q = search.toLowerCase()
        const actorMatch = rep?.tv?.actor?.toLowerCase().includes(q)
        const adaptMatch = adapt.includes(q)
        const sourceMatch = rep?.book?.source?.toLowerCase().includes(q)
        const altMatch = c.alternateNames?.some((n) => n.toLowerCase().includes(q))
        return (
          c.name.toLowerCase().includes(q) ||
          Boolean(altMatch) ||
          c.house.toLowerCase().includes(q) ||
          c.titles.some((t) => t.toLowerCase().includes(q)) ||
          c.region.toLowerCase().includes(q) ||
          Boolean(actorMatch) ||
          Boolean(adaptMatch) ||
          Boolean(sourceMatch)
        )
      }
      return true
    })
  }, [category, repFilter, adaptationFilter, search])

  const selectedModalRep = selectedModal ? getCharacterRepresentation(selectedModal.id) : null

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
            Explore {CHARACTERS.length} canonical figures with side-by-side TV Series and Book Representations, or trace their alliances and betrayals in the Relationship Web.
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
                  placeholder="Search character, actor, title, house, or whisper a secret..."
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

              {/* Representation Presence Filter */}
              <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid rgba(201,168,76,0.16)' }}>
                <span style={{ display: 'block', fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.26em', color: 'var(--gold-dim)', marginBottom: 8 }}>
                  FILTER BY REPRESENTATION
                </span>
                <div className="filter-bar" style={{ marginBottom: 0 }}>
                  {REPRESENTATION_FILTERS.map((rf) => (
                    <button
                      key={rf.id}
                      type="button"
                      className={`filter-pill ${repFilter === rf.id ? 'active' : ''}`}
                      onClick={() => setRepFilter(rf.id)}
                    >
                      {rf.label} ({repCounts[rf.id]})
                    </button>
                  ))}
                </div>
              </div>

              {/* Adaptation / Era Filter */}
              <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid rgba(201,168,76,0.16)' }}>
                <span style={{ display: 'block', fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.26em', color: 'var(--gold-dim)', marginBottom: 8 }}>
                  FILTER BY ADAPTATION &amp; SOURCE
                </span>
                <div className="filter-bar" style={{ marginBottom: 0 }}>
                  {ADAPTATION_FILTERS.map((af) => (
                    <button
                      key={af.id}
                      type="button"
                      className={`filter-pill ${adaptationFilter === af.id ? 'active' : ''}`}
                      onClick={() => setAdaptationFilter(af.id)}
                    >
                      {af.label} ({adaptationCounts[af.id]})
                    </button>
                  ))}
                </div>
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
              {filtered.map((ch, idx) => {
                const rep = getCharacterRepresentation(ch.id)
                const imgLoading = idx < 6 ? 'eager' : 'lazy'
                return (
                <article
                  key={ch.id}
                  className="manuscript-panel interactive"
                  style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
                  onClick={() => setSelectedModal(ch)}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <Sigil type={ch.houseId} size={30} color="var(--gold)" />
                      <span
                        className={`canon-badge ${
                          ch.statusCanon.includes('Divergence') || ch.statusCanon.includes('Book Canon Only')
                            ? 'canon-badge--book'
                            : ch.statusCanon.includes('HOTD')
                            ? 'canon-badge--hotd'
                            : 'canon-badge--tv'
                        }`}
                      >
                        {ch.statusCanon}
                      </span>
                    </div>

                    {/* Side-by-Side TV Series & Book Mini-Portrait Strip */}
                    {rep && (
                      <div className="char-dual-strip">
                        <div className="char-dual-slot char-dual-slot--tv">
                          {rep.tv ? (
                            rep.tv.image ? (
                              <>
                                <img
                                  src={assetUrl(rep.tv.image)}
                                  alt={`${ch.name} — ${rep.tv.actor} (${rep.tv.adaptation})`}
                                  loading={imgLoading}
                                  decoding="async"
                                  style={{ objectPosition: rep.tv.objectPosition || 'center 18%' }}
                                />
                                <span className="char-dual-label">TV SERIES</span>
                              </>
                            ) : (
                              <div className="char-dual-absent">
                                <Tv size={16} color="rgba(201,168,76,0.55)" />
                                <span>TV Still Pending</span>
                              </div>
                            )
                          ) : (
                            <div className="char-dual-absent">
                              <Tv size={16} color="rgba(201,168,76,0.45)" />
                              <span>No TV Adaptation</span>
                            </div>
                          )}
                        </div>
                        <div className="char-dual-slot char-dual-slot--book">
                          {rep.book ? (
                            rep.book.image ? (
                              <>
                                <img
                                  src={assetUrl(rep.book.image)}
                                  alt={`${ch.name} — Book Representation`}
                                  loading={imgLoading}
                                  decoding="async"
                                  style={{ objectPosition: rep.book.objectPosition || 'center 18%' }}
                                />
                                <span className="char-dual-label">BOOKS</span>
                              </>
                            ) : (
                              <div className="char-dual-absent">
                                <BookOpen size={16} color="rgba(143,175,196,0.55)" />
                                <span>Book Art Pending</span>
                              </div>
                            )
                          ) : (
                            <div className="char-dual-absent">
                              <BookOpen size={16} color="rgba(143,175,196,0.55)" />
                              <span>TV Exclusive</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 21, color: 'var(--parchment-light)', marginBottom: 4 }}>
                      {ch.name}
                    </h2>
                    {ch.alternateNames?.length > 0 && (
                      <p style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--ash-dim)', marginBottom: 4 }}>
                        aka {ch.alternateNames.join(' · ')}
                      </p>
                    )}
                    <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.22em', color: 'var(--gold)', marginBottom: 8 }}>
                      {ch.house.toUpperCase()}
                    </p>
                    {rep?.tv && (
                      <p className="char-rep-meta">
                        <strong>TV:</strong> {rep.tv.actor} ({rep.tv.adaptation.replace(' (HBO)', '')})
                      </p>
                    )}
                    <p style={{ fontSize: 13.5, color: 'var(--ash)', marginBottom: 8 }}>
                      <strong style={{ color: 'var(--parchment)' }}>Title:</strong> {ch.titles[0]}
                    </p>
                    <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash-dim)' }}>
                      {ch.bio.slice(0, 125)}...
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid rgba(201,168,76,0.14)' }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold-dim)' }}>
                      COMPARE TV &amp; BOOK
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
                      Full Dossier <ExternalLink size={10} style={{ marginLeft: 4 }} />
                    </button>
                  </div>
                </article>
                )
              })}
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
                ['rhaenyra-targaryen', 'Dance: The Blacks'],
                ['alicent-hightower', 'Dance: The Greens'],
                ['corlys-velaryon', 'House Velaryon'],
                ['doran-martell', 'Dorne & Sunspear'],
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
            <div className="realm-scroll-x">
              <svg viewBox="0 0 820 460" style={{ width: '100%', minWidth: 560, height: 'auto', display: 'block', background: 'rgba(6,5,4,0.85)', border: '1px solid rgba(201,168,76,0.2)' }}>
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

              {selectedModalRep && (
                <div className="char-dual-strip" style={{ maxWidth: 440, margin: '0 auto 18px' }}>
                  <div className="char-dual-slot char-dual-slot--tv">
                    {selectedModalRep.tv ? (
                      selectedModalRep.tv.image ? (
                        <>
                          <img
                            src={assetUrl(selectedModalRep.tv.image)}
                            alt={`${selectedModal.name} — ${selectedModalRep.tv.actor}`}
                            style={{ objectPosition: selectedModalRep.tv.objectPosition || 'center 18%' }}
                          />
                          <span className="char-dual-label">TV · {selectedModalRep.tv.actor.split(' (')[0]}</span>
                        </>
                      ) : (
                        <div className="char-dual-absent">
                          <Tv size={18} color="rgba(201,168,76,0.55)" />
                          <span>TV Still Pending</span>
                        </div>
                      )
                    ) : (
                      <div className="char-dual-absent">
                        <Tv size={18} color="rgba(201,168,76,0.45)" />
                        <span>No TV Adaptation</span>
                      </div>
                    )}
                  </div>
                  <div className="char-dual-slot char-dual-slot--book">
                    {selectedModalRep.book ? (
                      selectedModalRep.book.image ? (
                        <>
                          <img
                            src={assetUrl(selectedModalRep.book.image)}
                            alt={`${selectedModal.name} — Book Representation`}
                            style={{ objectPosition: selectedModalRep.book.objectPosition || 'center 18%' }}
                          />
                          <span className="char-dual-label">BOOK CANON</span>
                        </>
                      ) : (
                        <div className="char-dual-absent">
                          <BookOpen size={18} color="rgba(143,175,196,0.55)" />
                          <span>Book Art Pending</span>
                        </div>
                      )
                    ) : (
                      <div className="char-dual-absent">
                        <BookOpen size={18} color="rgba(143,175,196,0.55)" />
                        <span>TV Exclusive</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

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
