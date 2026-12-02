import { useEffect, useRef, useState } from 'react'
import { Feather, X, ArrowRight, Sparkles } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import { animParchmentOpen } from '../../utils/animations'

const RAVEN_DISPATCHES = [
  {
    id: 'winterfell-white',
    from: 'Winterfell',
    seal: 'DIRE WOLF OF STARK',
    sealColor: '#6f8ea6',
    category: 'Northern Dispatch',
    headline: 'White Ravens Leave the Citadel',
    body: 'A white raven of immense size has landed in the rookery at Winterfell. The long summer is over; lords of the North gather timber and grain before the snows seal the Kingsroad.',
    route: '/houses/stark',
    routeLabel: 'Ride to House Stark',
  },
  {
    id: 'kl-council',
    from: "King's Landing",
    seal: 'CROWN OF THE RED KEEP',
    sealColor: '#b8292f',
    category: 'Political Intelligence',
    headline: 'Whispers Beneath the Red Keep',
    body: 'Lord Varys’s little birds report frantic movements along the Roseroad and secret envoys from the Iron Bank of Braavos demanding repayment of the Crown’s wartime debts.',
    route: '/kings-landing',
    routeLabel: 'Convene the Small Council',
  },
  {
    id: 'wall-rangers',
    from: 'Castle Black',
    seal: "THE NIGHT'S WATCH",
    sealColor: '#3f5a74',
    category: 'Frontier Alert',
    headline: 'Three Blasts Beyond the Fist',
    body: 'Rangers returning through the haunted forest report empty wildling camps and frost that creeps uphill against the wind. Lord Commander Mormont calls every black brother to the Wall.',
    route: '/the-wall',
    routeLabel: 'Inspect The Wall',
  },
  {
    id: 'dragonstone-obsidian',
    from: 'Dragonstone',
    seal: 'THREE-HEADED DRAGON',
    sealColor: '#9e1c22',
    category: 'Valyrian Chronicle',
    headline: 'Obsidian Veins Beneath the Dragonmont',
    body: 'Deep beneath the smoking volcanic keep of House Targaryen lie caverns of dragonglass — frozen fire forged when Old Valyria stood at its zenith.',
    route: '/dragons',
    routeLabel: 'Open the Dragon Arena',
  },
  {
    id: 'citadel-candles',
    from: 'Oldtown · The Citadel',
    seal: 'CONCLAVE OF ARCHMAESTERS',
    sealColor: '#c9a84c',
    category: 'Forbidden Lore Hint',
    headline: 'The Obsidian Glass Candles Are Burning',
    body: 'Archmaester Marwyn warns that secrets once thought lost are stirring again. Whisper ancient High Valyrian words ("dracarys", "valar morghulis", or "king in the north") in the Command Palette (Ctrl+K) to unseal hidden Citadel Archives.',
    route: '/secret',
    routeLabel: 'Inspect Forbidden Archives',
    secretKey: 'citadel-raven-dispatch',
  },
  {
    id: 'trident-five-kings',
    from: 'Riverrun',
    seal: 'LEAPING TROUT OF TULLY',
    sealColor: '#3c6e9c',
    category: 'Military Dispatch',
    headline: 'Banners Clash Along the Trident',
    body: 'Five claimants contend for crown and sovereignty across the Riverlands. Open the War Room to track Stark, Lannister, Baratheon, Greyjoy, and Tyrell armies in real time.',
    route: '/war-room',
    routeLabel: 'Enter the War Room',
  },
  {
    id: 'sunspear-dorne',
    from: 'Sunspear',
    seal: 'SUN & SPEAR OF MARTELL',
    sealColor: '#d46a2c',
    category: 'Dornish Secret',
    headline: 'Unbowed, Unbent, Unbroken',
    body: 'Seven kingdoms bent or broke before Balerion’s flame, save one. Strike the Iron Throne seven times in the Red Keep to uncover what Dorne refused to surrender.',
    route: '/iron-throne',
    routeLabel: 'Approach the Iron Throne',
    secretKey: 'dornish-raven-hint',
  },
  {
    id: 'highgarden-gold',
    from: 'Highgarden',
    seal: 'GOLDEN ROSE OF TYRELL',
    sealColor: '#5e9b52',
    category: 'Treasury Report',
    headline: 'Grain Wagons Roll Toward the Capital',
    body: 'House Tyrell commands the richest harvest and largest chivalry in the Seven Kingdoms. Can you balance the Crown’s coffers in the Master of Coin trial?',
    route: '/games?game=master-coin',
    routeLabel: 'Play Master of Coin',
  },
]

const ANNOYED_DISPATCHES = [
  'CAW! My wings are exhausted, my lord! Send a rider next time!',
  'Corn? Corn? No corn, only endless wax-sealed parchment!',
  'Even Maester Luwin gave the rookery ravens rest after six dispatches!',
]

function pickRandomDispatch(excludeId) {
  const pool = RAVEN_DISPATCHES.filter((d) => d.id !== excludeId)
  return pool[Math.floor(Math.random() * pool.length)] || RAVEN_DISPATCHES[0]
}

