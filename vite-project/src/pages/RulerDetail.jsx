import { useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Crown,
  Flame,
  Swords,
  Shield,
  Skull,
  ScrollText,
  BookOpen,
  Scale,
  Users,
  CheckCircle2,
  AlertTriangle,
  Quote,
  Landmark,
  GitBranch,
  History,
} from 'lucide-react'
import { RULERS, ROYAL_ARCHIVE_COUNTS, getRulerById } from '../data/rulers'
import { CHARACTERS } from '../data/characters'
import { HOUSES } from '../data/houses'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import RulerPortrait from '../components/RulerPortrait/RulerPortrait'
import './RulerDetail.css'

const HONORIFIC_RE =
  /^(King|Queen|Good Queen|Prince|Princess|Lord|Lady|Ser|Grand Maester|Archmaester|Maester|Septon|Septa|Khal|The)\s+/i

const LATE_ERA_CHAR_IDS = new Set([
  'daenerys-targaryen',
  'viserys-targaryen',
  'rhaegar-targaryen',
  'aerys-ii',
  'eddard-stark',
  'catelyn-stark',
  'robb-stark',
  'sansa-stark',
  'arya-stark',
  'bran-stark',
  'jon-snow',
  'robert-baratheon',
  'stannis-baratheon',
  'renly-baratheon',
  'joffrey-baratheon',
  'tywin-lannister',
  'tyrion-lannister',
  'cersei-lannister',
  'jaime-lannister',
  'margaery-tyrell',
  'olenna-tyrell',
  'jon-arryn',
  'petyr-baelish',
  'varys',
  'samwell-tarly',
  'brienne-of-tarth',
  'davos-seaworth',
  'euron-greyjoy',
  'night-king',
])

const DANCE_ERA_CHAR_IDS = new Set(['rhaenyra-targaryen', 'daemon-targaryen'])

function getCanonBadgeClass(canon = '') {
  const lower = canon.toLowerCase()
  if (lower.includes('tv canon only')) return 'canon-badge canon-badge--tv'
  if (lower.includes('hotd')) return 'canon-badge canon-badge--hotd'
  if (lower.includes('book canon')) return 'canon-badge canon-badge--book'
  return 'canon-badge'
}

function normalizePersonLabel(raw) {
  if (!raw) return ''
  let text = String(raw).replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim()
  while (HONORIFIC_RE.test(text)) {
    text = text.replace(HONORIFIC_RE, '').trim()
  }
  return text.toLowerCase()
}

function buildCharacterAliases(character) {
  const base = character.name.toLowerCase()
  const withoutNick = base.replace(/"[^"]*"\s*/g, '').replace(/\s+/g, ' ').trim()
  const strippedBase = normalizePersonLabel(base)
  const strippedNoNick = normalizePersonLabel(withoutNick)
  const aliases = new Set([base, withoutNick, strippedBase, strippedNoNick])
  if (character.id === 'catelyn-stark') {
    aliases.add('catelyn tully')
    aliases.add('catelyn stark')
  }
  if (character.id === 'maester-aemon') {
    aliases.add('maester aemon')
    aliases.add('maester aemon targaryen')
    aliases.add('aemon targaryen')
  }
  if (character.id === 'night-king') {
    aliases.add('night king')
    aliases.add('the night king')
  }
  return aliases
}

const CHARACTER_ALIAS_INDEX = CHARACTERS.map((c) => ({
  id: c.id,
  aliases: buildCharacterAliases(c),
}))

// Era-aware, false-positive-free resolver for rulers and characters
function resolveArchiveRoute(name, currentRuler) {
  if (!name || !currentRuler) return null
  const clean = normalizePersonLabel(name)
  if (!clean || clean === 'none' || clean === 'unknown' || clean === 'not recorded') return null

  // 1. Exact ruler match (never matches bare single first names like "Aegon" or "Viserys")
  const matchedRuler = RULERS.find((r) => {
    if (r.id === currentRuler.id) return false
    const rn = r.name.toLowerCase()
    const rs = (r.shortName || '').toLowerCase()
    return clean === rn || clean === rs
  })
  if (matchedRuler) {
    return { path: `/rulers/${matchedRuler.id}`, kind: 'Ruler' }
  }

  // 2. Era-guarded character match
  const order = currentRuler.order || 0
  const matchedChar = CHARACTER_ALIAS_INDEX.find((entry) => {
    if (!entry.aliases.has(clean)) return false
    if (LATE_ERA_CHAR_IDS.has(entry.id) && order < 17) return false
    if (DANCE_ERA_CHAR_IDS.has(entry.id) && (order < 4 || order > 11)) return false
    if (entry.id === 'maester-aemon' && (order < 14 || order > 18)) return false
    return true
  })
  if (matchedChar) {
    return { path: `/characters/${matchedChar.id}`, kind: 'Character' }
  }

  return null
}

