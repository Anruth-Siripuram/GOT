import { useEffect, useState } from 'react'
import { Clock, BookOpen, Shield, Feather, Flame } from 'lucide-react'
import { QUOTES } from '../../data/quotes'
import { HOUSES } from '../../data/houses'
import { BATTLE_TRIVIA } from '../../data/quizData'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'

export function WhoSaidItGame() {
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [timeLeft, setTimeLeft] = useState(15)
  const [eliminated, setEliminated] = useState([])
  const [ravenUsed, setRavenUsed] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const { chronicle, recordQuizResult, unlockAchievement } = useRealm()

  const questions = QUOTES.slice(0, 6)
  const current = questions[idx]

  useEffect(() => {
    if (done || feedback) return
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStreak(0)
          setFeedback(`Time expired — spoken by ${current.speaker}.`)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [done, feedback, current])

  const useRavenHint = () => {
    if (ravenUsed || feedback) return
    soundEngine.playRaven()
    const wrongs = current.options.filter((o) => o !== current.speaker).slice(0, 2)
    setEliminated(wrongs)
    setRavenUsed(true)
  }

  const answer = (opt) => {
    if (feedback) return
    const right = opt === current.speaker
    if (right) {
      soundEngine.playClick()
      const nextStreak = streak + 1
      setStreak(nextStreak)
      setScore((s) => s + 1)
      setFeedback(`Correct${nextStreak >= 2 ? ` (${nextStreak}x Streak!)` : ''}! Spoken by ${current.speaker} (${current.canon}).`)
    } else {
      soundEngine.playBell()
      setStreak(0)
      setFeedback(`Incorrect — spoken by ${current.speaker}.`)
    }
  }

  const next = () => {
    if (idx + 1 >= questions.length) {
      setDone(true)
      recordQuizResult('whoSaidItBest', score, 40 + score * 18)
      if (score >= 4) unlockAchievement('maester-of-lore')
    } else {
      setIdx((i) => i + 1)
      setTimeLeft(15)
      setEliminated([])
      setFeedback(null)
    }
  }

  const restart = () => {
    setIdx(0)
    setScore(0)
    setStreak(0)
    setTimeLeft(15)
    setEliminated([])
    setRavenUsed(false)
    setFeedback(null)
    setDone(false)
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div>
          <span className="canon-badge">TIMED QUOTE TRIAL</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)', marginTop: 6 }}>
            Who Said It?
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'var(--font-heading)', fontSize: 11, color: 'var(--gold)' }}>
          {streak >= 2 && (
            <span style={{ color: '#ff9c47' }}>
              <Flame size={12} style={{ verticalAlign: 'middle' }} /> {streak}x STREAK
            </span>
          )}
          <span>SCORE: {score}/{questions.length} · BEST: {chronicle.quizScores.whoSaidItBest || 0}</span>
        </div>
      </div>

      {!done ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: 12, color: timeLeft <= 5 ? '#e05252' : 'var(--ash)' }}>
            <span>Quote {idx + 1} of {questions.length}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button type="button" className="filter-pill" style={{ padding: '5px 10px', fontSize: 9 }} disabled={ravenUsed || Boolean(feedback)} onClick={useRavenHint}>
                <Feather size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                {ravenUsed ? 'Raven Spent' : '50/50 Raven'}
              </button>
              <span>
                <Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} /> {timeLeft}s
              </span>
            </div>
          </div>

          <div className="stat-bar-track" style={{ marginBottom: 16 }}>
            <div className="stat-bar-fill" style={{ width: `${(timeLeft / 15) * 100}%`, background: timeLeft <= 5 ? '#d9534f' : undefined }} />
          </div>

          <blockquote style={{ fontSize: 21, fontStyle: 'italic', color: 'var(--parchment-light)', padding: 20, background: 'rgba(10,9,7,0.85)', borderLeft: '3px solid var(--gold)', marginBottom: 20 }}>
            &ldquo;{current.text}&rdquo;
          </blockquote>

          <div className="grid-2" style={{ gap: 12, marginBottom: 16 }}>
            {current.options.map((opt) => {
              const hidden = eliminated.includes(opt)
              return (
                <button
                  key={opt}
                  type="button"
                  className="btn-oath"
                  style={{ opacity: hidden ? 0.25 : 1 }}
                  disabled={Boolean(feedback) || hidden}
                  onClick={() => answer(opt)}
                >
                  {opt}
                </button>
              )
            })}
          </div>

          {feedback && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 14, background: 'rgba(201,168,76,0.1)', border: '1px solid var(--gold)' }}>
              <span style={{ color: 'var(--parchment-light)' }}>{feedback}</span>
              <button type="button" className="btn-forged" onClick={next}>
                {idx + 1 >= questions.length ? 'Finish Trial' : 'Next Quote →'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: 28 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 8 }}>
            Trial Complete: {score} / {questions.length}
          </h3>
          <button type="button" className="btn-forged" onClick={restart}>
            Play Again
          </button>
        </div>
      )}
    </div>
  )
}

