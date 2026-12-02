import { useState } from 'react'
import { Lock, Unlock, Sparkles, Terminal } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { VALYRIAN_PHRASES } from '../systems/valyrian'

const ARCHIVE_TIERS = [
  {
    tier: 1,
    name: 'ARCHIVE I — PUBLIC CITADEL SCROLLS',
    unlockHint: 'Open to all travelers entering Westeros.',
    lore: 'The Maesters of Oldtown preserve public histories of the Seven Kingdoms, the Great Houses, and the Pact upon the Isle of Faces.',
  },
  {
    tier: 2,
    name: 'ARCHIVE II — WHISPERS OF WINTER & BLOOD',
    unlockHint: 'Whisper "winter", "shame", or "rains of castamere", or uncover 2 milestones.',
    lore: 'White ravens fly only when the Conclave agrees the season has turned. Beneath the Twins, the musicians locked the gallery doors before the first chord of The Rains of Castamere sounded.',
  },
  {
    tier: 3,
    name: 'ARCHIVE III — OATHS OF ICE & REMEMBRANCE',
    unlockHint: 'Take the Night’s Watch Oath on The Wall or whisper "hodor" / "the north remembers".',
    lore: 'Before the Weirwood Heart Trees, oaths are witnessed through all time. Green-seers hear echoes of the past and future alike across the roots beneath Winterfell.',
  },
  {
    tier: 4,
    name: 'ARCHIVE IV — THE HOUSE OF BLACK & WHITE',
    unlockHint: 'Whisper "valar morghulis", "chaos", or "a lannister always pays his debts".',
    lore: 'In Braavos, beneath the Hall of Faces, initiates surrender their names to serve the Many-Faced God — born in the smoking slave mines of Old Valyria.',
  },
  {
    tier: 5,
    name: 'ARCHIVE V — VALYRIAN DRAGONLORE',
    unlockHint: 'Whisper "dracarys", "fire and blood", or "what is dead may never die".',
    lore: 'Dragonflame forged Valyrian steel through spells now lost in the Doom. Only three blades of Targaryen kingship—Blackfyre, Dark Sister, and Aegon’s crown—carried the Conqueror’s bloodline across the Narrow Sea.',
  },
  {
    tier: 6,
    name: 'ARCHIVE VI — THE LONG NIGHT & THE FIRST SWORD',
    unlockHint: 'Whisper "night king", "white walker", or "not today".',
    lore: 'There is only one god, and His name is Death. Beyond the Curtain of Light in the Lands of Always Winter sleeps the cold mirror to Valyria’s fire.',
  },
  {
    tier: 7,
    name: 'ARCHIVE VII — THE FORBIDDEN VAULT',
    unlockHint: 'Whisper "king in the north", enter the Konami Code (↑↑↓↓←→←→BA), or uncover 5 secrets.',
    lore: 'SEAL BROKEN: You stand inside the Restricted Vault beneath the Citadel’s obsidian glass candles. Here lie Maester Aemon’s private letters on the Prince That Was Promised, Septon Barth’s suppressed dragon-blood treatises, and the true Song of Ice and Fire.',
  },
]

const SECRET_HINTS = [
  { key: 'valar-morghulis', label: 'Braavosi Greeting', hint: 'Speak "valar morghulis" (or answer "valar dohaeris").' },
  { key: 'dracarys', label: 'Valyrian Flame', hint: 'Speak "dracarys" or "fire and blood" to awaken Dragon Mode.' },
  { key: 'konami-dragon', label: 'The Ancient Seal', hint: 'Enter the Konami Code (↑↑↓↓←→←→BA) anywhere on the site.' },
  { key: 'winter-snow', label: 'Northern Tempest', hint: 'Whisper "winter" or "winter is coming" to summon northern snow.' },
  { key: 'white-walker-mode', label: 'The Long Night', hint: 'Speak "night king" or "white walker" to freeze the realm.' },
  { key: 'hodor', label: 'The Cave Door', hint: 'Speak "hodor" or "hold the door".' },
  { key: 'chaos-ladder', label: 'Mockingbird’s Maxim', hint: 'Invoke "chaos" for Littlefinger’s whisper.' },
  { key: 'red-wedding', label: 'The Twins Echo', hint: 'Speak "rains of castamere" or "red wedding".' },
  { key: 'north-remembers-whisper', label: 'Manderly’s Oath', hint: 'Whisper "the north remembers".' },
  { key: 'drowned-god', label: 'Ironborn Litany', hint: 'Whisper "what is dead may never die".' },
  { key: 'lannister-gold', label: 'Casterly Vault', hint: 'Whisper "a lannister always pays his debts".' },
  { key: 'ygritte', label: 'Wildling Echo', hint: 'Whisper "you know nothing".' },
  { key: 'shame-bell', label: 'Sept of Baelor', hint: 'Whisper "shame" to toll the Sept bell.' },
  { key: 'syrio-forel', label: 'First Sword of Braavos', hint: 'Whisper "not today".' },
  { key: 'king-north', label: 'Coronation of Winter', hint: 'Whisper "king in the north" to unseal Archive VII.' },
  { key: 'seventh-kingdom', label: 'The Seventh Kingdom', hint: 'Strike the blades of the Iron Throne 7 times.' },
  { key: 'annoyed-raven', label: 'Overworked Rookery', hint: 'Summon the Raven Dispatch 6+ times.' },
]

