import { useState } from 'react'
import { Coins, Shield, Scale, RotateCcw, TrendingUp } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'

const COIN_DIFFS = {
  squire: { label: 'Squire (Easy)', startGold: 140, startDebt: 40, interestRate: 0.08, goalGold: 220 },
  knight: { label: 'Knight (Normal)', startGold: 110, startDebt: 60, interestRate: 0.12, goalGold: 250 },
  lord: { label: 'Lord (Hard)', startGold: 90, startDebt: 85, interestRate: 0.16, goalGold: 280 },
  king: { label: 'King (Extreme)', startGold: 75, startDebt: 110, interestRate: 0.22, goalGold: 320 },
}

const QUARTERS = [
  {
    title: 'The Roseroad Grain Convoy',
    event: 'House Tyrell offers bulk summer grain before early autumn frost hits the Riverlands.',
    choices: [
      { label: 'Buy Grain Reserves (-30g, +18 Stability)', gold: -30, debt: 0, stability: +18 },
      { label: 'Tax the Convoy (+45g, -12 Stability)', gold: +45, debt: 0, stability: -12 },
      { label: 'Co-invest Trade Charter (+25g, +6 Stability)', gold: +25, debt: +10, stability: +6 },
    ],
  },
  {
    title: 'Envoy of the Iron Bank',
    event: 'Tycho Nestoris arrives from Braavos demanding payment toward the Crown’s ledger.',
    choices: [
      { label: 'Pay Down Debt (-45g, -55 Debt, +8 Stability)', gold: -45, debt: -55, stability: +8 },
      { label: 'Negotiate Harbor Tariffs (+30g, -15 Debt)', gold: +30, debt: -15, stability: -4 },
      { label: 'Borrow More Gold (+70g, +75 Debt)', gold: +70, debt: +75, stability: +2 },
    ],
  },
  {
    title: 'Lannisport Gold Shipment',
    event: 'Mining guilds in the Westerlands request royal naval escorts through the Ironman’s Bay.',
    choices: [
      { label: 'Fund Escort Fleet (-25g, +65g Profit, +6 Stability)', gold: +40, debt: 0, stability: +6 },
      { label: 'Hire Sellsails (+20g, -5 Stability)', gold: +20, debt: 0, stability: -5 },
      { label: 'Seize Emergency Tithe (+55g, -18 Stability)', gold: +55, debt: 0, stability: -18 },
    ],
  },
  {
    title: 'The Hand’s Tourney',
    event: 'The Small Council debates hosting a royal tournament to rally the realm’s great lords.',
    choices: [
      { label: 'Modest Civic Feast (-15g, +15 Stability)', gold: -15, debt: 0, stability: +15 },
      { label: 'Sell Merchant Stalls (+50g, +5 Stability)', gold: +50, debt: 0, stability: +5 },
      { label: 'Grand Royal Tourney (-50g, +25 Stability)', gold: -50, debt: +15, stability: +25 },
    ],
  },
  {
    title: 'White Harbor Fur & Timber',
    event: 'Lord Wyman Manderly proposes a winter maritime compact linking White Harbor and Gulltown.',
    choices: [
      { label: 'Sign Northern Compact (+55g, +10 Stability)', gold: +55, debt: 0, stability: +10 },
      { label: 'Pay Northern Debt Shares (-20g, -35 Debt, +10 Stability)', gold: -20, debt: -35, stability: +10 },
      { label: 'Levy Port Customs (+70g, -14 Stability)', gold: +70, debt: 0, stability: -14 },
    ],
  },
  {
    title: 'Oldtown Citadel Glass & Ink',
    event: 'House Hightower opens trade ships from the Summer Isles carrying spices, silk, and obsidian.',
    choices: [
      { label: 'Back Spice Voyage (+65g, +4 Stability)', gold: +65, debt: 0, stability: +4 },
      { label: 'Clear Braavosi Interest (-35g, -50 Debt, +6 Stability)', gold: -35, debt: -50, stability: +6 },
      { label: 'Subsidize City Watch (-15g, +16 Stability)', gold: -15, debt: 0, stability: +16 },
    ],
  },
  {
    title: 'Dornish Wine & Sunspear Accord',
    event: 'Dornish vintners offer exclusive Red Keep cellar contracts in exchange for lower southern tolls.',
    choices: [
      { label: 'Lower Tolls & Trade (+45g, +12 Stability)', gold: +45, debt: 0, stability: +12 },
      { label: 'Auction Royal Vintages (+75g, -8 Stability)', gold: +75, debt: 0, stability: -8 },
      { label: 'Settle Final Iron Bank Bond (-40g, -60 Debt)', gold: -40, debt: -60, stability: +6 },
    ],
  },
  {
    title: 'Winter Treasury Audit',
    event: 'The white raven lands at the Red Keep. Balance the final Crown ledger before winter closes the roads.',
    choices: [
      { label: 'Distribute Winter Grain (-20g, +20 Stability)', gold: -20, debt: 0, stability: +20 },
      { label: 'Collect Royal Customs (+60g, -6 Stability)', gold: +60, debt: 0, stability: -6 },
      { label: 'Repay Remaining Crown Debt (-30g, -55 Debt, +10 Stability)', gold: -30, debt: -55, stability: +10 },
    ],
  },
]

