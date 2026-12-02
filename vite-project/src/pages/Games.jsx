import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Award, BookOpen, Coins, Crown, Flame, Grid2X2, ScrollText, Shield, Ship, Snowflake, Sparkles, Swords } from 'lucide-react'
import DragonRiderGame from '../components/Game/DragonRiderGame'
import HoldTheWallGame from '../components/Game/HoldTheWallGame'
import BlackwaterGame from '../components/Game/BlackwaterGame'
import TournamentJoustGame from '../components/Game/TournamentJoustGame'
import SwordDuelGame from '../components/Game/SwordDuelGame'
import SigilMatchGame from '../components/Game/SigilMatchGame'
import BattleSimulator from '../components/Game/BattleSimulator'
import MasterOfCoinGame from '../components/Game/MasterOfCoinGame'
import DragonEggGame from '../components/Game/DragonEggGame'
import ThroneGame from '../components/Game/ThroneGame'
import { BattleTriviaGame, NameThatHouseGame, WhoSaidItGame } from '../components/Game/LoreGames'
import { useRealm } from '../systems/RealmContext'

const ALL_GAMES = [
  { id: 'dragon-rider', title: 'Dragon Rider', sub: 'Fire-Breathing Flying Arcade', icon: Flame, tag: 'ACTION', category: 'Action & Dragons' },
  { id: 'dragon-egg', title: 'Dragon Egg Hatching', sub: 'Valyrian Flame Rune Ritual', icon: Sparkles, tag: 'NEW', category: 'Action & Dragons' },
  { id: 'blackwater', title: 'Blackwater Wildfire', sub: 'Wildfire Naval Defense', icon: Ship, tag: 'NAVAL', category: 'Naval & Defense' },
  { id: 'hold-wall', title: 'Hold the Wall', sub: 'Castle Black Archer Defense', icon: Snowflake, tag: 'DEFENSE', category: 'Naval & Defense' },
  { id: 'joust', title: 'Tournament Joust', sub: 'Royal Tourney Lance Timing', icon: Award, tag: 'COMBAT', category: 'Combat' },
  { id: 'sword-duel', title: 'Trial by Combat', sub: 'Real-Time Parry & Riposte Duel', icon: Swords, tag: 'COMBAT', category: 'Combat' },
  { id: 'master-coin', title: 'Master of Coin', sub: 'Royal Treasury & Iron Bank', icon: Coins, tag: 'NEW', category: 'Strategy & Coin' },
  { id: 'battle', title: 'Battle of Westeros', sub: 'Tactical War Command', icon: Shield, tag: 'TACTICS', category: 'Strategy & Coin' },
  { id: 'sigil-match', title: 'Heraldry Match', sub: 'Book Sigil Memory Flip', icon: Grid2X2, tag: 'HERALDRY', category: 'Lore & Heraldry' },
  { id: 'claim-throne', title: 'Claim the Throne', sub: '10-Turn Royal Strategy', icon: Crown, tag: 'STRATEGY', category: 'Strategy & Coin' },
  { id: 'throne-survival', title: 'Throne Survival', sub: '20-Turn Monarch Endurance', icon: Shield, tag: 'STRATEGY', category: 'Strategy & Coin' },
  { id: 'who-said-it', title: 'Who Said It?', sub: 'Timed Canonical Quotes', icon: ScrollText, tag: 'LORE', category: 'Lore & Heraldry' },
  { id: 'name-house', title: 'Name That House', sub: 'Book Heraldry Trial', icon: Shield, tag: 'LORE', category: 'Lore & Heraldry' },
  { id: 'battle-trivia', title: 'Battle Trivia', sub: '4-Tier Citadel Exam', icon: BookOpen, tag: 'LORE', category: 'Lore & Heraldry' },
]

const CATEGORIES = ['All', 'Action & Dragons', 'Combat', 'Naval & Defense', 'Strategy & Coin', 'Lore & Heraldry']
const ALL_IDS = new Set(ALL_GAMES.map((g) => g.id))

export default function Games() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [category, setCategory] = useState('All')
  const param = searchParams.get('game')
  const activeGame = ALL_IDS.has(param) ? param : 'dragon-rider'
  const { chronicle } = useRealm()

  const selectGame = (id) => {
    setSearchParams({ game: id })
  }

  const visibleGames = ALL_GAMES.filter((g) => category === 'All' || g.category === category)

  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">14 PLAYABLE TRIALS · SQUIRE / KNIGHT / LORD / KING MODES</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Trials of <em>Westeros</em>
          </h1>
          <p className="chronicle-subtitle">
            Test your steel, fire, treasury, and cunning across 14 playable games — all defaulting to accessible Squire (Easy) mode with Knight, Lord, and King (Extreme) difficulty levels. (Session Played: {chronicle.gamesPlayed} · Won: {chronicle.gamesWon})
          </p>
        </header>

        {/* Category Filters */}
        <div className="filter-bar" style={{ marginBottom: 20 }}>
          {CATEGORIES.map((cat) => (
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

        {/* Game Selector Grid */}
        <div className="grid-4" style={{ gap: 12, marginBottom: 30 }}>
          {visibleGames.map((g) => {
            const Icon = g.icon
            const active = activeGame === g.id
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGame(g.id)}
                className="manuscript-panel interactive"
                style={{
                  textAlign: 'left',
                  padding: 15,
                  cursor: 'pointer',
                  borderColor: active ? 'var(--gold)' : 'rgba(201,168,76,0.2)',
                  background: active ? 'rgba(201,168,76,0.14)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Icon size={17} color={active ? 'var(--gold-bright)' : 'var(--gold)'} />
                  <span className={`canon-badge ${g.tag === 'NEW' ? 'canon-badge--hotd' : ''}`} style={{ padding: '2px 7px', fontSize: 8 }}>
                    {g.tag}
                  </span>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 15.5, color: 'var(--parchment-light)', marginBottom: 2 }}>
                  {g.title}
                </div>
                <div style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--ash-dim)' }}>{g.sub}</div>
              </button>
            )
          })}
        </div>

        {/* On-Demand Active Game Stage (only selected game initializes) */}
        <div>
          {activeGame === 'dragon-rider' && <DragonRiderGame />}
          {activeGame === 'dragon-egg' && <DragonEggGame />}
          {activeGame === 'blackwater' && <BlackwaterGame />}
          {activeGame === 'hold-wall' && <HoldTheWallGame />}
          {activeGame === 'joust' && <TournamentJoustGame />}
          {activeGame === 'sword-duel' && <SwordDuelGame />}
          {activeGame === 'master-coin' && <MasterOfCoinGame />}
          {activeGame === 'sigil-match' && <SigilMatchGame />}
          {activeGame === 'battle' && <BattleSimulator />}
          {activeGame === 'claim-throne' && <ThroneGame key="claim" mode="claim" />}
          {activeGame === 'throne-survival' && <ThroneGame key="survival" mode="survival" />}
          {activeGame === 'who-said-it' && <WhoSaidItGame />}
          {activeGame === 'name-house' && <NameThatHouseGame />}
          {activeGame === 'battle-trivia' && <BattleTriviaGame />}
        </div>
      </div>
    </div>
  )
}
