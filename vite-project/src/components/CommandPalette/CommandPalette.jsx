import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X, ArrowRight, Sparkles, Flame, Shield, MapPin, Swords, Crown, BookOpen } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { HOUSES } from '../../data/houses'
import { CHARACTERS } from '../../data/characters'
import { DRAGONS } from '../../data/dragons'
import { LOCATIONS } from '../../data/locations'
import { BATTLES } from '../../data/battles'
import { WEAPONS } from '../../data/weapons'
import { RULERS } from '../../data/rulers'
import { soundEngine } from '../../systems/sound'

const QUICK_CHAMBERS = [
  { id: 'realm', label: 'The Realm Hub & A Day in Westeros', meta: 'Hub · Live Situation', path: '/realm', category: 'Chambers' },
  { id: 'map', label: 'Interactive Westeros Map', meta: '24 Strongholds · War Room', path: '/map', category: 'Chambers' },
  { id: 'known-world', label: 'Dive Into the Known World (Flat 3D Relief Map)', meta: '3D Terrain · 90 Locations · Unique Architecture & World Tour', path: '/known-world', category: 'Chambers' },
  { id: 'rulers', label: 'The Royal Archive — Rulers of Westeros', meta: '24 Monarchs · 1 AC to 305 AC', path: '/rulers', category: 'Chambers' },
  { id: 'war-room', label: 'War of the Five Kings & Great Council', meta: 'Campaign Map · Political Simulator', path: '/war-room', category: 'Chambers' },
  { id: 'citadel', label: 'The Citadel — Maester Research Library', meta: 'Cross-Entity Lore Search', path: '/citadel', category: 'Chambers' },
  { id: 'chronicles', label: 'History of Westeros (10-Era Timeline)', meta: 'Scrubbable Eras & Lore', path: '/chronicles', category: 'Chambers' },
  { id: 'games', label: 'Trials of Westeros (14 Playable Games)', meta: 'Squire · Knight · Lord · King', path: '/games', category: 'Chambers' },
  { id: 'dragons', label: 'Dragons of Valyria & Comparison Arena', meta: 'Side-by-Side Dragon Stats', path: '/dragons', category: 'Chambers' },
  { id: 'the-wall', label: "The Wall & Night's Watch", meta: 'Take the Black · Defense', path: '/the-wall', category: 'Chambers' },
  { id: 'iron-throne', label: 'The Iron Throne', meta: 'Inspect Blades · Claim Seat', path: '/iron-throne', category: 'Chambers' },
  { id: 'secret', label: 'The Forbidden Archives (7 Tiers)', meta: 'Secrets & Whispers', path: '/secret', category: 'Chambers' },
  { id: 'journey', label: 'Your Current Journey Through Westeros', meta: 'Session Discoveries & Stats', path: '/journey', category: 'Chambers' },
]

function buildIndex() {
  return [
    ...QUICK_CHAMBERS,
    ...HOUSES.map((h) => ({
      id: `house-${h.id}`,
      label: h.fullName || `House ${h.name}`,
      meta: `${h.region} · "${h.words}"`,
      path: `/houses/${h.id}`,
      category: 'Houses',
    })),
    ...CHARACTERS.map((c) => ({
      id: `char-${c.id}`,
      label: c.name,
      meta: `${c.titles?.[0] || c.category} · ${c.house || c.allegiance}`,
      keywords: [c.region, c.category, ...(c.alternateNames || []), ...(c.titles || [])].filter(Boolean).join(' '),
      path: `/characters/${c.id}`,
      category: 'Characters',
    })),
    ...DRAGONS.map((d) => ({
      id: `dragon-${d.id}`,
      label: d.name,
      meta: `${d.era} · Rider: ${d.riders?.[0] || 'Unknown'}`,
      path: '/dragons',
      category: 'Dragons',
    })),
    ...LOCATIONS.map((l) => ({
      id: `loc-${l.id}`,
      label: l.name,
      meta: `${l.region} · ${l.type || 'Stronghold'}`,
      path: '/map',
      category: 'Locations',
    })),
    ...BATTLES.map((b) => ({
      id: `battle-${b.id}`,
      label: b.name,
      meta: `${b.year} · ${b.conflict}`,
      path: '/battles',
      category: 'Battles',
    })),
    ...WEAPONS.map((w) => ({
      id: `weapon-${w.id}`,
      label: w.name,
      meta: `${w.material} · ${w.house}`,
      path: '/weapons',
      category: 'Weapons',
    })),
    ...RULERS.map((r) => ({
      id: `ruler-${r.id}`,
      label: r.name,
      meta: `${r.reign} · ${r.epithet || r.dynasty}`,
      keywords: [
        r.shortName,
        r.epithet,
        r.house,
        r.dynasty,
        r.statusType,
        r.canon,
        r.dragon,
        ...(r.dragons || []).map((d) => d.name),
        ...(r.majorWars || []),
        ...(r.majorBattles || []),
        ...(r.handsOfTheKing || []).map((h) => h.name),
        ...(r.reignTimeline || []).map((t) => t.title),
      ]
        .filter(Boolean)
        .join(' '),
      path: `/rulers/${r.id}`,
      category: 'Rulers',
    })),
  ]
}