export default function SecretArchive() {
  const [command, setCommand] = useState('')
  const [response, setResponse] = useState('Awaiting whisper...')
  const { chronicle, triggerEasterEgg } = useRealm()
  const unlocked = chronicle.unlockedArchives || [1]

  const invoke = (e) => {
    e.preventDefault()
    if (!command.trim()) return
    const ok = triggerEasterEgg(command)
    if (ok) {
      setResponse(`The Forbidden Archives answered "${command.trim()}".`)
      setCommand('')
    } else {
      setResponse(`The obsidian stones remain silent to "${command.trim()}". Try another canonical whisper below.`)
    }
  }

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">RESTRICTED SECTION OF THE CITADEL · SEVEN PROGRESSIVE TIERS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            The Forbidden <em>Archives</em>
          </h1>
          <p className="chronicle-subtitle">
            Archives Unsealed: {unlocked.length} / 7 · Secrets Discovered: {chronicle.secretsFound.length} / {SECRET_HINTS.length}. Unlock every tier through whispers and exploration — no account required.
          </p>
        </header>

        {/* Whisper Console */}
        <section className="manuscript-panel" style={{ marginBottom: 32, borderColor: 'rgba(201,168,76,0.45)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Terminal size={18} color="var(--gold)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)' }}>
              Whisper Interface
            </h2>
          </div>

          <form onSubmit={invoke} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            <input
              type="text"
              className="realm-input"
              style={{ flex: '1 1 260px' }}
              placeholder='Whisper "valar morghulis", "dracarys", "not today", "king in the north"...'
              value={command}
              onChange={(e) => setCommand(e.target.value)}
            />
            <button type="submit" className="btn-forged">
              Speak Command
            </button>
          </form>
          <p style={{ fontStyle: 'italic', color: 'var(--gold-bright)', fontSize: 14.5 }}>{response}</p>
        </section>

        {/* 7 Progressive Archive Tiers */}
        <section style={{ marginBottom: 34 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)', marginBottom: 16 }}>
            The Seven Sealed Vaults
          </h2>
          <div style={{ display: 'grid', gap: 14 }}>
            {ARCHIVE_TIERS.map((a) => {
              const isOpen = unlocked.includes(a.tier)
              return (
                <div
                  key={a.tier}
                  className="manuscript-panel"
                  style={{
                    borderColor: isOpen ? 'var(--gold)' : 'rgba(201,168,76,0.16)',
                    background: isOpen ? 'rgba(201,168,76,0.08)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {isOpen ? <Unlock size={16} color="var(--gold-bright)" /> : <Lock size={16} color="var(--ash-dim)" />}
                      <strong style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.2em', color: isOpen ? 'var(--gold-bright)' : 'var(--ash)' }}>
                        {a.name}
                      </strong>
                    </div>
                    <span className="canon-badge">{isOpen ? 'UNSEALED' : 'SEALED'}</span>
                  </div>
                  {isOpen ? (
                    <p style={{ color: 'var(--parchment)', fontSize: 15.5, lineHeight: 1.75, margin: 0 }}>{a.lore}</p>
                  ) : (
                    <p style={{ color: 'var(--ash-dim)', fontStyle: 'italic', fontSize: 14, margin: 0 }}>
                      Unlock requirement: {a.unlockHint}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* 17 Secret Whispers Checklist */}
        <section className="manuscript-panel" style={{ marginBottom: 32 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 18 }}>
            <Lock size={18} style={{ marginRight: 8, color: 'var(--gold)' }} />
            17 Hidden Mysteries of the Realm
          </h2>
          <div className="grid-3">
            {SECRET_HINTS.map((s) => {
              const found = chronicle.secretsFound.includes(s.key)
              return (
                <div
                  key={s.key}
                  style={{
                    padding: 16,
                    background: found ? 'rgba(201,168,76,0.12)' : 'rgba(10,9,7,0.8)',
                    border: `1px solid ${found ? 'var(--gold)' : 'rgba(201,168,76,0.16)'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.16em', color: found ? 'var(--gold-bright)' : 'var(--parchment)' }}>
                      {s.label}
                    </strong>
                    <span className="canon-badge">{found ? 'FOUND' : 'HIDDEN'}</span>
                  </div>
                  <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash)', margin: 0 }}>{s.hint}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Verified High Valyrian Lexicon */}
        <section className="manuscript-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Sparkles size={18} color="var(--gold)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)' }}>
              Verified High Valyrian Lexicon
            </h2>
          </div>
          <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--ash)', marginBottom: 18 }}>
            Authentic phrases sourced strictly from canonical texts and David J. Peterson&apos;s official High Valyrian language.
          </p>
          <div className="grid-3">
            {VALYRIAN_PHRASES.map((p) => (
              <div key={p.hv} style={{ padding: 14, background: 'rgba(10,9,7,0.85)', border: '1px solid rgba(201,168,76,0.16)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, color: 'var(--gold-bright)', marginBottom: 4 }}>
                  {p.hv}
                </div>
                <div style={{ color: 'var(--parchment)', fontSize: 14.5 }}>&ldquo;{p.english}&rdquo;</div>
                <div style={{ fontSize: 11.5, color: 'var(--ash-dim)', marginTop: 4 }}>{p.source}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
