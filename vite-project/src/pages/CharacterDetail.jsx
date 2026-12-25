import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Swords, Users, BookOpen, Quote, Crown, ScrollText } from 'lucide-react'
import { getCharacterById } from '../data/characters'
import { getCharacterRepresentation } from '../data/characterRepresentations'
import { BATTLES } from '../data/battles'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'
import CharacterComparison from '../components/CharacterVisuals/CharacterComparison'

const DOSSIER_TABS = [
  { id: 'overview', label: 'OVERVIEW', icon: ScrollText },
  { id: 'relationships', label: 'RELATIONSHIPS', icon: Users },
  { id: 'history', label: 'HISTORY', icon: BookOpen },
  { id: 'battles', label: 'BATTLES', icon: Swords },
  { id: 'quotes', label: 'QUOTES', icon: Quote },
  { id: 'legacy', label: 'LEGACY', icon: Crown },
]

export default function CharacterDetail() {
  const { id } = useParams()
  const character = getCharacterById(id)
  const representation = getCharacterRepresentation(id)
  const { navigateRealm, chronicle } = useRealm()
  const [activeTab, setActiveTab] = useState('overview')
  const [introDone, setIntroDone] = useState(() => chronicle.settings.reducedMotion || chronicle.settings.animations === 'low')

  useEffect(() => {
    if (introDone) return
    const timer = setTimeout(() => setIntroDone(true), 1200)
    return () => clearTimeout(timer)
  }, [introDone])

  const relatedBattles = useMemo(() => {
    if (!character) return []
    const lastName = character.name.split(' ').slice(-1)[0].toLowerCase()
    const firstName = character.name.split(' ')[0].toLowerCase()
    return BATTLES.filter((b) => {
      const hay = `${b.name} ${b.commanders?.join(' ') || ''} ${b.summary || ''} ${b.factions?.join(' ') || ''}`.toLowerCase()
      return hay.includes(firstName) || hay.includes(lastName) || hay.includes(character.houseId)
    }).slice(0, 6)
  }, [character])

  if (!character) {
    return (
      <div className="realm-page">
        <div className="realm-container" style={{ textAlign: 'center', paddingTop: 64 }}>
          <h1 className="chronicle-title">Character Not Found</h1>
          <button type="button" className="btn-forged" onClick={() => navigateRealm('/characters')}>
            Return to Characters
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="realm-page">
      {!introDone && (
        <div
          onClick={() => setIntroDone(true)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1700,
            background: '#030303',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: 24,
            cursor: 'pointer',
          }}
        >
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.45em', color: 'var(--gold-dim)', marginBottom: 14 }}>
            {character.region.toUpperCase()}
          </p>
          <Sigil type={character.houseId} size={74} color="var(--gold)" />
          <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.35em', color: 'var(--gold)', marginTop: 14 }}>
            {character.house.toUpperCase()}
          </p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(30px, 5vw, 56px)', color: 'var(--parchment-light)', margin: '8px 0' }}>
            {character.name}
          </h1>
          <p style={{ fontStyle: 'italic', color: 'var(--ash)', fontSize: 18 }}>{character.titles[0]}</p>
        </div>
      )}

      <div className="realm-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <button type="button" className="btn-oath" onClick={() => navigateRealm('/characters')}>
            <ArrowLeft size={14} /> Back to Characters
          </button>
          <button type="button" className="btn-oath" onClick={() => navigateRealm(`/houses/${character.houseId}`)}>
            Inspect {character.house} →
          </button>
        </div>

        {/* Dossier Header Card */}
        <div className="manuscript-panel" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', marginBottom: 22 }}>
            <Sigil type={character.houseId} size={82} color="var(--gold)" />
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <span className="canon-badge">{character.statusCanon}</span>
                <span className="canon-badge">Continuity: {(chronicle.continuityMode || 'both').toUpperCase()}</span>
              </div>
              <h1 className="chronicle-title" style={{ textAlign: 'left', marginBottom: 6 }}>
                {character.name}
              </h1>
              {character.alternateNames?.length > 0 && (
                <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash-dim)', margin: '0 0 6px' }}>
                  Also known as: {character.alternateNames.join(' · ')}
                </p>
              )}
              <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.26em', color: 'var(--gold)', margin: '0 0 6px' }}>
                {character.house.toUpperCase()} · {character.region.toUpperCase()}
              </p>
              <p style={{ fontSize: 14, color: 'var(--ash)', margin: 0 }}>
                <strong style={{ color: 'var(--parchment)' }}>{character.titles[0]}</strong> · {character.allegiance} · {character.status}
              </p>
            </div>
          </div>

          {/* 6-Tab Intelligence Dossier Navigation */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, borderTop: '1px solid rgba(201,168,76,0.2)', paddingTop: 18 }}>
            {DOSSIER_TABS.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-pill ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => {
                    soundEngine.playClick()
                    setActiveTab(t.id)
                  }}
                >
                  <Icon size={12} style={{ marginRight: 6 }} />
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Prominent Dual Visual Identity Comparison: TV Series vs. Book Canon */}
        <CharacterComparison key={character.id} character={character} representation={representation} />

        {/* Active Tab Body */}
        <section className="manuscript-panel" style={{ minHeight: 280 }}>
          {activeTab === 'overview' && (
            <div>
              <p style={{ fontSize: 18, color: 'var(--parchment)', lineHeight: 1.85, marginBottom: 26 }}>{character.bio}</p>
              <div className="grid-3" style={{ gap: 16 }}>
                <div style={{ padding: 16, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.25em', color: 'var(--gold)', marginBottom: 6 }}>
                    TITLES HELD
                  </p>
                  <p style={{ color: 'var(--ash)' }}>{character.titles.join(', ')}</p>
                </div>
                <div style={{ padding: 16, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.25em', color: 'var(--gold)', marginBottom: 6 }}>
                    FATE &amp; STATUS
                  </p>
                  <p style={{ color: 'var(--ash)' }}>{character.status}</p>
                </div>
                <div style={{ padding: 16, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.25em', color: 'var(--gold)', marginBottom: 6 }}>
                    BIRTHPLACE &amp; DEBUT
                  </p>
                  <p style={{ color: 'var(--ash)' }}>
                    {character.birthplace} · {character.firstAppearance}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'relationships' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 16 }}>
                Sworn Bonds, Kin &amp; Rivals
              </h2>
              <div className="grid-2" style={{ gap: 14 }}>
                {character.relationships.map((r, idx) => (
                  <button
                    key={`${r.target}-${idx}`}
                    type="button"
                    onClick={() => navigateRealm(`/characters/${r.target}`)}
                    style={{
                      textAlign: 'left',
                      padding: 16,
                      background: 'rgba(14,12,10,0.85)',
                      border: '1px solid rgba(201,168,76,0.22)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <strong style={{ color: 'var(--gold-bright)', fontSize: 16 }}>{r.name}</strong>
                      <span className="canon-badge">{r.type}</span>
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--ash)', fontStyle: 'italic' }}>{r.label}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 16 }}>
                Chronicle Timeline of {character.name}
              </h2>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {character.majorEvents.map((ev, i) => (
                  <li key={ev} style={{ padding: 14, background: 'rgba(14,12,10,0.85)', borderLeft: '3px solid var(--gold)', color: 'var(--parchment)' }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.2em', color: 'var(--gold-dim)', display: 'block', marginBottom: 4 }}>
                      CHRONICLE ENTRY {String(i + 1).padStart(2, '0')}
                    </span>
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'battles' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 16 }}>
                Battles &amp; Campaigns Connected to {character.name}
              </h2>
              {relatedBattles.length === 0 ? (
                <p style={{ fontStyle: 'italic', color: 'var(--ash)' }}>
                  {character.name} shaped events primarily through court intrigue, counsel, or shadow rather than pitched field battles.
                </p>
              ) : (
                <div className="grid-2" style={{ gap: 14 }}>
                  {relatedBattles.map((b) => (
                    <div key={b.id} style={{ padding: 16, background: 'rgba(14,12,10,0.85)', border: '1px solid rgba(201,168,76,0.2)' }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)' }}>
                        {b.year} · {b.conflict}
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--parchment-light)', margin: '4px 0 8px' }}>
                        {b.name}
                      </h3>
                      <p style={{ fontSize: 14, color: 'var(--ash)', marginBottom: 8 }}>{b.summary}</p>
                      <span className="canon-badge">{b.outcome}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'quotes' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 18 }}>
                Words Spoken in the Chronicles
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {character.quotes.map((q) => (
                  <blockquote key={q} style={{ fontSize: 20, fontStyle: 'italic', color: 'var(--parchment-light)', borderLeft: '3px solid var(--gold)', padding: '12px 18px', background: 'rgba(201,168,76,0.06)', margin: 0 }}>
                    &ldquo;{q}&rdquo;
                  </blockquote>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'legacy' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 16 }}>
                Historical Legacy &amp; Canon Distinctions
              </h2>
              <p style={{ fontSize: 16.5, lineHeight: 1.8, color: 'var(--parchment)', marginBottom: 18 }}>
                {character.name} remains an indelible figure of {character.house} and {character.region}. Recorded under <strong>{character.statusCanon}</strong>, their final recorded standing is: <em>{character.status}</em>.
              </p>
              <div style={{ padding: 16, background: 'rgba(143,175,196,0.08)', border: '1px solid rgba(143,175,196,0.3)', color: 'var(--ice)', marginBottom: 18 }}>
                <strong>Continuity Guidance ({(chronicle.continuityMode || 'both').toUpperCase()}):</strong>{' '}
                {character.bookVsShow || 'This figure’s core arc and house allegiance align closely between A Song of Ice and Fire and HBO’s Game of Thrones, with television condensing late-book political plots.'}
              </div>
              <button type="button" className="btn-forged" onClick={() => navigateRealm('/citadel')}>
                Cross-Reference in The Citadel
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
