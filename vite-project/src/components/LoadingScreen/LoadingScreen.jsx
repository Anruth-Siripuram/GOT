import { useEffect, useState } from 'react'
import Sigil from '../Sigil/Sigil'
import './LoadingScreen.css'

const LOADING_STEPS = [
  {
    status: 'Summoning the ravens...',
    sigil: 'stark',
    quote: '“When the snows fall and the white winds blow, the lone wolf dies, but the pack survives.”',
  },
  {
    status: 'Consulting the Citadel...',
    sigil: 'lannister',
    quote: '“A mind needs books as a sword needs a whetstone, if it is to keep its edge.”',
  },
  {
    status: 'Lighting the beacons...',
    sigil: 'targaryen',
    quote: '“Fire cannot kill a dragon.”',
  },
  {
    status: 'Calling the banners — THE REALM AWAITS',
    sigil: 'crown',
    quote: '“All men must die. But some leave legends behind.”',
  },
]

export default function LoadingScreen({ onDone }) {
  const [step, setStep] = useState(0)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 380)
    const t2 = setTimeout(() => setStep(2), 780)
    const t3 = setTimeout(() => setStep(3), 1180)
    const t4 = setTimeout(() => setFading(true), 1600)
    const t5 = setTimeout(() => onDone?.(), 2050)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
      clearTimeout(t5)
    }
  }, [onDone])

  const skip = () => {
    setFading(true)
    setTimeout(() => onDone?.(), 200)
  }

  const current = LOADING_STEPS[step]

  return (
    <div className={`realm-loader ${fading ? 'is-fading' : ''}`} role="status" aria-live="polite">
      <div className="realm-loader-sigil">
        <Sigil type={current.sigil} size={68} color="var(--gold)" />
      </div>
      <p className="realm-loader-eyebrow">THE SEVEN KINGDOMS · A REALM OF FIRE, BLOOD, ICE AND AMBITION</p>
      <h1 className="realm-loader-title">THE REALM OF WESTEROS</h1>
      <p className="realm-loader-status">{current.status}</p>
      <p style={{ maxWidth: 480, fontStyle: 'italic', color: 'var(--ash-dim)', fontSize: 13, marginBottom: 18, padding: '0 16px' }}>
        {current.quote}
      </p>
      <div className="realm-loader-bar">
        <div className="realm-loader-fill" style={{ width: `${((step + 1) / LOADING_STEPS.length) * 100}%` }} />
      </div>
      <button type="button" className="realm-loader-skip" onClick={skip}>
        Enter Immediately
      </button>
    </div>
  )
}
