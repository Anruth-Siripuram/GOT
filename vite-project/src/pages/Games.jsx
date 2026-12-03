import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Gamepad2, Trophy } from 'lucide-react'
import { GAMES_CATALOG, getGameBySlug } from '../data/gamesRegistry'
import { loadCompletedGames } from '../systems/gameStorage'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'
import './Games.css'

const CATEGORIES = ['All', 'Action & Dragons', 'Combat', 'Naval & Defense', 'Strategy & Coin', 'Lore & Heraldry']

export default function Games() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [category, setCategory] = useState('All')
  const { chronicle, navigateRealm } = useRealm()

  // Redirect legacy /games?game=<id> deep links straight into the dedicated /games/<slug> arena!
  const legacyParam = searchParams.get('game')
  useEffect(() => {
    if (!legacyParam) return
    const match = getGameBySlug(legacyParam)
    if (match) {
      navigate(`/games/${match.slug}`, { replace: true })
    }
  }, [legacyParam, navigate])

  const completed = loadCompletedGames()
  const flagship = GAMES_CATALOG.filter((g) => g.featured)
  const filtered = GAMES_CATALOG.filter((g) => category === 'All' || g.category === category)

  const enterGame = (game) => {
    soundEngine.playSword()
    navigateRealm(`/games/${game.slug}`, {
      title: game.title.toUpperCase(),
      sub: game.subtitle.toUpperCase(),
      sigil: game.sigil,
    })
  }

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">ROYAL TRAINING GROUND · DEDICATED FULL-SCREEN ARENAS</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            THE GAMES OF <em>WESTEROS</em>
          </h1>
          <p className="chronicle-subtitle">
            Choose your trial. Master your skill. Earn your place in the Seven Kingdoms.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
            <span className="canon-badge">
              <Gamepad2 size={12} /> {GAMES_CATALOG.length} Playable Trials
            </span>
            <span className="canon-badge">
              <Trophy size={12} /> {completed.length} Trials Conquered
            </span>
          </div>
        </header>

        {/* FLAGSHIP FULL-ARENA TRIALS */}
        <section style={{ marginBottom: 46 }}>
          <div style={{ marginBottom: 18 }}>
            <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
              FEATURED BATTLEFIELDS &amp; CHAMBERS
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(22px, 3vw, 32px)', color: 'var(--parchment-light)' }}>
              Flagship Trials of the Realm
            </h2>
          </div>

          <div className="games-flagship-grid">
            {flagship.map((g) => {
              const best = chronicle.gameScores?.[g.scoreKey] || 0
              const isDone = completed.includes(g.slug)
              return (
                <article
                  key={g.slug}
                  className="game-showcase-card"
                  style={{ '--card-accent': g.accent, background: g.bg }}
                >
                  <div>
                    <div className="game-showcase-top" style={{ marginBottom: 14 }}>
                      <Sigil type={g.sigil} size={62} color={g.accent} />
                      <div className="game-showcase-badges">
                        <span className="canon-badge" style={{ borderColor: g.accent, color: g.accent }}>
                          {g.mode}
                        </span>
                        {isDone && (
                          <span className="canon-badge" style={{ borderColor: '#6db55c', color: '#9ed49e' }}>
                            <CheckCircle2 size={11} /> CONQUERED
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="game-showcase-title">{g.title}</h3>
                    <p className="game-showcase-sub">{g.subtitle}</p>
                    <p className="game-showcase-lore">{g.lore}</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="game-showcase-meta">
                      <div className="game-meta-cell">
                        <span className="game-meta-k">Difficulty</span>
                        <span className="game-meta-v">{g.difficulty}</span>
                      </div>
                      <div className="game-meta-cell">
                        <span className="game-meta-k">Best Record</span>
                        <span className="game-meta-v" style={{ color: 'var(--gold-bright)' }}>
                          {best > 0 ? best.toLocaleString() : 'Unclaimed'}
                        </span>
                      </div>
                    </div>

                    <p className="game-showcase-controls" style={{ margin: 0 }}>
                      <strong style={{ color: 'var(--gold)' }}>Controls:</strong> {g.controlsDesktop} · <em>Mobile:</em> {g.controlsMobile}
                    </p>

                    <button
                      type="button"
                      className="btn-forged game-showcase-cta"
                      onClick={() => enterGame(g)}
                    >
                      {g.cta} <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* FULL 14-TRIAL DIRECTORY BY CATEGORY */}
        <section>
          <div style={{ marginBottom: 16 }}>
            <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
              COMPLETE ROYAL ARCADE
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 2.6vw, 28px)', color: 'var(--parchment-light)' }}>
              All {GAMES_CATALOG.length} Trials of Westeros
            </h2>
          </div>

          <div className="filter-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => {
                  soundEngine.playClick()
                  setCategory(cat)
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="games-all-grid">
            {filtered.map((g) => {
              const best = chronicle.gameScores?.[g.scoreKey] || 0
              const isDone = completed.includes(g.slug)
              return (
                <article
                  key={g.slug}
                  className="manuscript-panel interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    borderColor: `color-mix(in srgb, ${g.accent} 34%, transparent)`,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <Sigil type={g.sigil} size={42} color={g.accent} />
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <span className="canon-badge">{g.category}</span>
                        {isDone && (
                          <span className="canon-badge" style={{ borderColor: '#6db55c', color: '#9ed49e' }}>
                            WON
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--parchment-light)', marginBottom: 4 }}>
                      {g.title}
                    </h3>
                    <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash)', marginBottom: 10 }}>
                      {g.lore}
                    </p>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.16em', color: 'var(--gold)' }}>
                      {g.difficulty} · BEST: {best > 0 ? best.toLocaleString() : '—'}
                    </div>
                  </div>

                  <button type="button" className="btn-oath" style={{ width: '100%' }} onClick={() => enterGame(g)}>
                    {g.cta} <ArrowRight size={14} />
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
