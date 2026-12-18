import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X, Volume2, VolumeX, Settings, Search, Sparkles, Compass, Home, Map, Swords, Crown } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { tValyrian } from '../../systems/valyrian'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'
import './Navigation.css'

const PRIMARY_LINKS = [
  { label: 'THE REALM', path: '/realm', desc: 'Hub & A Day in Westeros' },
  { label: 'HOUSES', path: '/houses', desc: '18 Book-Accurate Great & Vassal Houses' },
  { label: 'CHARACTERS', path: '/characters', desc: '6-Tab Intelligence Dossiers' },
  { label: 'MAP', path: '/map', desc: 'Interactive Westeros & 24 Strongholds' },
  { label: 'KNOWN WORLD 3D', path: '/known-world', desc: 'Flat 3D Geographical Relief Map & Rising Castles' },
  { label: 'HISTORY', path: '/chronicles', desc: '10-Era Scrubbing Timeline' },
  { label: 'RULERS', path: '/rulers', desc: 'Who Rules Westeros? (Aegon I → Bran I)' },
  { label: 'WAR ROOM', path: '/war-room', desc: 'War of the Five Kings & Great Council' },
  { label: 'DRAGONS', path: '/dragons', desc: 'Valyrian Dragons & Comparison Arena', valyrianKey: 'dragonsNav' },
  { label: 'CITADEL', path: '/citadel', desc: 'Maester Multi-Entity Research Library' },
  { label: 'GAMES', path: '/games', desc: '14 Playable Trials of Westeros' },
  { label: 'THE WALL', path: '/the-wall', desc: "Castle Black & The Night's Watch" },
  { label: 'IRON THRONE', path: '/iron-throne', desc: 'A Thousand Surrendered Blades', valyrianKey: 'throneNav' },
]

const SECONDARY_LINKS = [
  { label: 'Home Opening', path: '/' },
  { label: 'Battle Chronicles', path: '/battles' },
  { label: "King's Landing & Council", path: '/kings-landing' },
  { label: 'Legendary Weapons', path: '/weapons' },
  { label: 'Faiths & Religions', path: '/religions' },
  { label: 'Orders & Factions', path: '/organizations' },
  { label: 'Trial of Identity Quiz', path: '/quiz' },
  { label: 'Your Current Journey', path: '/journey' },
  { label: 'Forbidden Archives (7 Tiers)', path: '/secret' },
]

const CONTINUITY_MODES = [
  { id: 'book', label: 'BOOKS' },
  { id: 'tv', label: 'TV' },
  { id: 'both', label: 'BOTH' },
]