export function NameThatHouseGame() {
  const pool = HOUSES.slice(0, 14)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const { chronicle, recordQuizResult } = useRealm()

  const target = pool[idx]
  const choices = [target, pool[(idx + 3) % pool.length], pool[(idx + 7) % pool.length], pool[(idx + 10) % pool.length]].sort((a, b) =>
    a.name.localeCompare(b.name)
  )

  const pick = (house) => {
    if (feedback) return
    if (house.id === target.id) {
      soundEngine.playClick()
      setScore((s) => s + 1)
      setStreak((st) => st + 1)
      setFeedback(`Correct! House ${target.name} of ${target.seat}.`)
    } else {
      soundEngine.playBell()
      setStreak(0)
      setFeedback(`Wrong — those are the arms and words of House ${target.name}.`)
    }
  }

  const next = () => {
    if (idx + 1 >= 8) {
      setDone(true)
      recordQuizResult('nameHouseBest', score, 40 + score * 15)
    } else {
      setIdx((i) => i + 1)
      setFeedback(null)
    }
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <span className="canon-badge">
            <Shield size={11} /> BOOK HERALDRY TRIAL
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)', marginTop: 6 }}>
            Name That House
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'var(--font-heading)', fontSize: 11, color: 'var(--gold)' }}>
          {streak >= 2 && <span style={{ color: '#ff9c47' }}>🔥 {streak}x</span>}
          <span>SCORE: {score}/8 · BEST: {chronicle.quizScores.nameHouseBest || 0}</span>
        </div>
      </div>

      {!done ? (
        <>
          <div style={{ textAlign: 'center', padding: 24, background: 'rgba(10,9,7,0.88)', border: '1px solid rgba(201,168,76,0.24)', marginBottom: 20 }}>
            <Sigil type={target.sigilKey} size={116} color={target.accent} />
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 21, color: target.accent, marginTop: 14 }}>
              &ldquo;{target.words}&rdquo;
            </p>
            <p style={{ color: 'var(--ash)', marginTop: 6 }}>
              Seat: <strong>{target.seat}</strong> · Region: <strong>{target.region}</strong>
            </p>
            <p style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ash-dim)', marginTop: 4 }}>Blazon: {target.sigil}</p>
          </div>

          <div className="grid-2" style={{ gap: 12, marginBottom: 16 }}>
            {choices.map((c) => (
              <button key={c.id} type="button" className="btn-oath" disabled={Boolean(feedback)} onClick={() => pick(c)}>
                HOUSE {c.name}
              </button>
            ))}
          </div>

          {feedback && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 14, background: 'rgba(201,168,76,0.1)', border: '1px solid var(--gold)' }}>
              <span>{feedback}</span>
              <button type="button" className="btn-forged" onClick={next}>
                {idx + 1 >= 8 ? 'Complete Trial' : 'Next Banner →'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: 28 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 12 }}>
            Heraldry Score: {score} / 8
          </h3>
          <button
            type="button"
            className="btn-forged"
            onClick={() => {
              setIdx(0)
              setScore(0)
              setStreak(0)
              setFeedback(null)
              setDone(false)
            }}
          >
            Test Again
          </button>
        </div>
      )}
    </div>
  )
}

