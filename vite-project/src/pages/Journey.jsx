import { useState } from 'react'
import { Compass, Trophy, MapPin, Shield, Lock, Unlock, RotateCcw, ArrowRight, Sparkles } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { ACHIEVEMENTS } from '../systems/achievements'
import { computePlayerStats } from '../systems/progression'
import { GREAT_HOUSES } from '../data/houses'
import Sigil from '../components/Sigil/Sigil'

export default function Journey() {
  const { chronicle, rankInfo, swearHouseOath, resetChronicle, navigateRealm } = useRealm()
  const [confirmReset, setConfirmReset] = useState(false)

  const stats = computePlayerStats(chronicle)
  const unlockedTiers = chronicle.unlockedArchives || [1]

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">STATELESS SESSION RECORD · NO ACCOUNT REQUIRED</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">The Chronicles of Westeros</h1>
          <p className="chronicle-subtitle">
            Your current journey through Westeros during this visit. No login, no personal account, and no server tracking — simply explore, discover secrets, and test your steel.
          </p>
        </header>

        {/* Ephemeral Journey Banner */}
        <section className="parchment-panel" style={{ marginBottom: 26, borderColor: 'rgba(201,168,76,0.42)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Sigil type={chronicle.house || 'stark'} size={74} color="var(--house-accent)" />
              <div>
                <span className="realm-badge" style={{ marginBottom: 6 }}>
                  <Compass size={11} /> CURRENT SESSION TITLE
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 3vw, 34px)', color: 'var(--parchment-light)', margin: 0 }}>
                  {chronicle.ephemeralTitle}
                </h2>
                <p style={{ fontStyle: 'italic', color: 'var(--gold-bright)', margin: '4px 0 0' }}>
                  {rankInfo.rank} — {rankInfo.rankTitle} · Banner of House {chronicle.house?.toUpperCase()}
                </p>
              </div>
            </div>

            <div style={{ flex: '1 1 210px', minWidth: 0, maxWidth: 320 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)', marginBottom: 6 }}>
                <span>KNOWLEDGE POINTS</span>
                <span>{chronicle.knowledgePoints ?? chronicle.xp} PTS</span>
              </div>
              <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(201,168,76,0.35)', marginBottom: 6 }}>
                <div style={{ width: `${rankInfo.progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--blood), var(--gold-bright))' }} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--ash-dim)' }}>
                Next Standing: {rankInfo.nextRank} ({rankInfo.nextXp} PTS)
              </div>
            </div>
          </div>
        </section>

        {/* Session Metrics & Attributes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 20, marginBottom: 26 }}>
          <div className="parchment-panel">
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 14 }}>
              JOURNEY DISCOVERIES (THIS VISIT)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {[
                { label: 'Regions Explored', val: chronicle.visitedLocations.length, icon: MapPin },
                { label: 'Houses Visited', val: chronicle.visitedHouses.length, icon: Shield },
                { label: 'Secrets Uncovered', val: chronicle.secretsFound.length, icon: Sparkles },
                { label: 'Trials Won', val: chronicle.gamesWon, icon: Trophy },
              ].map((s) => (
                <div key={s.label} style={{ padding: 14, background: 'rgba(8,7,5,0.65)', border: '1px solid rgba(201,168,76,0.16)' }}>
                  <div style={{ fontSize: 26, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>{s.val}</div>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-heading)', letterSpacing: '0.14em', color: 'var(--ash-dim)' }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 18 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.22em', color: 'var(--gold)', marginBottom: 8 }}>
                SWITCH SESSION BANNER THEME
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {GREAT_HOUSES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`filter-pill ${chronicle.house === h.id ? 'active' : ''}`}
                    onClick={() => swearHouseOath(h.id)}
                  >
                    {h.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="parchment-panel">
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 14 }}>
              REALM STANDING ATTRIBUTES
            </h3>
            {Object.entries(stats).map(([key, val]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.18em', color: 'var(--parchment)', marginBottom: 4 }}>
                  <span>{key.toUpperCase()}</span>
                  <span>{val}</span>
                </div>
                <div style={{ height: 7, background: 'rgba(255,255,255,0.08)' }}>
                  <div style={{ width: `${val}%`, height: '100%', background: 'linear-gradient(90deg, var(--house-accent), var(--gold-bright))' }} />
                </div>
              </div>
            ))}

            <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(201,168,76,0.16)' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)', marginBottom: 8 }}>
                FORBIDDEN ARCHIVES UNSEALED ({unlockedTiers.length} / 7)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[1, 2, 3, 4, 5, 6, 7].map((t) => {
                  const open = unlockedTiers.includes(t)
                  return (
                    <button
                      key={t}
                      type="button"
                      className={`filter-pill ${open ? 'active' : ''}`}
                      onClick={() => navigateRealm('/secret')}
                    >
                      {open ? <Unlock size={11} style={{ marginRight: 4 }} /> : <Lock size={11} style={{ marginRight: 4 }} />}
                      Archive {t}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Session Achievements / Discoveries */}
        <section className="parchment-panel" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 12, letterSpacing: '0.24em', color: 'var(--gold)', margin: 0 }}>
              SESSION MILESTONES ({chronicle.achievements.length} / {ACHIEVEMENTS.length})
            </h3>
            <button type="button" className="btn-oath" onClick={() => navigateRealm('/games')} style={{ padding: '7px 14px' }}>
              Enter Trials of Westeros <ArrowRight size={13} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {ACHIEVEMENTS.map((a) => {
              const earned = chronicle.achievements.includes(a.id)
              return (
                <div
                  key={a.id}
                  style={{
                    padding: 12,
                    background: earned ? 'rgba(201, 168, 76, 0.12)' : 'rgba(10, 9, 7, 0.6)',
                    border: `1px solid ${earned ? 'var(--gold)' : 'rgba(201, 168, 76, 0.14)'}`,
                    opacity: earned ? 1 : 0.62,
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.14em', color: earned ? 'var(--gold-bright)' : 'var(--ash)' }}>
                    {a.title}
                  </div>
                  <div style={{ fontSize: 12.5, fontStyle: 'italic', color: 'var(--ash-dim)', marginTop: 3 }}>{a.description}</div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Stateless Reset */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ash-dim)' }}>
            All progress lives solely in your current browser tab session. Close the tab or reset below to start anew.
          </span>
          {!confirmReset ? (
            <button type="button" className="btn-oath" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Begin Fresh Journey
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-blood"
                onClick={() => {
                  resetChronicle()
                  setConfirmReset(false)
                }}
              >
                Confirm Fresh Journey
              </button>
              <button type="button" className="btn-oath" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
