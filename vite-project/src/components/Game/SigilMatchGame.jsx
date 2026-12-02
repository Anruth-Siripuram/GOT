import { useState } from 'react'
import { RotateCcw, Shield, Sparkles } from 'lucide-react'
import { HOUSES } from '../../data/houses'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'

const MATCH_DIFFS = {
  squire: { label: 'Squire (Easy · 6 Pairs)', pairs: 6 },
  knight: { label: 'Knight (Normal · 8 Pairs)', pairs: 8 },
  lord: { label: 'Lord (Hard · 10 Pairs)', pairs: 10 },
  king: { label: 'King (Extreme · 12 Pairs)', pairs: 12 },
}

function buildDeck(pairCount) {
  const subset = HOUSES.slice(0, pairCount)
  const deck = [...subset, ...subset].map((h, i) => ({
    uid: `${h.id}-${i}`,
    houseId: h.id,
    name: h.name,
    accent: h.accent,
  }))
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export default function SigilMatchGame() {
  const [difficulty, setDifficulty] = useState('squire')
  const [deck, setDeck] = useState(() => buildDeck(MATCH_DIFFS.squire.pairs))
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [streak, setStreak] = useState(0)
  const [score, setScore] = useState(0)
  const [locked, setLocked] = useState(false)
  const { chronicle, recordGameResult } = useRealm()

  const startNew = (diffKey = difficulty) => {
    soundEngine.playClick()
    setDifficulty(diffKey)
    setDeck(buildDeck(MATCH_DIFFS[diffKey].pairs))
    setFlipped([])
    setMatched([])
    setMoves(0)
    setStreak(0)
    setScore(0)
    setLocked(false)
  }

  const flipCard = (idx) => {
    if (locked || flipped.includes(idx) || matched.includes(deck[idx].houseId)) return
    soundEngine.playClick()
    const nextFlipped = [...flipped, idx]
    setFlipped(nextFlipped)

    if (nextFlipped.length === 2) {
      setLocked(true)
      setMoves((m) => m + 1)
      const [a, b] = nextFlipped
      if (deck[a].houseId === deck[b].houseId) {
        soundEngine.playAchievement()
        const nextStreak = streak + 1
        const pts = 50 * nextStreak
        const nextScore = score + pts
        const nextMatched = [...matched, deck[a].houseId]
        setStreak(nextStreak)
        setScore(nextScore)
        setMatched(nextMatched)
        setFlipped([])
        setLocked(false)

        if (nextMatched.length === MATCH_DIFFS[difficulty].pairs) {
          const bonus = Math.max(20, 200 - moves * 6)
          const finalScore = nextScore + bonus
          setScore(finalScore)
          recordGameResult('sigilMatchBest', finalScore, true, 110)
        }
      } else {
        setStreak(0)
        setTimeout(() => {
          setFlipped([])
          setLocked(false)
        }, 700)
      }
    }
  }

  const won = matched.length === MATCH_DIFFS[difficulty].pairs

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.44)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <div>
          <span className="canon-badge">NEW BOOK HERALDRY MEMORY GAME</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginTop: 6 }}>
            Heraldry Match
          </h2>
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 11, color: 'var(--gold-bright)' }}>
          SCORE: {score} · MOVES: {moves} · STREAK: {streak}x · BEST: {chronicle.gameScores.sigilMatchBest || 0}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(MATCH_DIFFS).map(([k, d]) => (
            <button key={k} type="button" className={`filter-pill ${difficulty === k ? 'active' : ''}`} onClick={() => startNew(k)}>
              {d.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn-oath" style={{ padding: '8px 16px' }} onClick={() => startNew(difficulty)}>
          <RotateCcw size={13} /> Reshuffle
        </button>
      </div>

      {won && (
        <div style={{ textAlign: 'center', padding: 20, marginBottom: 18, background: 'rgba(201,168,76,0.12)', border: '1px solid var(--gold)' }}>
          <Sparkles size={24} color="var(--gold-bright)" style={{ marginBottom: 6 }} />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)' }}>
            All Houses Matched in {moves} Moves — Final Score: {score}!
          </h3>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))', gap: 12 }}>
        {deck.map((card, i) => {
          const isOpen = flipped.includes(i) || matched.includes(card.houseId)
          const isSolved = matched.includes(card.houseId)
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => flipCard(i)}
              style={{
                aspectRatio: '1 / 1.08',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: 10,
                background: isOpen ? 'linear-gradient(160deg, #1b1712 0%, #0d0b09 100%)' : 'linear-gradient(145deg, #17130d 0%, #090806 100%)',
                border: `1px solid ${isSolved ? card.accent : isOpen ? 'var(--gold)' : 'rgba(201,168,76,0.22)'}`,
                cursor: isOpen ? 'default' : 'pointer',
                transition: 'transform 0.2s ease, border-color 0.25s',
                transform: isOpen ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              {isOpen ? (
                <>
                  <Sigil type={card.houseId} size={64} color={card.accent} />
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.18em', color: card.accent }}>
                    {card.name}
                  </span>
                </>
              ) : (
                <Shield size={28} color="rgba(201,168,76,0.38)" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