export function BattleTriviaGame() {
  const [difficulty, setDifficulty] = useState('Maester')
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [eliminated, setEliminated] = useState([])
  const [ravenUsed, setRavenUsed] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const { chronicle, recordQuizResult, unlockAchievement } = useRealm()

  const questions = BATTLE_TRIVIA.filter((q) => q.difficulty === difficulty)
  const current = questions[idx] || questions[0]

  const selectDifficulty = (diff) => {
    setDifficulty(diff)
    setIdx(0)
    setScore(0)
    setStreak(0)
    setEliminated([])
    setRavenUsed(false)
    setFeedback(null)
    setDone(false)
  }

  const useRavenHint = () => {
    if (ravenUsed || feedback) return
    soundEngine.playRaven()
    const wrongIndices = current.options.map((_, i) => i).filter((i) => i !== current.answer).slice(0, 2)
    setEliminated(wrongIndices)
    setRavenUsed(true)
  }

  const pick = (optIdx) => {
    if (feedback) return
    if (optIdx === current.answer) {
      soundEngine.playClick()
      setScore((s) => s + 1)
      setStreak((st) => st + 1)
      setFeedback(`Correct! ${current.explanation}`)
    } else {
      soundEngine.playBell()
      setStreak(0)
      setFeedback(`Incorrect. ${current.explanation}`)
    }
  }

  const next = () => {
    if (idx + 1 >= questions.length) {
      setDone(true)
      recordQuizResult('triviaBest', score, 40 + score * 22)
      if (score >= 4) unlockAchievement('maester-of-lore')
    } else {
      setIdx((i) => i + 1)
      setEliminated([])
      setFeedback(null)
    }
  }

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div>
          <span className="canon-badge">
            <BookOpen size={11} /> CITADEL EXAMINATION
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--parchment-light)', marginTop: 6 }}>
            Battle Trivia
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'var(--font-heading)', fontSize: 11, color: 'var(--gold)' }}>
          {streak >= 2 && <span style={{ color: '#ff9c47' }}>🔥 {streak}x</span>}
          <span>SCORE: {score}/{questions.length} · BEST: {chronicle.quizScores.triviaBest || 0}</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          {['Maester', 'Knight', 'Lord', 'Hand of the King'].map((d) => (
            <button key={d} type="button" className={`filter-pill ${difficulty === d ? 'active' : ''}`} onClick={() => selectDifficulty(d)}>
              {d}
            </button>
          ))}
        </div>
        {!done && (
          <button type="button" className="filter-pill" style={{ padding: '7px 12px' }} disabled={ravenUsed || Boolean(feedback)} onClick={useRavenHint}>
            <Feather size={12} style={{ marginRight: 5, verticalAlign: 'middle' }} />
            {ravenUsed ? 'Raven Used' : '50/50 Maester Hint'}
          </button>
        )}
      </div>

      {!done ? (
        <>
          <h3 style={{ fontFamily: 'var(--font-body)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 18 }}>
            {idx + 1}. {current.question}
          </h3>
          <div className="grid-2" style={{ gap: 12, marginBottom: 16 }}>
            {current.options.map((opt, i) => {
              const hidden = eliminated.includes(i)
              return (
                <button
                  key={opt}
                  type="button"
                  className="btn-oath"
                  style={{ opacity: hidden ? 0.25 : 1 }}
                  disabled={Boolean(feedback) || hidden}
                  onClick={() => pick(i)}
                >
                  {opt}
                </button>
              )
            })}
          </div>
          {feedback && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 14, background: 'rgba(201,168,76,0.1)', border: '1px solid var(--gold)' }}>
              <span>{feedback}</span>
              <button type="button" className="btn-forged" onClick={next}>
                {idx + 1 >= questions.length ? 'Grade Exam' : 'Next Question →'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: 28 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', marginBottom: 8 }}>
            {difficulty} Rank Score: {score} / {questions.length}
          </h3>
          <button type="button" className="btn-forged" onClick={() => selectDifficulty(difficulty)}>
            Retake Exam
          </button>
        </div>
      )}
    </div>
  )
}
