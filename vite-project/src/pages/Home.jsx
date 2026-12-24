import { useState } from 'react'
import { Compass, Flame, Shield, Swords, Crown, Sparkles, BookOpen, ScrollText, Lock, Globe } from 'lucide-react'
import Hero from '../components/Hero'
import Section1 from '../components/Section1'
import Sigil from '../components/Sigil/Sigil'
import { GREAT_HOUSES } from '../data/houses'
import { CHARACTERS } from '../data/characters'
import { DRAGONS } from '../data/dragons'
import { BATTLES } from '../data/battles'
import { QUOTES } from '../data/quotes'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import { tValyrian } from '../systems/valyrian'
import { DAY_IN_WESTEROS_SCENES } from '../systems/sessionJourney'

function pickNextQuoteIndex(prev) {
  let next = Math.floor(Math.random() * QUOTES.length)
  if (next === prev) next = (prev + 1) % QUOTES.length
  return next
}

const KINGDOM_CARDS = [
  { name: 'The North', seat: 'Winterfell', house: 'House Stark', sigil: 'stark', accent: '#8fafc4', route: '/houses/stark', desc: 'Vast, frozen, older than the Wall — ruled by the blood of the First Men.' },
  { name: 'The Westerlands', seat: 'Casterly Rock', house: 'House Lannister', sigil: 'lannister', accent: '#d4a84b', route: '/houses/lannister', desc: 'Gold-veined mountains towering over the Sunset Sea.' },
  { name: 'The Crownlands', seat: "King's Landing", house: 'The Iron Throne', sigil: 'crown', accent: '#c0392b', route: '/kings-landing', desc: 'The seat of royal power, intrigue, and the Red Keep.' },
  { name: 'The Reach', seat: 'Highgarden', house: 'House Tyrell', sigil: 'tyrell', accent: '#5a9e48', route: '/houses/tyrell', desc: 'Fertile fields, chivalry, and the ancient Citadel of Oldtown.' },
  { name: 'The Stormlands', seat: "Storm's End", house: 'House Baratheon', sigil: 'baratheon', accent: '#c9a84c', route: '/houses/baratheon', desc: 'Tempest-carved coasts and unbreakable granite walls.' },
  { name: 'The Iron Islands', seat: 'Pyke', house: 'House Greyjoy', sigil: 'greyjoy', accent: '#b8a040', route: '/houses/greyjoy', desc: 'Bleak sea-stacks where ironborn answer only the Drowned God.' },
  { name: 'Dorne', seat: 'Sunspear', house: 'House Martell', sigil: 'martell', accent: '#d46a2c', route: '/houses/martell', desc: 'Sun-baked spears and deserts that defied Aegon’s dragons.' },
  { name: 'The Wall & Beyond', seat: 'Castle Black', house: "Night's Watch", sigil: 'nights-watch', accent: '#8ec8eb', route: '/the-wall', desc: 'Seven hundred feet of ancient ice guarding the realms of men.' },
]