export default function Navigation() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [commandInput, setCommandInput] = useState('')
  const location = useLocation()
  const {
    chronicle,
    rankInfo,
    navigateRealm,
    setSettingsOpen,
    setCommandOpen,
    updateSettings,
    setContinuityMode,
    triggerEasterEgg,
    pushToast,
  } = useRealm()

  const isHV = chronicle.settings.highValyrian
  const continuity = chronicle.continuityMode || 'both'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Prevent background page scroll while the royal navigation drawer is open
  useEffect(() => {
    if (!drawerOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [drawerOpen])

  const go = (path) => {
    soundEngine.playClick()
    setDrawerOpen(false)
    navigateRealm(path)
  }

  const handleCommandSubmit = (e) => {
    e.preventDefault()
    const raw = commandInput.trim()
    if (!raw) return
    const triggered = triggerEasterEgg(raw)
    if (triggered) {
      setCommandInput('')
      setDrawerOpen(false)
      return
    }
    const q = raw.toLowerCase()
    setDrawerOpen(false)
    setCommandInput('')
    if (q.includes('dragon')) navigateRealm('/dragons')
    else if (q.includes('wall') || q.includes('watch')) navigateRealm('/the-wall')
    else if (q.includes('throne')) navigateRealm('/iron-throne')
    else if (q.includes('ruler') || q.includes('king') || q.includes('queen')) navigateRealm('/rulers')
    else if (q.includes('war') || q.includes('council')) navigateRealm('/war-room')
    else if (q.includes('map') || q.includes('winterfell')) navigateRealm('/map')
    else if (q.includes('sword') || q.includes('weapon') || q.includes('ice')) navigateRealm('/weapons')
    else if (q.includes('game') || q.includes('play')) navigateRealm('/games')
    else if (q.includes('house') || q.includes('stark') || q.includes('lannister')) navigateRealm('/houses')
    else {
      pushToast({
        kind: 'raven',
        title: 'THE CITADEL CONSULTED',
        body: `Opening Maester research for "${raw}".`,
      })
      navigateRealm('/citadel')
    }
  }

  const toggleAmbience = () => {
    const nextAmb = !chronicle.settings.ambience
    updateSettings({ sound: true, ambience: nextAmb })
    if (nextAmb) {
      soundEngine.playClick()
      pushToast({ kind: 'raven', title: 'CASTLE AMBIENCE ENABLED', body: 'Low hearth & wind resonance awakened.' })
    }
  }

  return (
    <>
      <header className={`realm-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="realm-nav-left">
          <button
            type="button"
            className="realm-brand"
            onClick={() => go('/')}
            aria-label="Return to The Realm of Westeros Home"
          >
            <span className="realm-brand-sigil">
              <Sigil type={chronicle.house || 'crown'} size={28} color="var(--house-accent)" />
            </span>
            <span className="realm-brand-text">
              <span className="realm-brand-main">{isHV ? 'VALYRIO · WESTEROS' : 'THE REALM OF WESTEROS'}</span>
              <span className="realm-brand-sub">
                {chronicle.ephemeralTitle} · {rankInfo.rank}
              </span>
            </span>
          </button>
        </div>

        <nav className="realm-nav-desktop" aria-label="Primary Realm Navigation">
          {PRIMARY_LINKS.slice(0, 7).map((item) => (
            <button
              key={item.path}
              type="button"
              className={`realm-nav-link ${location.pathname === item.path ? 'is-active' : ''}`}
              onClick={() => go(item.path)}
            >
              {item.valyrianKey ? tValyrian(item.valyrianKey, isHV) : item.label}
            </button>
          ))}
        </nav>

        <div className="realm-nav-actions">
          {/* Global Continuity Switcher */}
          <div className="realm-continuity-toggle" role="group" aria-label="Canon Continuity Mode">
            {CONTINUITY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`realm-continuity-btn ${continuity === m.id ? 'is-active' : ''}`}
                onClick={() => setContinuityMode(m.id)}
                title={`Canon mode: ${m.label}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="realm-icon-btn realm-nav-utility"
            onClick={() => {
              soundEngine.playClick()
              setCommandOpen(true)
            }}
            title="Command Palette & Lore Search (Ctrl+K or /)"
            aria-label="Open Command Palette"
          >
            <Search size={14} />
            <span className="realm-icon-label">⌘K</span>
          </button>

          <button
            type="button"
            className={`realm-icon-btn realm-nav-utility ${isHV ? 'is-lit' : ''}`}
            onClick={() => {
              soundEngine.playClick()
              updateSettings({ highValyrian: !isHV })
            }}
            title="Toggle High Valyrian Mode"
            aria-label="Toggle High Valyrian Mode"
          >
            <Sparkles size={14} />
            <span className="realm-icon-label">{isHV ? 'HV' : 'EN'}</span>
          </button>

          <button
            type="button"
            className={`realm-icon-btn realm-nav-utility ${chronicle.settings.ambience ? 'is-lit' : ''}`}
            onClick={toggleAmbience}
            title={chronicle.settings.ambience ? 'Mute Ambience' : 'Enable Castle Ambience'}
            aria-label="Toggle Castle Ambience"
          >
            {chronicle.settings.ambience ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="realm-xp-pill realm-nav-utility"
            onClick={() => go('/journey')}
            title="Your Current Journey Through Westeros (Session Only)"
          >
            <Compass size={13} />
            <span>{chronicle.knowledgePoints ?? chronicle.xp} PTS</span>
          </button>

          <button
            type="button"
            className="realm-icon-btn realm-nav-utility"
            onClick={() => {
              soundEngine.playClick()
              setSettingsOpen(true)
            }}
            title="Citadel Preferences"
            aria-label="Open Settings"
          >
            <Settings size={15} />
          </button>

          <button
            type="button"
            className="realm-menu-trigger"
            onClick={() => {
              soundEngine.playTransition()
              setDrawerOpen(true)
            }}
            aria-expanded={drawerOpen}
            aria-label="Open Full Realm Navigation"
          >
            <Menu size={18} />
            <span>MENU</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="realm-mobile-bottom" aria-label="Mobile Quick Navigation">
        <button
          type="button"
          className={`realm-mob-btn ${location.pathname === '/' ? 'is-active' : ''}`}
          onClick={() => go('/')}
        >
          <Home size={16} />
          <span>Home</span>
        </button>
        <button
          type="button"
          className={`realm-mob-btn ${location.pathname === '/realm' ? 'is-active' : ''}`}
          onClick={() => go('/realm')}
        >
          <Crown size={16} />
          <span>Realm</span>
        </button>
        <button
          type="button"
          className={`realm-mob-btn ${location.pathname === '/map' ? 'is-active' : ''}`}
          onClick={() => go('/map')}
        >
          <Map size={16} />
          <span>Map</span>
        </button>
        <button
          type="button"
          className={`realm-mob-btn ${location.pathname === '/games' ? 'is-active' : ''}`}
          onClick={() => go('/games')}
        >
          <Swords size={16} />
          <span>Games</span>
        </button>
        <button
          type="button"
          className="realm-mob-btn"
          onClick={() => {
            soundEngine.playClick()
            setCommandOpen(true)
          }}
        >
          <Search size={16} />
          <span>Search</span>
        </button>
      </nav>

      {/* Expandable Cinematic Navigation Curtain / Drawer */}
      <div
        className={`realm-drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      >
        <aside
          className={`realm-drawer ${drawerOpen ? 'is-open' : ''}`}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label="Full Realm Navigation"
        >
          <div className="realm-drawer-top">
            <div className="realm-drawer-brand">
              <Sigil type={chronicle.house || 'crown'} size={34} color="var(--gold)" />
              <div>
                <p className="realm-drawer-eyebrow">CHRONICLE OF THE SEVEN KINGDOMS</p>
                <h2 className="realm-drawer-heading">Navigate the Realm</h2>
              </div>
            </div>
            <button
              type="button"
              className="realm-modal-close"
              style={{ position: 'static' }}
              onClick={() => setDrawerOpen(false)}
              aria-label="Close Navigation"
            >
              <X size={18} />
            </button>
          </div>

          <form className="realm-drawer-search" onSubmit={handleCommandSubmit}>
            <Search size={15} className="realm-drawer-search-icon" />
            <input
              type="text"
              className="realm-input realm-drawer-input"
              placeholder='Whisper a secret ("valar morghulis", "dracarys", "king in the north") or search...'
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
            />
            <button type="submit" className="btn-oath" style={{ padding: '10px 18px' }}>
              Invoke
            </button>
          </form>

          {/* Drawer Royal Utilities (Search Palette, Sound, High Valyrian, Journey, Settings) */}
          <div className="realm-drawer-utilities" aria-label="Realm Utilities">
            <button
              type="button"
              className="realm-drawer-util-btn"
              onClick={() => {
                soundEngine.playClick()
                setDrawerOpen(false)
                setCommandOpen(true)
              }}
            >
              <Search size={15} />
              <span>Search</span>
            </button>

            <button
              type="button"
              className={`realm-drawer-util-btn ${chronicle.settings.ambience ? 'is-lit' : ''}`}
              onClick={toggleAmbience}
            >
              {chronicle.settings.ambience ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{chronicle.settings.ambience ? 'Sound On' : 'Sound Off'}</span>
            </button>

            <button
              type="button"
              className={`realm-drawer-util-btn ${isHV ? 'is-lit' : ''}`}
              onClick={() => {
                soundEngine.playClick()
                updateSettings({ highValyrian: !isHV })
              }}
            >
              <Sparkles size={15} />
              <span>{isHV ? 'Valyrian' : 'English'}</span>
            </button>

            <button
              type="button"
              className="realm-drawer-util-btn"
              onClick={() => go('/journey')}
            >
              <Compass size={15} />
              <span>{chronicle.knowledgePoints ?? chronicle.xp} PTS</span>
            </button>

            <button
              type="button"
              className="realm-drawer-util-btn"
              onClick={() => {
                soundEngine.playClick()
                setDrawerOpen(false)
                setSettingsOpen(true)
              }}
            >
              <Settings size={15} />
              <span>Settings</span>
            </button>
          </div>

          <div className="realm-drawer-grid">
            {PRIMARY_LINKS.map((item, idx) => (
              <button
                key={item.path}
                type="button"
                className={`realm-drawer-item ${location.pathname === item.path ? 'is-active' : ''}`}
                style={{ '--delay': `${idx * 35}ms` }}
                onClick={() => go(item.path)}
              >
                <span className="realm-drawer-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="realm-drawer-copy">
                  <span className="realm-drawer-title">
                    {item.valyrianKey ? tValyrian(item.valyrianKey, isHV) : item.label}
                  </span>
                  <span className="realm-drawer-desc">{item.desc}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="realm-drawer-secondary">
            <span className="realm-drawer-sec-label">CANON CONTINUITY MODE</span>
            <div className="realm-drawer-sec-links" style={{ marginBottom: 16 }}>
              {CONTINUITY_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`filter-pill ${continuity === m.id ? 'active' : ''}`}
                  onClick={() => setContinuityMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="realm-drawer-sec-label">CITADEL &amp; ROYAL CHAMBERS</span>
            <div className="realm-drawer-sec-links">
              {SECONDARY_LINKS.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  className="filter-pill"
                  onClick={() => go(item.path)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