function resolveHouseRoute(houseLabel) {
  if (!houseLabel) return null
  const clean = String(houseLabel)
    .replace(/\(.*?\)/g, '')
    .replace(/^House\s+/i, '')
    .trim()
    .toLowerCase()
  const found = HOUSES.find(
    (h) => h.id === clean || (h.name || '').toLowerCase() === clean
  )
  return found ? `/houses/${found.id}` : null
}

function LinkedPersonChip({ label, explicitRulerId, currentRuler, onNavigate }) {
  const route = useMemo(() => {
    if (explicitRulerId && explicitRulerId !== currentRuler?.id) {
      return { path: `/rulers/${explicitRulerId}`, kind: 'Ruler' }
    }
    return resolveArchiveRoute(label, currentRuler)
  }, [label, explicitRulerId, currentRuler])

  if (route) {
    return (
      <button
        type="button"
        className="rd-person-chip rd-person-chip--link"
        onClick={() => onNavigate(route.path)}
        title={`Open ${route.kind} Archive`}
      >
        <span>{label}</span>
        <ArrowRight size={12} aria-hidden="true" />
      </button>
    )
  }

  return <span className="rd-person-chip">{label}</span>
}

export default function RulerDetail() {
  const { id } = useParams()
  const { navigateRealm } = useRealm()

  const ruler = useMemo(() => getRulerById(id), [id])

  const { leftNav, rightNav } = useMemo(() => {
    if (!ruler) return { leftNav: null, rightNav: null }
    const idx = RULERS.findIndex((r) => r.id === ruler.id)
    const prev = idx > 0 ? RULERS[idx - 1] : null
    const next = idx >= 0 && idx < RULERS.length - 1 ? RULERS[idx + 1] : null

    if (ruler.id === 'rhaenyra-i') {
      return {
        leftNav: prev ? { ruler: prev, tag: '← PREDECESSOR (NAMED HER HEIR)' } : null,
        rightNav: next ? { ruler: next, tag: 'RIVAL CLAIMANT (THE GREENS) ⚔' } : null,
      }
    }
    if (ruler.id === 'aegon-ii') {
      return {
        leftNav: prev ? { ruler: prev, tag: '⚔ RIVAL CLAIMANT (THE BLACKS)' } : null,
        rightNav: next ? { ruler: next, tag: 'RECONCILIATION SUCCESSOR →' } : null,
      }
    }
    return {
      leftNav: prev ? { ruler: prev, tag: '← PREVIOUS MONARCH' } : null,
      rightNav: next ? { ruler: next, tag: 'NEXT MONARCH →' } : null,
    }
  }, [ruler])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [id])

  const go = (path) => {
    soundEngine.playClick()
    navigateRealm(path)
  }

  if (!ruler) {
    return (
      <div className="realm-page ruler-detail-page">
        <div className="realm-container">
          <section className="parchment-panel rd-missing-record" role="status">
            <span className="rd-section-eyebrow">CITADEL ROYAL ARCHIVE · RECORD UNFOUND</span>
            <Crown size={40} color="var(--gold)" aria-hidden="true" />
            <h1 className="rd-missing-title">THE ARCHIVES HOLD NO RECORD OF THIS SOVEREIGN</h1>
            <p className="rd-missing-copy">
              No monarch or contested claimant matching “{id}” appears in the Citadel’s royal rolls from Aegon I the Conqueror (1 AC) to Bran I the Broken (305 AC).
            </p>
            <div className="rd-missing-actions">
              <button type="button" className="btn-forged" onClick={() => go('/rulers')}>
                <ArrowLeft size={14} /> Return to the Royal Archive
              </button>
              <button type="button" className="btn-oath" onClick={() => go('/citadel')}>
                Search the Citadel Library
              </button>
            </div>
          </section>
        </div>
      </div>
    )
  }

  const isContested = Boolean(ruler.isContestedReign) || ruler.id === 'rhaenyra-i' || ruler.id === 'aegon-ii'
  const rivalClaimant = ruler.rivalClaimantId ? getRulerById(ruler.rivalClaimantId) : null
  const officialOrdinal = ruler.order > 6 ? ruler.order - 1 : ruler.order

  const hasDragons = Array.isArray(ruler.dragons) && ruler.dragons.length > 0
  const hasQuotes = Array.isArray(ruler.quotes) && ruler.quotes.length > 0
  const hasHands = Array.isArray(ruler.handsOfTheKing) && ruler.handsOfTheKing.length > 0
  const primaryTitle = ruler.titles?.[0] || ''

  return (
    <div className="realm-page ruler-detail-page">
      <div className="realm-container">
        {/* Top Utility Strip */}
        <nav className="rd-top-nav" aria-label="Royal Archive Breadcrumb">
          <button type="button" className="btn-oath rd-back-btn" onClick={() => go('/rulers')}>
            <ArrowLeft size={14} /> Royal Archive
          </button>

          <div className="rd-top-actions">
            <span className="realm-badge">
              {ruler.isContestedClaimant
                ? `CONTESTED CLAIMANT · DOSSIER #${ruler.order} OF ${ROYAL_ARCHIVE_COUNTS.total}`
                : `MONARCH #${officialOrdinal} OF ${ROYAL_ARCHIVE_COUNTS.officialMonarchs} · DOSSIER #${ruler.order}/${ROYAL_ARCHIVE_COUNTS.total}`}
            </span>
            <button
              type="button"
              className="btn-oath"
              onClick={() => go(`/houses/${ruler.houseId || 'targaryen'}`)}
            >
              Inspect {ruler.house}
            </button>
          </div>
        </nav>

        {/* Contested Succession Alert for Rhaenyra / Aegon II */}
        {isContested && rivalClaimant && (
          <div className="rd-contested-banner">
            <div className="rd-contested-banner-copy">
              <span className="rd-contested-eyebrow">
                <Scale size={14} /> CONTESTED SUCCESSION · THE DANCE OF THE DRAGONS (129–131 AC)
              </span>
              <p>
                {ruler.id === 'rhaenyra-i'
                  ? 'Queen Rhaenyra Targaryen was named heir by Viserys I and crowned by the Blacks on Dragonstone, holding King’s Landing during the civil war while rival King Aegon II claimed the throne for the Greens.'
                  : 'King Aegon II Targaryen was crowned by the Greens in the Dragonpit and counted in later royal registries, while his elder half-sister Queen Rhaenyra contested the throne for the Blacks.'}
              </p>
            </div>
            <button
              type="button"
              className="btn-forged"
              onClick={() => go(`/rulers/${rivalClaimant.id}`)}
            >
              Compare Rival: {rivalClaimant.shortName} <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* HERO ROYAL BANNER */}
        <header className={`parchment-panel rd-hero rd-hero--${(ruler.dynastyKey || 'targaryen').toLowerCase()}`}>
          <div className="rd-hero-main">
            <RulerPortrait ruler={ruler} size="hero" />

            <div className="rd-hero-identity">
              <div className="rd-hero-badges">
                <span className="realm-badge">{ruler.dynasty}</span>
                <span className={isContested ? 'rd-contested-pill' : 'realm-badge'}>
                  {ruler.statusType}
                </span>
                <span className={getCanonBadgeClass(ruler.canon)}>{ruler.canon}</span>
              </div>

              <h1 className="rd-hero-name">{ruler.name}</h1>
              <p className="rd-hero-epithet">{ruler.epithet}</p>
              {primaryTitle && <p className="rd-hero-royal-title">{primaryTitle}</p>}

              <p className="rd-hero-summary">{ruler.summary}</p>

              <div className="rd-authority-block">
                <div className="rd-authority-head">
                  <span>CROWN AUTHORITY &amp; REALM STABILITY</span>
                  <strong>{ruler.strength} / 100</strong>
                </div>
                <div className="stat-bar-track rd-authority-track">
                  <div className="stat-bar-fill" style={{ width: `${ruler.strength}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Vital Facts Grid */}
          <div className="rd-vitals-grid">
            <div className="rd-vital-cell">
              <span className="rd-vital-label">REIGN</span>
              <strong>{ruler.reign}</strong>
              <small>{ruler.reignLength}</small>
            </div>
            <div className="rd-vital-cell">
              <span className="rd-vital-label">ROYAL SEAT</span>
              <strong>{ruler.seat}</strong>
              <small>{ruler.house}</small>
            </div>
            <div className="rd-vital-cell">
              <span className="rd-vital-label">BIRTH</span>
              <strong>{ruler.birth}</strong>
            </div>
            <div className="rd-vital-cell">
              <span className="rd-vital-label">DEATH &amp; AGE</span>
              <strong>{ruler.death}</strong>
              <small>Age: {ruler.ageAtDeath}</small>
            </div>
            <div className="rd-vital-cell">
              <span className="rd-vital-label">HEIR / SUCCESSION</span>
              <strong>{ruler.heir}</strong>
            </div>
          </div>

          {/* Book vs. TV Continuity Note */}
          {ruler.canonNote && (
            <div className="rd-canon-note">
              <BookOpen size={15} aria-hidden="true" />
              <div>
                <strong>Citadel Canon Note ({ruler.canon}):</strong> {ruler.canonNote}
              </div>
            </div>
          )}
        </header>

        {/* SECTION 1: ROYAL TITLES */}
        {Array.isArray(ruler.titles) && ruler.titles.length > 0 && (
          <section className="parchment-panel rd-section">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">PROCLAMATION OF THE CROWN</span>
              <h2 className="rd-section-title">
                <Crown size={18} /> Royal Titles
              </h2>
            </div>
            <div className="rd-titles-list">
              {ruler.titles.map((title) => (
                <span key={title} className="rd-title-pill">
                  {title}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 2: THE ROAD TO THE THRONE */}
        <section className="parchment-panel rd-section">
          <div className="rd-section-head">
            <span className="rd-section-eyebrow">ACCESSION &amp; LEGITIMACY</span>
            <h2 className="rd-section-title">
              <Landmark size={18} /> The Road to the Throne
            </h2>
          </div>

          <div className="rd-two-col">
            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Claim to the Iron Throne</h3>
              <p>{ruler.claimToThrone}</p>
            </div>
            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Succession Chronicle</h3>
              <p>{ruler.successionStory}</p>
            </div>
          </div>

          {/* Succession Bridge — handles Contested Dance of the Dragons Branching */}
          <div className="rd-succession-bridge">
            {Array.isArray(ruler.contestedPredecessors) ? (
              <div className="rd-bridge-branch" aria-label="Contested Predecessors (Dance of the Dragons)">
                <span className="rd-bridge-branch-label">← CONTESTED PREDECESSORS (DANCE OF THE DRAGONS)</span>
                <div className="rd-bridge-branch-pair">
                  {ruler.contestedPredecessors.map((cp) => (
                    <button
                      key={cp.id}
                      type="button"
                      className={`rd-bridge-card ${cp.id === 'rhaenyra-i' ? 'rd-bridge-card--blacks' : 'rd-bridge-card--greens'}`}
                      onClick={() => go(`/rulers/${cp.id}`)}
                    >
                      <span className="rd-bridge-tag">{cp.faction}</span>
                      <strong>{cp.name}</strong>
                    </button>
                  ))}
                </div>
              </div>
            ) : ruler.predecessor ? (
              <button
                type="button"
                className="rd-bridge-card"
                onClick={() => go(`/rulers/${ruler.predecessor.id}`)}
              >
                <span className="rd-bridge-tag">← PREDECESSOR</span>
                <strong>{ruler.predecessor.name}</strong>
              </button>
            ) : (
              <div className="rd-bridge-card rd-bridge-card--static">
                <span className="rd-bridge-tag">PREDECESSOR</span>
                <strong>None — Founder of the Iron Throne</strong>
              </div>
            )}

            <div className="rd-bridge-current">
              <Crown size={16} color="var(--gold)" />
              <span>{ruler.shortName}</span>
            </div>

            {Array.isArray(ruler.contestedSuccessors) ? (
              <div className="rd-bridge-branch" aria-label="Contested Successors (Dance of the Dragons)">
                <span className="rd-bridge-branch-label">CONTESTED SUCCESSORS (DANCE OF THE DRAGONS) →</span>
                <div className="rd-bridge-branch-pair">
                  {ruler.contestedSuccessors.map((cs) => (
                    <button
                      key={cs.id}
                      type="button"
                      className={`rd-bridge-card rd-bridge-card--right ${cs.id === 'rhaenyra-i' ? 'rd-bridge-card--blacks' : 'rd-bridge-card--greens'}`}
                      onClick={() => go(`/rulers/${cs.id}`)}
                    >
                      <span className="rd-bridge-tag">{cs.faction}</span>
                      <strong>{cs.name}</strong>
                    </button>
                  ))}
                </div>
              </div>
            ) : ruler.successor ? (
              <button
                type="button"
                className="rd-bridge-card rd-bridge-card--right"
                onClick={() => go(`/rulers/${ruler.successor.id}`)}
              >
                <span className="rd-bridge-tag">
                  {isContested ? 'RECONCILIATION SUCCESSOR →' : 'SUCCESSOR →'}
                </span>
                <strong>{ruler.successor.name}</strong>
              </button>
            ) : (
              <div className="rd-bridge-card rd-bridge-card--right rd-bridge-card--static">
                <span className="rd-bridge-tag">SUCCESSOR</span>
                <strong>Future Great Council (Elective Monarchy)</strong>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: CHARACTER & REGALIA */}
        <section className="parchment-panel rd-section">
          <div className="rd-section-head">
            <span className="rd-section-eyebrow">MAESTER PORTRAIT &amp; TEMPERAMENT</span>
            <h2 className="rd-section-title">
              <ScrollText size={18} /> Character, Temperament &amp; Regalia
            </h2>
          </div>
          <div className="rd-two-col">
            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Personality &amp; Governance Style</h3>
              <p>{ruler.personality}</p>
            </div>
            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Appearance &amp; Royal Bearing</h3>
              <p>{ruler.appearance}</p>
            </div>
          </div>
        </section>

        {/* SECTION 4: REIGN TIMELINE */}
        {Array.isArray(ruler.reignTimeline) && ruler.reignTimeline.length > 0 && (
          <section className="parchment-panel rd-section">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">CHRONOLOGICAL ANNALS</span>
              <h2 className="rd-section-title">
                <History size={18} /> Reign Timeline
              </h2>
            </div>

            <ol className="rd-timeline">
              {ruler.reignTimeline.map((evt, index) => (
                <li key={`${evt.year}-${evt.title}-${index}`} className="rd-timeline-item">
                  <div className="rd-timeline-marker" aria-hidden="true" />
                  <div className="rd-timeline-card">
                    <span className="rd-timeline-year">{evt.year}</span>
                    <h3 className="rd-timeline-title">{evt.title}</h3>
                    <p className="rd-timeline-detail">{evt.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* SECTIONS 5 & 6: ACHIEVEMENTS vs. FAILURES & CONTROVERSIES */}
        <section className="rd-balance-grid">
          <div className="parchment-panel rd-balance-card rd-balance-card--good">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">DEEDS OF THE CROWN</span>
              <h2 className="rd-section-title">
                <CheckCircle2 size={18} /> Achievements
              </h2>
            </div>
            <ul className="rd-bullet-list">
              {(ruler.achievements || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            {Array.isArray(ruler.politicalActions) && ruler.politicalActions.length > 0 && (
              <div className="rd-policy-box">
                <span className="rd-policy-label">NOTABLE DECREES &amp; POLITICAL ACTIONS</span>
                <div className="rd-tag-cloud">
                  {ruler.politicalActions.map((act) => (
                    <span key={act} className="rd-policy-tag">
                      {act}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="parchment-panel rd-balance-card rd-balance-card--bad">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">CRISES &amp; MISSTEPS</span>
              <h2 className="rd-section-title">
                <AlertTriangle size={18} /> Failures &amp; Controversies
              </h2>
            </div>
            <ul className="rd-bullet-list rd-bullet-list--crimson">
              {(ruler.failures || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* SECTION 7: MAJOR CONQUESTS, WARS & BATTLES */}
        <section className="parchment-panel rd-section">
          <div className="rd-section-head rd-section-head--split">
            <div>
              <span className="rd-section-eyebrow">MILITARY ARCHIVE</span>
              <h2 className="rd-section-title">
                <Swords size={18} /> Major Conquests, Wars &amp; Battles
              </h2>
            </div>
            <div className="rd-section-links">
              <button type="button" className="btn-oath" onClick={() => go('/battles')}>
                Battles Archive <ArrowRight size={13} />
              </button>
              <button type="button" className="btn-oath" onClick={() => go('/chronicles')}>
                World Timeline <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="rd-two-col">
            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Campaigns &amp; Conflicts</h3>
              <ul className="rd-bullet-list">
                {(ruler.majorWars || ruler.majorConflicts || []).map((war) => (
                  <li key={war}>{war}</li>
                ))}
              </ul>
            </div>

            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Decisive Engagements</h3>
              <ul className="rd-bullet-list">
                {(ruler.majorBattles || []).map((battle) => (
                  <li key={battle}>{battle}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTIONS 8 & 9: HAND OF THE KING & POLITICAL LANDSCAPE */}
        <section className="parchment-panel rd-section">
          <div className="rd-section-head">
            <span className="rd-section-eyebrow">GOVERNANCE &amp; COURT FACTIONS</span>
            <h2 className="rd-section-title">
              <Shield size={18} /> Hands of the King &amp; Political Landscape
            </h2>
          </div>

          {hasHands && (
            <div className="rd-hands-block">
              <h3 className="rd-sub-heading">Hands of the King (Chronological Record)</h3>
              <div className="realm-table-wrap" role="region" aria-label="Hands of the King chronological table" tabIndex={0}>
                <table className="rd-hands-table">
                  <thead>
                    <tr>
                      <th scope="col">Hand of the King</th>
                      <th scope="col">Tenure</th>
                      <th scope="col">House / Origin</th>
                      <th scope="col">Context &amp; Historical Significance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ruler.handsOfTheKing.map((hand, idx) => {
                      const handRoute = resolveArchiveRoute(hand.name, ruler)
                      return (
                        <tr key={`${hand.name}-${idx}`}>
                          <td>
                            {handRoute ? (
                              <button
                                type="button"
                                className="rd-table-link"
                                onClick={() => go(handRoute.path)}
                              >
                                {hand.name}
                              </button>
                            ) : (
                              <strong>{hand.name}</strong>
                            )}
                          </td>
                          <td className="rd-table-nowrap">{hand.years}</td>
                          <td className="rd-table-nowrap">{hand.house}</td>
                          <td>{hand.role}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="rd-politics-grid">
            <div className="rd-inset-card">
              <h3 className="rd-sub-heading rd-sub-heading--ally">Key Allies</h3>
              <div className="rd-chip-list">
                {(ruler.allies || []).map((ally) => (
                  <LinkedPersonChip
                    key={ally}
                    label={ally}
                    currentRuler={ruler}
                    onNavigate={go}
                  />
                ))}
              </div>
            </div>

            <div className="rd-inset-card">
              <h3 className="rd-sub-heading rd-sub-heading--enemy">Principal Rivals &amp; Enemies</h3>
              <div className="rd-chip-list">
                {(ruler.enemies || []).map((enemy) => (
                  <LinkedPersonChip
                    key={enemy}
                    label={enemy}
                    currentRuler={ruler}
                    onNavigate={go}
                  />
                ))}
              </div>
            </div>

            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Major Houses Involved</h3>
              <div className="rd-chip-list">
                {(ruler.majorHouses || []).map((hName) => {
                  const hPath = resolveHouseRoute(hName)
                  if (hPath) {
                    return (
                      <button
                        key={hName}
                        type="button"
                        className="rd-person-chip rd-person-chip--link"
                        onClick={() => go(hPath)}
                        title={`Inspect ${hName}`}
                      >
                        <span>{hName}</span>
                        <ArrowRight size={12} aria-hidden="true" />
                      </button>
                    )
                  }
                  return (
                    <span key={hName} className="rd-person-chip">
                      {hName}
                    </span>
                  )
                })}
              </div>
            </div>

            <div className="rd-inset-card">
              <h3 className="rd-sub-heading">Small Council Figures</h3>
              <div className="rd-chip-list">
                {(ruler.smallCouncil || []).map((member) => (
                  <LinkedPersonChip
                    key={member}
                    label={member}
                    currentRuler={ruler}
                    onNavigate={go}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10: ROYAL FAMILY & IMMEDIATE FAMILY TREE */}
        <section className="parchment-panel rd-section">
          <div className="rd-section-head">
            <span className="rd-section-eyebrow">BLOODLINE &amp; DYNASTIC TIES</span>
            <h2 className="rd-section-title">
              <GitBranch size={18} /> Royal Family &amp; Immediate Lineage
            </h2>
          </div>

          <div className="rd-family-tree">
            {/* Tier 1: Parents */}
            <div className="rd-tree-tier">
              <span className="rd-tree-tier-label">PARENTS</span>
              <div className="rd-tree-nodes">
                {(ruler.parents || ['Unknown']).map((parent) => (
                  <LinkedPersonChip
                    key={parent}
                    label={parent}
                    currentRuler={ruler}
                    onNavigate={go}
                  />
                ))}
              </div>
            </div>

            <div className="rd-tree-connector" aria-hidden="true">│</div>

            {/* Tier 2: Monarch + Consorts + Siblings + Designated Heir */}
            <div className="rd-tree-tier rd-tree-tier--center">
              <div className="rd-tree-monarch-box">
                <Crown size={15} color="var(--gold)" />
                <strong>{ruler.name}</strong>
                <span>{ruler.reign}</span>
              </div>

              <div className="rd-tree-side-grid">
                <div className="rd-tree-subbox">
                  <span className="rd-tree-tier-label">CONSORT(S) / SPOUSE(S)</span>
                  <div className="rd-tree-nodes">
                    {(ruler.consort || ['None']).map((spouse) => (
                      <LinkedPersonChip
                        key={spouse}
                        label={spouse}
                        currentRuler={ruler}
                        onNavigate={go}
                      />
                    ))}
                  </div>
                </div>

                <div className="rd-tree-subbox">
                  <span className="rd-tree-tier-label">SIBLINGS</span>
                  <div className="rd-tree-nodes">
                    {(ruler.siblings || ['None']).map((sib) => (
                      <LinkedPersonChip
                        key={sib}
                        label={sib}
                        currentRuler={ruler}
                        onNavigate={go}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="rd-tree-heir-row">
                <span className="rd-tree-tier-label">HEIR / DESIGNATED SUCCESSION</span>
                <p className="rd-tree-heir-val">{ruler.heir}</p>
              </div>
            </div>

            <div className="rd-tree-connector" aria-hidden="true">│</div>

            {/* Tier 3: Children / Issue */}
            <div className="rd-tree-tier">
              <span className="rd-tree-tier-label">
                <Users size={12} /> CHILDREN &amp; ISSUE
              </span>
              <div className="rd-tree-nodes">
                {(ruler.children || [{ name: 'None' }]).map((child) => {
                  const childLabel = typeof child === 'string' ? child : child.name
                  const childRulerId = typeof child === 'object' ? child.rulerId : null
                  return (
                    <LinkedPersonChip
                      key={childLabel}
                      label={childLabel}
                      explicitRulerId={childRulerId}
                      currentRuler={ruler}
                      onNavigate={go}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 11: DRAGONS */}
        <section className="parchment-panel rd-section">
          <div className="rd-section-head rd-section-head--split">
            <div>
              <span className="rd-section-eyebrow">VALYRIAN FIRE &amp; WINGS</span>
              <h2 className="rd-section-title">
                <Flame size={18} /> Dragons
              </h2>
            </div>
            <button type="button" className="btn-oath" onClick={() => go('/dragons')}>
              Explore Dragons Archive <ArrowRight size={13} />
            </button>
          </div>

          {hasDragons ? (
            <div className="rd-dragons-grid">
              {ruler.dragons.map((dr) => (
                <div key={dr.name} className="rd-dragon-card">
                  <div className="rd-dragon-card-head">
                    <Flame size={18} color="#f59e0b" />
                    <div>
                      <h3>{dr.name}</h3>
                      <span>Rider: {dr.rider}</span>
                    </div>
                  </div>
                  <p className="rd-dragon-desc">{dr.significance}</p>
                  <p className="rd-dragon-fate">
                    <strong>Fate:</strong> {dr.fate}
                  </p>
                  <button
                    type="button"
                    className="rd-dragon-link-btn"
                    onClick={() => go('/dragons')}
                  >
                    Inspect in Dragons Archive <ArrowRight size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rd-no-dragon">
              <span className="rd-no-dragon-badge">NO DRAGON RECORDED</span>
              <p>
                <strong>{ruler.name}</strong> bonded with no living dragon ({ruler.dragon || 'No dragon recorded'}).
              </p>
            </div>
          )}
        </section>

        {/* SECTIONS 12 & 13: DEATH & FINAL DAYS + HISTORICAL IMPACT & LEGACY */}
        <section className="rd-endgame-grid">
          <div className="parchment-panel rd-death-panel">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">END OF THE REIGN</span>
              <h2 className="rd-section-title">
                <Skull size={18} /> Death &amp; Final Days
              </h2>
            </div>
            <div className="rd-death-meta">
              <span><strong>Date:</strong> {ruler.death}</span>
              <span><strong>Age:</strong> {ruler.ageAtDeath}</span>
              <span><strong>Location:</strong> {ruler.placeOfDeath}</span>
            </div>
            <p className="rd-body-copy">{ruler.deathDetails}</p>
          </div>

          <div className="parchment-panel rd-legacy-panel">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">JUDGMENT OF THE CITADEL</span>
              <h2 className="rd-section-title">
                <ScrollText size={18} /> Historical Impact &amp; Legacy
              </h2>
            </div>
            <p className="rd-body-copy">
              <strong>Historical Impact:</strong> {ruler.historicalImpact}
            </p>
            <p className="rd-body-copy" style={{ marginBottom: 0 }}>
              <strong>Enduring Legacy:</strong> {ruler.legacy}
            </p>
          </div>
        </section>

        {/* SECTION 14: NOTABLE QUOTES (Rendered ONLY when canonically verified quotes exist) */}
        {hasQuotes && (
          <section className="parchment-panel rd-section rd-quotes-section">
            <div className="rd-section-head">
              <span className="rd-section-eyebrow">RECORDED WORDS</span>
              <h2 className="rd-section-title">
                <Quote size={18} /> Notable Quotes
              </h2>
            </div>

            <div className="rd-quotes-list">
              {ruler.quotes.map((q, idx) => (
                <blockquote key={idx} className="rd-quote-card">
                  <p>“{q.text}”</p>
                  <footer>— {ruler.name}, <span>{q.context}</span></footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* BOTTOM MONARCH NAVIGATION */}
        <nav className="rd-bottom-nav" aria-label="Adjacent Monarchs Navigation">
          {leftNav ? (
            <button
              type="button"
              className="rd-nav-monarch-btn"
              onClick={() => go(`/rulers/${leftNav.ruler.id}`)}
            >
              <span className="rd-nav-dir">{leftNav.tag}</span>
              <strong>{leftNav.ruler.name}</strong>
              <small>{leftNav.ruler.reign}</small>
            </button>
          ) : (
            <div className="rd-nav-monarch-btn rd-nav-monarch-btn--disabled">
              <span className="rd-nav-dir">START OF ARCHIVE</span>
              <strong>1 AC — The Conquest</strong>
            </div>
          )}

          <button type="button" className="btn-forged rd-nav-index-btn" onClick={() => go('/rulers')}>
            Royal Archive ({ROYAL_ARCHIVE_COUNTS.total})
          </button>

          {rightNav ? (
            <button
              type="button"
              className="rd-nav-monarch-btn rd-nav-monarch-btn--right"
              onClick={() => go(`/rulers/${rightNav.ruler.id}`)}
            >
              <span className="rd-nav-dir">{rightNav.tag}</span>
              <strong>{rightNav.ruler.name}</strong>
              <small>{rightNav.ruler.reign}</small>
            </button>
          ) : (
            <div className="rd-nav-monarch-btn rd-nav-monarch-btn--right rd-nav-monarch-btn--disabled">
              <span className="rd-nav-dir">END OF ARCHIVE</span>
              <strong>305 AC — The Six Kingdoms</strong>
            </div>
          )}
        </nav>
      </div>
    </div>
  )
}