export default function Home() {
  const { chronicle, rankInfo, navigateRealm, swearHouseOath } = useRealm()
  const [quoteIdx, setQuoteIdx] = useState(0)
  const isHV = chronicle.settings.highValyrian

  const consultOracle = () => {
    soundEngine.playClick()
    setQuoteIdx((prev) => pickNextQuoteIndex(prev))
  }

  const dayScene = DAY_IN_WESTEROS_SCENES.find((s) => s.id === chronicle.daySceneId) || DAY_IN_WESTEROS_SCENES[0]

  const currentQuote = QUOTES[quoteIdx]

  return (
    <div>
      {/* 1. CINEMATIC HERO */}
      <Hero />

      {/* 2. THE SEVEN KINGDOMS */}
      <section id="seven-kingdoms" className="realm-page" style={{ minHeight: 'auto', paddingTop: 96, paddingBottom: 88 }}>
        <div className="realm-container">
          <header className="chronicle-header">
            <span className="chronicle-eyebrow">{tValyrian('greeting', isHV)}</span>
            <div className="chronicle-ornament">
              <span className="chronicle-ornament-line" />
              <span className="chronicle-ornament-diamond" />
              <span className="chronicle-ornament-line right" />
            </div>
            <h2 className="chronicle-title">
              The Seven <em>Kingdoms</em>
            </h2>
            <p className="chronicle-subtitle">
              From the snow-bound weirwoods of Winterfell to the red spears of Sunspear — choose a realm to enter its history.
            </p>
          </header>

          <div className="grid-4">
            {KINGDOM_CARDS.map((k) => (
              <div
                key={k.name}
                className="manuscript-panel interactive"
                onClick={() => navigateRealm(k.route)}
                style={{ cursor: 'pointer', borderColor: `${k.accent}44` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <Sigil type={k.sigil} size={36} color={k.accent} />
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: k.accent }}>
                    {k.seat.toUpperCase()}
                  </span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 19, color: 'var(--parchment-light)', marginBottom: 6 }}>
                  {k.name}
                </h3>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.22em', color: 'var(--gold-dim)', marginBottom: 10 }}>
                  {k.house.toUpperCase()}
                </p>
                <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--ash)' }}>{k.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. THE NOBLE HOUSES (EVOLVED SECTION 1) */}
      <Section1 />

      {/* 4. DIVE INTO THE KNOWN WORLD (3D) + INTERACTIVE MAP + CHARACTERS + DRAGONS */}
      <section className="realm-page" style={{ minHeight: 'auto', paddingTop: 92, paddingBottom: 92 }}>
        <div className="realm-container" style={{ display: 'flex', flexDirection: 'column', gap: 76 }}>
          {/* Flagship 3D Experience Portal: DIVE INTO THE KNOWN WORLD */}
          <div
            className="manuscript-panel"
            style={{
              position: 'relative',
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 32,
              alignItems: 'center',
              borderColor: 'rgba(201,168,76,0.58)',
              background:
                'radial-gradient(circle at 82% 38%, rgba(58,112,152,0.28), transparent 52%), radial-gradient(circle at 18% 12%, rgba(201,168,76,0.16), transparent 48%), linear-gradient(155deg, rgba(12,15,21,0.96), rgba(7,8,11,0.98))',
              boxShadow: '0 22px 60px rgba(0,0,0,0.65)',
            }}
          >
            <div>
              <span className="chronicle-eyebrow" style={{ textAlign: 'left', color: 'var(--gold-bright)' }}>
                FLAGSHIP 3D WORLD EXPLORATION · NEW EXPERIENCE
              </span>
              <h2 className="chronicle-title" style={{ fontSize: 'clamp(28px, 4vw, 48px)', textAlign: 'left' }}>
                Dive Into the <em>Known World</em>
              </h2>
              <p style={{ color: 'var(--parchment)', fontSize: 16, fontStyle: 'italic', lineHeight: 1.7, marginBottom: 24 }}>
                Explore the lands of ice and fire through an immersive three-dimensional geographical experience. Pan across a flat 3D relief map of Westeros, Essos, Sothoryos, and Ulthos as mountain ranges, flowing rivers, forests, and 90 uniquely modeled castles, cities, and landmarks physically rise from the terrain.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="button" className="btn-forged" onClick={() => navigateRealm('/known-world')}>
                  <Globe size={15} /> Explore the Known World
                </button>
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/known-world?loc=winterfell')}>
                  Descend to Winterfell
                </button>
              </div>
            </div>
            <div
              style={{
                padding: 24,
                background: 'radial-gradient(circle at 50% 45%, rgba(76,130,168,0.18), rgba(6,8,12,0.92))',
                border: '1px solid rgba(201,168,76,0.28)',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 12,
              }}
            >
              {[
                ['Flat 3D Relief Map', 'Westeros · Essos · Sothoryos · Ulthos'],
                ['Rising Castles', 'Winterfell · Red Keep · Dragonstone'],
                ['5 Zoom Levels', 'World Overview to Close Citadel Inspection'],
                ['Character Journeys', 'Quartermaester Chronology & Hidden Secrets'],
              ].map(([title, sub]) => (
                <div key={title} style={{ padding: 14, background: 'rgba(8,10,14,0.78)', border: '1px solid rgba(201,168,76,0.18)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.16em', color: 'var(--gold-bright)' }}>{title}</p>
                  <p style={{ fontSize: 12.5, fontStyle: 'italic', color: 'var(--ash)' }}>{sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Existing Interactive 2D Map Portal (Preserved Intact) */}
          <div
            className="manuscript-panel"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 32,
              alignItems: 'center',
              borderColor: 'rgba(201,168,76,0.38)',
            }}
          >
            <div>
              <span className="chronicle-eyebrow" style={{ textAlign: 'left' }}>
                WAR ROOM OF THE KNOWN WORLD
              </span>
              <h2 className="chronicle-title" style={{ fontSize: 'clamp(26px, 3.6vw, 44px)', textAlign: 'left' }}>
                The Map of <em>Westeros</em>
              </h2>
              <p style={{ color: 'var(--ash)', fontSize: 16, fontStyle: 'italic', marginBottom: 24 }}>
                Chart 20 legendary strongholds from Beyond the Wall to Qarth, toggle the Great Houses War Room overlay, and uncover regional histories.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="button" className="btn-forged" onClick={() => navigateRealm('/map')}>
                  <Compass size={15} /> Open Interactive Map
                </button>
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/kings-landing')}>
                  Enter King&apos;s Landing
                </button>
              </div>
            </div>
            <div
              style={{
                padding: 24,
                background: 'radial-gradient(circle at 50% 50%, rgba(201,168,76,0.12), rgba(8,7,6,0.92))',
                border: '1px solid rgba(201,168,76,0.22)',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 12,
              }}
            >
              {[
                ['20 Strongholds', 'Westeros & Essos'],
                ['10 Regions', 'Hover & Inspect'],
                ['War Room Mode', 'Alliances & Armies'],
                ['Dynamic Weather', 'Snow, Ash & Storm'],
              ].map(([title, sub]) => (
                <div key={title} style={{ padding: 14, background: 'rgba(10,9,7,0.75)', border: '1px solid rgba(201,168,76,0.14)' }}>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.18em', color: 'var(--gold-bright)' }}>{title}</p>
                  <p style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ash-dim)' }}>{sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Meet the Characters */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
              <div>
                <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 6 }}>
                  LEGENDS & SHADOWS
                </span>
                <h2 className="chronicle-title" style={{ fontSize: 'clamp(26px, 3.6vw, 42px)', textAlign: 'left', marginBottom: 0 }}>
                  Characters of <em>Westeros</em>
                </h2>
              </div>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/characters')}>
                Full Database & Relationship Web
              </button>
            </div>
            <div className="grid-4">
              {CHARACTERS.slice(0, 4).map((ch) => (
                <div
                  key={ch.id}
                  className="manuscript-panel interactive"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigateRealm(`/characters/${ch.id}`, { title: ch.name.toUpperCase(), sub: ch.house.toUpperCase(), sigil: ch.houseId })}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <Sigil type={ch.houseId} size={32} color="var(--gold)" />
                    <span className="canon-badge">{ch.category}</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--parchment-light)', marginBottom: 4 }}>
                    {ch.name}
                  </h3>
                  <p style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.2em', color: 'var(--gold-dim)', marginBottom: 10 }}>
                    {ch.titles[0]}
                  </p>
                  <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash)' }}>
                    &ldquo;{ch.quotes[0]}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Dragons & Battles Split Showcase */}
          <div className="grid-2">
            <div className="manuscript-panel" style={{ borderColor: 'rgba(184,41,47,0.4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <Flame size={20} color="#d93829" />
                <span className="chronicle-eyebrow" style={{ marginBottom: 0 }}>
                  FIRE MADE FLESH
                </span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 10 }}>
                The Dragons of Valyria
              </h3>
              <p style={{ color: 'var(--ash)', fontStyle: 'italic', marginBottom: 18 }}>
                Study all 18 canonical dragons — from Balerion the Black Dread and Vhagar to Caraxes, Sunfyre, and Drogon — with Book, TV, and House of the Dragon continuity clearly marked.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
                {DRAGONS.slice(0, 5).map((d) => (
                  <span key={d.id} className="canon-badge canon-badge--hotd">
                    {d.name}
                  </span>
                ))}
              </div>
              <button type="button" className="btn-blood" onClick={() => navigateRealm('/dragons')}>
                Enter the Dragonpit
              </button>
            </div>

            <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.35)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <Swords size={20} color="var(--gold)" />
                <span className="chronicle-eyebrow" style={{ marginBottom: 0 }}>
                  HISTORY WRITTEN IN STEEL
                </span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 10 }}>
                Battles & Chronicles
              </h3>
              <p style={{ color: 'var(--ash)', fontStyle: 'italic', marginBottom: 18 }}>
                Walk the interactive timeline from the Dawn Age to 305 AC, inspect 15 decisive wars, and browse legendary Valyrian blades, faiths, and secret orders.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
                {BATTLES.slice(3, 7).map((b) => (
                  <span key={b.id} className="canon-badge">
                    {b.name}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn-forged" onClick={() => navigateRealm('/battles')}>
                  Battle Chronicles
                </button>
                <button type="button" className="btn-oath" onClick={() => navigateRealm('/chronicles')}>
                  <BookOpen size={14} /> Maester&apos;s Archive
                </button>
              </div>
            </div>
          </div>

          {/* A Day in Westeros + Royal Chambers Strip */}
          <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <div>
                <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
                  A DAY IN WESTEROS · {dayScene.location.toUpperCase()}
                </span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 2.6vw, 28px)', color: 'var(--parchment-light)', margin: 0 }}>
                  {dayScene.headline}
                </h3>
              </div>
              <button type="button" className="btn-forged" onClick={() => navigateRealm('/realm')}>
                <Compass size={14} /> Open Realm Hub
              </button>
            </div>
            <p style={{ color: 'var(--ash)', fontStyle: 'italic', marginBottom: 18 }}>
              {dayScene.conflict} — <em>&ldquo;{dayScene.quote}&rdquo;</em>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/rulers')}>
                <Crown size={14} /> Who Rules Westeros?
              </button>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/war-room')}>
                <Swords size={14} /> War of the Five Kings &amp; Great Council
              </button>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/citadel')}>
                <BookOpen size={14} /> The Citadel Library
              </button>
              <button type="button" className="btn-oath" onClick={() => navigateRealm(dayScene.suggested.route)}>
                {dayScene.suggested.label} →
              </button>
            </div>
          </div>

          {/* Choose Your House Oath Bar */}
          <div className="manuscript-panel" style={{ textAlign: 'center', padding: '44px 28px' }}>
            <span className="chronicle-eyebrow">CHOOSE YOUR SESSION BANNER</span>
            <h2 className="chronicle-title" style={{ fontSize: 'clamp(26px, 4vw, 46px)' }}>
              Which House Will You <em>Swear Yourself To?</em>
            </h2>
            <p className="chronicle-subtitle" style={{ marginBottom: 28 }}>
              Your banner shifts realm accents and weather across this visit — no account or login required.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              {GREAT_HOUSES.map((h) => {
                const active = chronicle.house === h.id && chronicle.houseSworn
                return (
                  <button
                    key={h.id}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '11px 18px',
                      borderColor: active ? h.accent : undefined,
                    }}
                    onClick={() => swearHouseOath(h.id)}
                  >
                    <Sigil type={h.sigilKey} size={18} color={h.accent} />
                    <span>{h.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Maester's Oracle (Canonical Quote Generator) */}
          <div className="manuscript-panel" style={{ textAlign: 'center', padding: '44px 28px', borderColor: 'rgba(201,168,76,0.34)' }}>
            <span className="chronicle-eyebrow">THE MAESTER&apos;S ORACLE</span>
            <blockquote
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(19px, 2.4vw, 28px)',
                fontStyle: 'italic',
                color: 'var(--parchment-light)',
                maxWidth: 760,
                margin: '16px auto 16px',
                lineHeight: 1.55,
              }}
            >
              &ldquo;{currentQuote.text}&rdquo;
            </blockquote>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.28em', color: 'var(--gold)', marginBottom: 6 }}>
              — {currentQuote.speaker.toUpperCase()} · {currentQuote.house.toUpperCase()}
            </p>
            <p style={{ fontSize: 13.5, color: 'var(--ash-dim)', maxWidth: 620, margin: '0 auto 14px' }}>
              {currentQuote.context}
            </p>
            <div style={{ marginBottom: 22 }}>
              <span className="canon-badge">{currentQuote.canon}</span>
            </div>
            <button type="button" className="btn-oath" onClick={consultOracle}>
              <ScrollText size={14} /> Consult the Archives
            </button>
          </div>

          {/* Iron Throne + Games + Quiz + Profile + Secret Vault */}
          <div className="grid-3">
            <div className="manuscript-panel interactive" style={{ cursor: 'pointer' }} onClick={() => navigateRealm('/iron-throne')}>
              <Crown size={22} color="var(--gold)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 8 }}>
                The Iron Throne
              </h3>
              <p style={{ color: 'var(--ash)', fontStyle: 'italic', marginBottom: 16 }}>
                Rotate and inspect Aegon’s thousand blades, test your fate upon the throne, and face sudden political consequences.
              </p>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: 'var(--gold)' }}>
                CLAIM THE THRONE →
              </span>
            </div>

            <div className="manuscript-panel interactive" style={{ cursor: 'pointer' }} onClick={() => navigateRealm('/games')}>
              <Swords size={22} color="var(--gold)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 8 }}>
                14 Trials of Westeros
              </h3>
              <p style={{ color: 'var(--ash)', fontStyle: 'italic', marginBottom: 16 }}>
                Dragon Rider, Hold the Wall, Battle of Blackwater, Joust, Sword Duel, Master of Coin, Dragon Egg Hatching, Battle Simulator, and more — with Squire to King difficulty.
              </p>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: 'var(--gold)' }}>
                ENTER THE ARENA →
              </span>
            </div>

            <div className="manuscript-panel interactive" style={{ cursor: 'pointer' }} onClick={() => navigateRealm('/quiz')}>
              <Sparkles size={22} color="var(--gold)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 8 }}>
                Who Are You in Westeros?
              </h3>
              <p style={{ color: 'var(--ash)', fontStyle: 'italic', marginBottom: 16 }}>
                Answer 10 chronicle dilemmas to discover your true House, role, combat style, and standing across the Seven Kingdoms.
              </p>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.28em', color: 'var(--gold)' }}>
                TAKE THE TRIAL →
              </span>
            </div>
          </div>

          {/* Current Session Journey & Forbidden Archives Strip */}
          <div className="grid-2">
            <div className="manuscript-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
              <div>
                <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
                  YOUR CURRENT JOURNEY THROUGH WESTEROS
                </span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)' }}>
                  {chronicle.ephemeralTitle}
                </h3>
                <p style={{ color: 'var(--ash)', fontSize: 14 }}>
                  Standing: <strong style={{ color: 'var(--gold-bright)' }}>{rankInfo.rank}</strong> · {chronicle.knowledgePoints ?? chronicle.xp} Knowledge ·{' '}
                  {chronicle.achievements.length} Discoveries · {chronicle.visitedLocations.length}/24 Strongholds
                </p>
              </div>
              <button type="button" className="btn-forged" onClick={() => navigateRealm('/journey')}>
                <Shield size={14} /> View Journey
              </button>
            </div>

            <div className="manuscript-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
              <div>
                <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 4 }}>
                  THE FORBIDDEN ARCHIVES (7 TIERS)
                </span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)' }}>
                  {(chronicle.unlockedArchives || [1]).length} / 7 Vaults Unsealed ({chronicle.secretsFound.length} Secrets)
                </h3>
                <p style={{ color: 'var(--ash)', fontSize: 14, fontStyle: 'italic' }}>
                  Whisper ancient Valyrian phrases, awaken Dragon Mode, or unlock Archive VII — The Forbidden Vault.
                </p>
              </div>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/secret')}>
                <Lock size={14} /> Enter Archives
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
