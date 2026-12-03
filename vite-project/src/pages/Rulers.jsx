import { useMemo, useState } from 'react'
import {
  Search,
  Crown,
  Flame,
  Swords,
  ArrowRight,
  ScrollText,
  X,
  Scale,
  BookOpen,
} from 'lucide-react'
import { RULERS, RULER_DYNASTIES, RULER_CATEGORIES, ROYAL_ARCHIVE_COUNTS } from '../data/rulers'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import RulerPortrait from '../components/RulerPortrait/RulerPortrait'
import './Rulers.css'

const DYNASTY_ERAS = [
  {
    key: 'Targaryen',
    label: 'Targaryen Dynasty',
    span: '1 AC – 283 AC',
    detail: '17 Kings + Queen Rhaenyra (Contested)',
    accent: 'targaryen',
  },
  {
    key: 'Baratheon',
    label: 'Baratheon Dynasty',
    span: '283 AC – 303 AC',
    detail: 'Robert I · Joffrey I · Tommen I',
    accent: 'baratheon',
  },
  {
    key: 'Lannister',
    label: 'Lannister Rule',
    span: '303 AC – 305 AC (TV)',
    detail: 'Cersei I Lannister',
    accent: 'lannister',
  },
  {
    key: 'Targaryen-Restore',
    filterKey: 'Targaryen',
    label: 'Dragon Restoration',
    span: '305 AC (TV)',
    detail: 'Daenerys I Targaryen',
    accent: 'targaryen',
  },
  {
    key: 'Stark',
    label: 'Six Kingdoms (Elective)',
    span: '305 AC+ (TV)',
    detail: 'Bran I Stark · Great Council',
    accent: 'stark',
  },
]

function getCanonBadgeClass(canon = '') {
  const lower = canon.toLowerCase()
  if (lower.includes('tv canon only')) return 'canon-badge canon-badge--tv'
  if (lower.includes('hotd')) return 'canon-badge canon-badge--hotd'
  if (lower.includes('book canon')) return 'canon-badge canon-badge--book'
  return 'canon-badge'
}