export default function MasterOfCoinGame() {
  const [difficulty, setDifficulty] = useState('squire')
  const [quarter, setQuarter] = useState(0)
  const [gold, setGold] = useState(COIN_DIFFS.squire.startGold)
  const [debt, setDebt] = useState(COIN_DIFFS.squire.startDebt)
  const [stability, setStability] = useState(65)
  const [finished, setFinished] = useState(false)
  const [log, setLog] = useState('Balance Gold Dragons, Iron Bank Debt, and Realm Stability across 8 quarters.')
  const { recordGameResult } = useRealm()

  const cfg = COIN_DIFFS[difficulty]

  const restart = (nextDiff = difficulty) => {
    const c = COIN_DIFFS[nextDiff]
    soundEngine.playClick()
    setDifficulty(nextDiff)
    setQuarter(0)
    setGold(c.startGold)
    setDebt(c.startDebt)
    setStability(65)
    setFinished(false)
    setLog('Fresh royal ledger opened. Rule the Crown’s coffers wisely!')
  }

  const pickChoice = (ch) => {
    soundEngine.playSword()
    const interest = Math.round(debt * cfg.interestRate)
    const nextGold = Math.max(0, gold + ch.gold)
    const nextDebt = Math.max(0, debt + ch.debt + interest)
    const nextStab = Math.max(0, Math.min(100, stability + ch.stability))

    setGold(nextGold)
    setDebt(nextDebt)
    setStability(nextStab)

    const nextQ = quarter + 1
    if (nextStab <= 0 || nextQ >= QUARTERS.length) {
      setFinished(true)
      const netWorth = Math.max(0, nextGold - Math.round(nextDebt * 0.5) + nextStab * 2)
      const won = nextStab > 25 && nextGold >= cfg.goalGold - 40 && nextDebt <= 140
      setLog(
        won
          ? `Victory! You close the winter ledger with ${nextGold}g Dragons, ${nextDebt}g Debt, and ${nextStab}% Stability (Score: ${netWorth}).`
          : `The Crown treasury falters (${nextGold}g Dragons, ${nextDebt}g Debt, ${nextStab}% Stability). Try balancing debt earlier!`
      )
      recordGameResult('masterCoinBest', netWorth, won, won ? 110 : 45)
    } else {
      setQuarter(nextQ)
      setLog(`Quarter ${nextQ} resolved (Iron Bank interest +${interest}g). ${ch.label}.`)
    }
  }

  const currentQ = QUARTERS[quarter] || QUARTERS[0]

  return (
    <div className="manuscript-panel" style={{ borderColor: 'rgba(201,168,76,0.42)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <span className="chronicle-eyebrow" style={{ textAlign: 'left', marginBottom: 2 }}>
            ROYAL TREASURY &amp; IRON BANK STRATEGY
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--parchment-light)', margin: 0 }}>
            Master of Coin
          </h2>
        </div>
        <button type="button" className="btn-oath" onClick={() => restart(difficulty)}>
          <RotateCcw size={14} /> Reset Ledger
        </button>
      </div>

      {/* 4 Difficulty Levels */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {Object.entries(COIN_DIFFS).map(([k, v]) => (
          <button
            key={k}
            type="button"
            className={`filter-pill ${difficulty === k ? 'active' : ''}`}
            onClick={() => restart(k)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Treasury Meters */}
      <div className="grid-3" style={{ gap: 12, marginBottom: 18 }}>
        <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(201,168,76,0.28)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.2em', color: 'var(--gold)' }}>
            <Coins size={12} style={{ marginRight: 5 }} /> GOLD DRAGONS (GOAL {cfg.goalGold - 40}g+)
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--gold-bright)' }}>{gold}g</div>
        </div>
        <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(184,41,47,0.35)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.2em', color: '#f08a8a' }}>
            <Scale size={12} style={{ marginRight: 5 }} /> IRON BANK DEBT ({Math.round(cfg.interestRate * 100)}%/Q)
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#f08a8a' }}>{debt}g</div>
        </div>
        <div style={{ padding: 14, background: 'rgba(10,9,7,0.8)', border: '1px solid rgba(94,155,82,0.35)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 9, letterSpacing: '0.2em', color: '#9ed49e' }}>
            <Shield size={12} style={{ marginRight: 5 }} /> REALM STABILITY
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#9ed49e' }}>{stability}%</div>
        </div>
      </div>

      <p style={{ fontStyle: 'italic', color: 'var(--gold-bright)', marginBottom: 18, fontSize: 14 }}>{log}</p>

      {!finished ? (
        <div style={{ padding: 20, background: 'rgba(14,12,9,0.88)', border: '1px solid rgba(201,168,76,0.25)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.24em', color: 'var(--gold)', marginBottom: 6 }}>
            <TrendingUp size={12} style={{ marginRight: 6 }} /> QUARTER {quarter + 1} OF {QUARTERS.length} — {currentQ.title.toUpperCase()}
          </div>
          <p style={{ fontSize: 16.5, color: 'var(--parchment-light)', marginBottom: 18 }}>{currentQ.event}</p>
          <div style={{ display: 'grid', gap: 10 }}>
            {currentQ.choices.map((c) => (
              <button
                key={c.label}
                type="button"
                className="btn-oath"
                style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '14px 18px' }}
                onClick={() => pickChoice(c)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 20 }}>
          <button type="button" className="btn-forged" onClick={() => restart(difficulty)}>
            <RotateCcw size={14} /> Rule Another Fiscal Year
          </button>
        </div>
      )}
    </div>
  )
}