const INDEX = buildIndex()

const CAT_ICON = {
  Chambers: BookOpen,
  Houses: Shield,
  Characters: Crown,
  Dragons: Flame,
  Locations: MapPin,
  Battles: Swords,
  Weapons: Swords,
  Rulers: Crown,
}

export default function CommandPalette() {
  const { commandOpen, setCommandOpen, navigateRealm, triggerEasterEgg, pushToast } = useRealm()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!commandOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => inputRef.current?.focus(), 30)
    return () => {
      clearTimeout(t)
      document.body.style.overflow = prev
    }
  }, [commandOpen])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return QUICK_CHAMBERS.slice(0, 8)
    return INDEX.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.keywords && item.keywords.toLowerCase().includes(q))
    ).slice(0, 12)
  }, [query])

  const close = () => {
    setCommandOpen(false)
    setQuery('')
    setActiveIndex(0)
  }

  const selectItem = (item) => {
    soundEngine.playClick()
    close()
    navigateRealm(item.path)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const raw = query.trim()
    if (!raw) return
    if (triggerEasterEgg(raw)) {
      close()
      return
    }
    const target = results[activeIndex] || results[0]
    if (target) {
      selectItem(target)
    } else {
      pushToast({
        kind: 'raven',
        title: 'THE CITADEL SEARCHES',
        body: `No direct scroll matched "${raw}". Opening The Citadel Maester Library.`,
      })
      close()
      navigateRealm('/citadel')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    }
  }

  if (!commandOpen) return null

  return (
    <div
      className="realm-modal-backdrop"
      style={{ alignItems: 'flex-start', paddingTop: 'min(12vh, 96px)' }}
      onClick={close}
    >
      <div
        className="realm-modal"
        style={{ maxWidth: 680, padding: '20px 22px 18px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Westeros Command Palette"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(201,168,76,0.28)', paddingBottom: 14 }}>
          <Search size={18} style={{ color: 'var(--gold)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder='Search characters, houses, dragons, battles, or whisper "dracarys" / "valar morghulis"...'
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--parchment-light)',
              fontFamily: 'var(--font-body)',
              fontSize: 16,
            }}
          />
          <button
            type="button"
            onClick={close}
            aria-label="Close Command Palette"
            style={{
              background: 'rgba(201,168,76,0.1)',
              border: '1px solid rgba(201,168,76,0.28)',
              color: 'var(--gold)',
              padding: '4px 8px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontFamily: 'var(--font-heading)',
              fontSize: 9,
              letterSpacing: '0.16em',
            }}
          >
            <X size={13} /> ESC
          </button>
        </form>

        <div style={{ marginTop: 12, maxHeight: '52vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {results.length === 0 ? (
            <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--ash-dim)', fontStyle: 'italic' }}>
              No direct match in the Maester index. Press <strong>Enter</strong> to test if &ldquo;{query}&rdquo; is a secret whisper or open The Citadel.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = CAT_ICON[item.category] || Sparkles
              const active = idx === activeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectItem(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    textAlign: 'left',
                    background: active ? 'rgba(201, 168, 76, 0.14)' : 'rgba(18, 15, 11, 0.65)',
                    border: `1px solid ${active ? 'var(--gold)' : 'rgba(201, 168, 76, 0.14)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.16s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <Icon size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.14em', color: 'var(--parchment-light)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--ash-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.meta}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <span className="realm-badge" style={{ fontSize: 8, padding: '2px 7px' }}>{item.category}</span>
                    <ArrowRight size={13} style={{ color: active ? 'var(--gold-bright)' : 'var(--ash-dim)' }} />
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div
          style={{
            marginTop: 14,
            paddingTop: 10,
            borderTop: '1px solid rgba(201, 168, 76, 0.16)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 11,
            color: 'var(--ash-dim)',
          }}
        >
          <span>Shortcuts: <code>M</code> Map · <code>H</code> Houses · <code>C</code> Characters · <code>D</code> Dragons · <code>G</code> Games · <code>T</code> History · <code>R</code> Raven</span>
          <span><code>Ctrl+K</code> or <code>/</code></span>
        </div>
      </div>
    </div>
  )
}