export default function RavenWidget() {
  const [clicks, setClicks] = useState(0)
  const [activeDispatch, setActiveDispatch] = useState(null)
  const [sealBroken, setSealBroken] = useState(false)
  const scrollRef = useRef(null)
  const { pushToast, recordSecret, unlockAchievement, navigateRealm } = useRealm()

  const summonRaven = () => {
    soundEngine.playRaven()
    const next = clicks + 1
    setClicks(next)

    if (next >= 6 && next % 3 === 0) {
      const msg = ANNOYED_DISPATCHES[(next - 6) % ANNOYED_DISPATCHES.length]
      recordSecret('annoyed-raven')
      unlockAchievement('raven-whisperer')
      pushToast({
        kind: 'raven',
        title: 'ANNOYED ROOKERY RAVEN',
        body: msg,
        duration: 4500,
      })
      return
    }

    const nextDispatch = pickRandomDispatch(activeDispatch?.id)
    setActiveDispatch(nextDispatch)
    setSealBroken(false)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return
      if (e.key.toLowerCase() === 'r') {
        summonRaven()
      } else if (e.key === 'Escape' && activeDispatch) {
        setActiveDispatch(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const breakSeal = () => {
    soundEngine.playTransition()
    setSealBroken(true)
    if (activeDispatch?.secretKey) {
      recordSecret(activeDispatch.secretKey)
    }
    setTimeout(() => {
      if (scrollRef.current) animParchmentOpen(scrollRef.current)
    }, 10)
  }

  return (
    <>
      <button
        type="button"
        onClick={summonRaven}
        title="Summon a Raven Dispatch (Shortcut: R)"
        aria-label="Summon a Raven Dispatch"
        className="raven-float-btn"
        style={{
          position: 'fixed',
          bottom: 24,
          left: 24,
          zIndex: 420,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 9,
          padding: '10px 16px',
          background: 'linear-gradient(180deg, rgba(20, 17, 13, 0.94) 0%, rgba(8, 7, 6, 0.96) 100%)',
          border: '1px solid rgba(201, 168, 76, 0.42)',
          color: 'var(--gold-bright)',
          fontFamily: 'var(--font-heading)',
          fontSize: 9,
          letterSpacing: '0.26em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          boxShadow: '0 8px 28px rgba(0, 0, 0, 0.78)',
          clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)',
        }}
      >
        <Feather size={14} />
        <span className="raven-float-label">Raven Dispatch</span>
      </button>

      {activeDispatch && (
        <div className="realm-modal-backdrop" onClick={() => setActiveDispatch(null)}>
          <div
            className="realm-modal"
            style={{ maxWidth: 560, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Raven Network Dispatch"
          >
            <button
              type="button"
              className="realm-modal-close"
              onClick={() => setActiveDispatch(null)}
              aria-label="Close Dispatch"
            >
              <X size={18} />
            </button>

            <p className="chronicle-eyebrow" style={{ marginBottom: 8 }}>
              A RAVEN HAS ARRIVED FROM {activeDispatch.from.toUpperCase()}
            </p>

            {!sealBroken ? (
              <div style={{ padding: '24px 12px' }}>
                <div
                  style={{
                    width: 96,
                    height: 96,
                    margin: '0 auto 18px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle at 35% 30%, ${activeDispatch.sealColor}, #2e0707 78%)`,
                    border: '2px solid rgba(232, 201, 122, 0.5)',
                    boxShadow: '0 0 36px rgba(165, 29, 29, 0.45), inset 0 0 18px rgba(0,0,0,0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--parchment-light)',
                    fontFamily: 'var(--font-display)',
                    fontSize: 11,
                    letterSpacing: '0.1em',
                    padding: 10,
                    lineHeight: 1.25,
                  }}
                >
                  {activeDispatch.seal}
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--parchment-light)', marginBottom: 10 }}>
                  Wax-Sealed Parchment
                </h2>
                <p style={{ fontStyle: 'italic', color: 'var(--ash)', marginBottom: 22 }}>
                  Bound in dark wax bearing the sigil of {activeDispatch.from}. Break the seal to read the message.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn-blood" onClick={breakSeal}>
                    <Sparkles size={14} /> BREAK THE SEAL
                  </button>
                  <button type="button" className="btn-oath" onClick={summonRaven}>
                    Summon Another Raven
                  </button>
                </div>
              </div>
            ) : (
              <div
                ref={scrollRef}
                style={{
                  textAlign: 'left',
                  padding: '22px 24px',
                  marginTop: 8,
                  background: 'linear-gradient(180deg, rgba(34, 28, 20, 0.92) 0%, rgba(16, 13, 9, 0.96) 100%)',
                  border: '1px solid rgba(201, 168, 76, 0.38)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="realm-badge">{activeDispatch.category}</span>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.2em', color: 'var(--gold-dim)' }}>
                    {activeDispatch.seal}
                  </span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)', marginBottom: 12 }}>
                  {activeDispatch.headline}
                </h3>
                <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--parchment)', marginBottom: 22 }}>
                  &ldquo;{activeDispatch.body}&rdquo;
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    className="btn-forged"
                    onClick={() => {
                      const target = activeDispatch.route
                      setActiveDispatch(null)
                      navigateRealm(target)
                    }}
                  >
                    {activeDispatch.routeLabel} <ArrowRight size={14} />
                  </button>
                  <button type="button" className="btn-oath" onClick={summonRaven}>
                    Next Raven
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