export default function Rulers() {
  const [searchQuery, setSearchQuery] = useState('')
  const [dynastyFilter, setDynastyFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const { chronicle, navigateRealm } = useRealm()
  const continuity = chronicle.continuityMode || 'both'

  const filteredRulers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return RULERS.filter((r) => {
      if (dynastyFilter !== 'ALL' && r.dynastyKey !== dynastyFilter) return false
      if (categoryFilter !== 'ALL' && !(r.categories || []).includes(categoryFilter)) return false
      if (!q) return true

      const haystack = [
        r.name,
        r.shortName,
        r.epithet,
        r.house,
        r.dynasty,
        r.dynastyKey,
        r.reign,
        r.statusType,
        r.canon,
        r.summary,
        r.dragon,
        ...(r.titles || []),
        ...(r.majorWars || []),
        ...(r.majorBattles || []),
        ...(r.majorConflicts || []),
        ...(r.handsOfTheKing || []).map((h) => `${h.name} ${h.house}`),
        ...(r.dragons || []).map((d) => d.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(q)
    })
  }, [searchQuery, dynastyFilter, categoryFilter])

  const hasActiveFilters =
    searchQuery.trim() !== '' || dynastyFilter !== 'ALL' || categoryFilter !== 'ALL'

  const openRuler = (id) => {
    soundEngine.playClick()
    navigateRealm(`/rulers/${id}`)
  }

  const handleDynastyClick = (key) => {
    soundEngine.playClick()
    setDynastyFilter((prev) => (prev === key && key !== 'ALL' ? 'ALL' : key))
  }

  const handleCategoryClick = (cat) => {
    soundEngine.playClick()
    setCategoryFilter((prev) => (prev === cat && cat !== 'ALL' ? 'ALL' : cat))
  }

  const resetFilters = () => {
    soundEngine.playClick()
    setSearchQuery('')
    setDynastyFilter('ALL')
    setCategoryFilter('ALL')
  }

  return (
    <div className="realm-page rulers-archive-page">
      <div className="realm-container">
        {/* Royal Archive Masthead */}
        <header className="chronicle-header rulers-masthead">
          <span className="chronicle-eyebrow">THE ROYAL ARCHIVE · CITADEL CHRONICLES</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">The Rulers of Westeros</h1>
          <p className="chronicle-subtitle">
            From the Conquest to the Six Kingdoms — explore every monarch and contested claimant who sat or fought for the Iron Throne from 1 AC to 305 AC.
          </p>

          <div className="rulers-archive-stats">
            <span className="realm-badge">
              <Crown size={12} /> {ROYAL_ARCHIVE_COUNTS.total} Royal Dossiers
            </span>
            <span className="realm-badge">
              {ROYAL_ARCHIVE_COUNTS.officialMonarchs} Official Monarchs
            </span>
            <span className="realm-badge rulers-badge-contested">
              <Scale size={12} /> {ROYAL_ARCHIVE_COUNTS.contestedClaimants} Contested Claimant (Rhaenyra)
            </span>
            <span className="realm-badge">
              <ScrollText size={12} /> 1 AC – 305 AC
            </span>
            <span className="realm-badge">
              <BookOpen size={12} /> Continuity: {continuity.toUpperCase()}
            </span>
          </div>
        </header>

        {/* Visual Dynasty Succession Timeline */}
        <section className="parchment-panel rulers-timeline-panel" aria-label="Dynastic Succession Timeline">
          <div className="rulers-panel-head">
            <div>
              <span className="rulers-panel-eyebrow">SUCCESSION OF THE IRON THRONE</span>
              <h2 className="rulers-panel-title">Dynastic Eras &amp; Royal Chronology</h2>
            </div>
            <span className="rulers-panel-hint">Select an era to filter or pick any monarch below</span>
          </div>

          <div className="dynasty-chain" role="list">
            {DYNASTY_ERAS.map((era, index) => {
              const targetFilter = era.filterKey || era.key
              const isSelected = dynastyFilter === targetFilter
              return (
                <div key={era.key} className="dynasty-chain-item" role="listitem">
                  <button
                    type="button"
                    className={`dynasty-era-card dynasty-era-card--${era.accent} ${isSelected ? 'active' : ''}`}
                    onClick={() => handleDynastyClick(targetFilter)}
                  >
                    <span className="dynasty-era-span">{era.span}</span>
                    <strong className="dynasty-era-label">{era.label}</strong>
                    <span className="dynasty-era-detail">{era.detail}</span>
                  </button>
                  {index < DYNASTY_ERAS.length - 1 && (
                    <span className="dynasty-chain-arrow" aria-hidden="true">→</span>
                  )}
                </div>
              )
            })}
          </div>

          {/* Quick Chronology Ribbon for all 24 Rulers — Dance of the Dragons grouped as a Contested Pair */}
          <div className="chronology-ribbon-wrap">
            <div className="chronology-ribbon" role="navigation" aria-label="Jump directly to any monarch">
              {RULERS.map((r) => {
                if (r.id === 'aegon-ii') return null
                if (r.id === 'rhaenyra-i') {
                  const aegonII = RULERS.find((x) => x.id === 'aegon-ii')
                  return (
                    <div
                      key="dance-pair"
                      className="chronology-contested-group"
                      aria-label="Contested Succession: Dance of the Dragons (129–131 AC)"
                    >
                      <span className="chronology-contested-label">⚔ CONTESTED · 129–131 AC</span>
                      <div className="chronology-contested-pair">
                        <button
                          type="button"
                          className="chronology-node chronology-node--blacks"
                          onClick={() => openRuler(r.id)}
                        >
                          <span className="chronology-node-num">BLACKS · CLAIMANT</span>
                          <span className="chronology-node-name">{r.shortName}</span>
                          <span className="chronology-node-reign">129–130 AC</span>
                        </button>
                        {aegonII && (
                          <button
                            type="button"
                            className="chronology-node chronology-node--greens"
                            onClick={() => openRuler(aegonII.id)}
                          >
                            <span className="chronology-node-num">GREENS · KING VI</span>
                            <span className="chronology-node-name">{aegonII.shortName}</span>
                            <span className="chronology-node-reign">129–131 AC</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                }

                const officialNum = r.order > 6 ? r.order - 1 : r.order
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={`chronology-node ${r.canon.includes('TV Canon Only') ? 'chronology-node--tv' : ''}`}
                    onClick={() => openRuler(r.id)}
                  >
                    <span className="chronology-node-num">#{officialNum}</span>
                    <span className="chronology-node-name">{r.shortName}</span>
                    <span className="chronology-node-reign">{r.reign.replace(' (TV Canon)', ' · TV')}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Contested Succession Spotlight: The Dance of the Dragons */}
        <section className="parchment-panel dance-spotlight" aria-label="Contested Succession: The Dance of the Dragons">
          <div className="rulers-panel-head">
            <div>
              <span className="rulers-panel-eyebrow">CONTESTED SUCCESSION · 129 AC – 131 AC</span>
              <h2 className="rulers-panel-title">
                <Scale size={18} /> The Dance of the Dragons — Rival Claims
              </h2>
            </div>
            <span className="canon-badge canon-badge--hotd">Book &amp; HOTD Canon</span>
          </div>

          <p className="dance-intro">
            When King Viserys I died, his sworn heir Princess Rhaenyra and his eldest son Aegon II were crowned simultaneously in a devastating civil war. Though later royal chronicles count Aegon II in the numbered succession, the Citadel preserves Queen Rhaenyra’s reign as an essential contested claim.
          </p>

          <div className="dance-tree">
            <button
              type="button"
              className="dance-node dance-node--root"
              onClick={() => openRuler('viserys-i')}
            >
              <span className="dance-node-tag">PREDECESSOR · 103–129 AC</span>
              <strong>Viserys I Targaryen</strong>
              <span>Swore lords to Princess Rhaenyra as heir</span>
            </button>

            <div className="dance-split-branch" aria-hidden="true">
              <span className="dance-branch-line" />
              <span className="dance-branch-vs">VS</span>
              <span className="dance-branch-line" />
            </div>

            <div className="dance-claimants-row">
              <button
                type="button"
                className="dance-node dance-node--blacks"
                onClick={() => openRuler('rhaenyra-i')}
              >
                <span className="dance-node-tag">THE BLACKS · CONTESTED QUEEN REGNANT</span>
                <strong>Rhaenyra Targaryen</strong>
                <span>Crowned on Dragonstone · Held King’s Landing (129–130 AC) · Dragon: Syrax</span>
                <span className="dance-node-cta">Inspect Reign <ArrowRight size={13} /></span>
              </button>

              <button
                type="button"
                className="dance-node dance-node--greens"
                onClick={() => openRuler('aegon-ii')}
              >
                <span className="dance-node-tag">THE GREENS · CONTESTED KING</span>
                <strong>Aegon II Targaryen</strong>
                <span>Crowned in the Dragonpit · Reigned 129–131 AC · Dragon: Sunfyre</span>
                <span className="dance-node-cta">Inspect Reign <ArrowRight size={13} /></span>
              </button>
            </div>

            <div className="dance-converge-arrow" aria-hidden="true">↓</div>

            <button
              type="button"
              className="dance-node dance-node--successor"
              onClick={() => openRuler('aegon-iii')}
            >
              <span className="dance-node-tag">RECONCILIATION · 131–157 AC</span>
              <strong>Aegon III Targaryen — The Dragonbane</strong>
              <span>Rhaenyra’s son married to Aegon II’s daughter Jaehaera to reunite the realm</span>
            </button>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section className="parchment-panel rulers-controls-panel" aria-label="Search and Filter Rulers">
          <div className="rulers-search-row">
            <div className="rulers-search-box">
              <Search size={16} className="rulers-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="realm-input rulers-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search monarch, epithet, house, dragon, Hand, or war (e.g. "Conqueror", "Mad King", "Dorne", "Dance")...'
                aria-label="Search rulers of Westeros"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="rulers-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="rulers-result-meta">
              <span>
                Showing <strong>{filteredRulers.length}</strong> of {RULERS.length} entries
              </span>
              {hasActiveFilters && (
                <button type="button" className="btn-oath rulers-reset-btn" onClick={resetFilters}>
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          <div className="rulers-filter-groups">
            <div className="rulers-filter-group">
              <span className="rulers-filter-label">DYNASTY</span>
              <div className="filter-bar">
                {RULER_DYNASTIES.map((dyn) => (
                  <button
                    key={dyn}
                    type="button"
                    className={`filter-pill ${dynastyFilter === dyn ? 'active' : ''}`}
                    onClick={() => handleDynastyClick(dyn)}
                  >
                    {dyn}
                  </button>
                ))}
              </div>
            </div>

            <div className="rulers-filter-group">
              <span className="rulers-filter-label">ARCHIVAL CLASSIFICATION</span>
              <div className="filter-bar">
                {RULER_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${categoryFilter === cat ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Royal Records Grid */}
        {filteredRulers.length === 0 ? (
          <section className="parchment-panel rulers-empty-state">
            <Crown size={32} color="var(--gold)" />
            <h3>No Royal Records Match Your Query</h3>
            <p>
              The Citadel holds no monarch matching “{searchQuery || `${dynastyFilter} / ${categoryFilter}`}”. Try searching by epithet, dynasty, dragon, or Hand of the King.
            </p>
            <button type="button" className="btn-forged" onClick={resetFilters}>
              Show All 24 Rulers
            </button>
          </section>
        ) : (
          <section className="rulers-grid" aria-label="Monarchs of Westeros">
            {filteredRulers.map((r) => {
              const isContested = r.id === 'rhaenyra-i' || r.id === 'aegon-ii'
              const hasDragon = Array.isArray(r.dragons) && r.dragons.length > 0
              const primaryHand = r.handsOfTheKing?.[0]?.name || 'None recorded'

              return (
                <article
                  key={r.id}
                  className={`ruler-card ${isContested ? 'ruler-card--contested' : ''} ruler-card--${(r.dynastyKey || 'targaryen').toLowerCase()}`}
                >
                  <div className="ruler-card-top">
                    <RulerPortrait ruler={r} size="card" />

                    <div className="ruler-card-head">
                      <div className="ruler-card-badges">
                        <span className="realm-badge">{r.house}</span>
                        <span className={getCanonBadgeClass(r.canon)}>{r.canon}</span>
                        <span className={isContested ? 'ruler-contested-pill' : 'ruler-status-pill'}>
                          {r.statusType}
                        </span>
                      </div>

                      <h3 className="ruler-card-name">
                        <button
                          type="button"
                          className="ruler-card-name-btn"
                          onClick={() => openRuler(r.id)}
                        >
                          {r.name}
                        </button>
                      </h3>

                      <p className="ruler-card-epithet">{r.epithet}</p>

                      <div className="ruler-card-reign-row">
                        <span>{r.dynasty}</span>
                        <span className="ruler-dot">·</span>
                        <span>{r.reign}</span>
                        <span className="ruler-dot">·</span>
                        <span>{r.reignLength}</span>
                      </div>
                    </div>
                  </div>

                  <p className="ruler-card-summary">{r.summary}</p>

                  <div className="ruler-card-meta-grid">
                    <div className="ruler-card-meta-item">
                      <span className="ruler-meta-label">
                        <Flame size={11} /> DRAGON
                      </span>
                      <span className="ruler-meta-val">
                        {hasDragon ? r.dragons.map((d) => d.name).join(', ') : 'No Dragon Recorded'}
                      </span>
                    </div>
                    <div className="ruler-card-meta-item">
                      <span className="ruler-meta-label">
                        <Swords size={11} /> NOTABLE HAND
                      </span>
                      <span className="ruler-meta-val">{primaryHand}</span>
                    </div>
                  </div>

                  <div className="ruler-card-succession">
                    <span>
                      <strong>From:</strong> {r.predecessor ? r.predecessor.name : 'Founder of the Iron Throne'}
                    </span>
                    <span className="ruler-card-arrow" aria-hidden="true">→</span>
                    <span>
                      <strong>To:</strong> {r.successor ? r.successor.name : 'Elective Monarchy'}
                    </span>
                  </div>

                  <div className="ruler-card-footer">
                    <div className="ruler-authority-mini">
                      <span>AUTHORITY {r.strength}/100</span>
                      <div className="stat-bar-track">
                        <div className="stat-bar-fill" style={{ width: `${r.strength}%` }} />
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-forged ruler-view-btn"
                      onClick={() => openRuler(r.id)}
                    >
                      View Reign <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}
