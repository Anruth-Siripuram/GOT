import { useState } from 'react'
import { Sparkles, RotateCcw, Shield } from 'lucide-react'
import { PERSONALITY_RESULTS, QUIZ_QUESTIONS } from '../data/quizData'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import Sigil from '../components/Sigil/Sigil'

export default function Quiz() {
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState({})
  const [result, setResult] = useState(null)
  const { recordQuizResult, unlockAchievement, swearHouseOath, updatePlayer, navigateRealm } = useRealm()

  const current = QUIZ_QUESTIONS[step]

  const pickOption = (weights) => {
    soundEngine.playClick()
    const nextScores = { ...scores }
    for (const [k, v] of Object.entries(weights)) {
      nextScores[k] = (nextScores[k] || 0) + v
    }
    setScores(nextScores)

    if (step + 1 >= QUIZ_QUESTIONS.length) {
      const winnerKey = Object.entries(nextScores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'stark'
      const outcome = PERSONALITY_RESULTS[winnerKey] || PERSONALITY_RESULTS.stark
      setResult(outcome)
      soundEngine.playAchievement()
      recordQuizResult('personalityResult', outcome.title, 120)
      unlockAchievement('lord-of-winterfell')
    } else {
      setStep((s) => s + 1)
    }
  }

  const restart = () => {
    setStep(0)
    setScores({})
    setResult(null)
  }

  const adoptIdentity = () => {
    if (!result) return
    swearHouseOath(result.houseId)
    updatePlayer({ allegiance: result.allegiance })
  }

  return (
    <div className="realm-page">
      <div className="realm-container" style={{ maxWidth: 880 }}>
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">TRIAL OF CHARACTER & DESTINY</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Who Are You in <em>Westeros?</em>
          </h1>
          <p className="chronicle-subtitle">
            Answer ten chronicle dilemmas to reveal your House, calling, combat style, and true place in the Seven Kingdoms.
          </p>
        </header>

        {!result ? (
          <div className="manuscript-panel" style={{ padding: '36px 32px', borderColor: 'rgba(201,168,76,0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.3em', color: 'var(--gold)' }}>
                DILEMMA {step + 1} OF {QUIZ_QUESTIONS.length}
              </span>
              <span style={{ fontSize: 12, color: 'var(--ash-dim)' }}>
                {Math.round(((step + 1) / QUIZ_QUESTIONS.length) * 100)}%
              </span>
            </div>

            <div className="stat-bar-track" style={{ marginBottom: 28 }}>
              <div className="stat-bar-fill" style={{ width: `${((step + 1) / QUIZ_QUESTIONS.length) * 100}%` }} />
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 3vw, 28px)', color: 'var(--parchment-light)', marginBottom: 26, lineHeight: 1.35 }}>
              {current.prompt}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {current.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn-oath"
                  style={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    textTransform: 'none',
                    letterSpacing: '0.03em',
                    fontFamily: 'var(--font-body)',
                    fontSize: 16,
                    padding: '16px 22px',
                  }}
                  onClick={() => pickOption(opt.weights)}
                >
                  <strong style={{ color: 'var(--gold-bright)', fontFamily: 'var(--font-heading)', marginRight: 8 }}>
                    {String.fromCharCode(65 + idx)}.
                  </strong>
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="manuscript-panel"
            style={{
              textAlign: 'center',
              padding: '48px 32px',
              borderColor: 'var(--gold)',
              boxShadow: '0 24px 80px rgba(0,0,0,0.9), 0 0 60px rgba(201,168,76,0.2)',
              animation: 'modal-rise 0.5s ease forwards',
            }}
          >
            <div style={{ display: 'inline-flex', marginBottom: 16 }}>
              <Sigil type={result.houseId} size={84} color="var(--gold-bright)" />
            </div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.4em', color: 'var(--gold)', marginBottom: 10 }}>
              <Sparkles size={12} style={{ marginRight: 6 }} />
              THE ARCHIVES HAVE SPOKEN
            </p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px, 4vw, 42px)', color: 'var(--parchment-light)', marginBottom: 10 }}>
              {result.title}
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 21, fontStyle: 'italic', color: 'var(--gold-bright)', marginBottom: 18 }}>
              &ldquo;{result.motto}&rdquo;
            </p>
            <p style={{ color: 'var(--ash)', maxWidth: 620, margin: '0 auto 28px', fontSize: 16.5 }}>{result.description}</p>

            <div className="grid-2" style={{ textAlign: 'left', gap: 14, marginBottom: 28 }}>
              {[
                ['Region', result.region],
                ['Calling / Role', result.role],
                ['Combat Style', result.combatStyle],
                ['Allegiance', result.allegiance],
              ].map(([label, val]) => (
                <div key={label} style={{ padding: 14, background: 'rgba(10,9,7,0.88)', border: '1px solid rgba(201,168,76,0.2)' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.24em', color: 'var(--gold)' }}>{label}</div>
                  <div style={{ color: 'var(--parchment-light)', fontSize: 15, marginTop: 4 }}>{val}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn-forged" onClick={adoptIdentity}>
                <Shield size={15} /> Swear Oath to This Identity
              </button>
              <button type="button" className="btn-oath" onClick={restart}>
                <RotateCcw size={15} /> Retake Quiz
              </button>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/profile')}>
                View Chronicle Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
