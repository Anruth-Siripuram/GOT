import Sigil from '../Sigil/Sigil'
import './RulerPortrait.css'

const ROMAN = [
  '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
  'XXI', 'XXII', 'XXIII', 'XXIV',
]

function getCrownStyle(ruler) {
  if (!ruler) return 'targaryen-gold'
  if (ruler.id === 'aegon-i' || ruler.id === 'maegor-i' || ruler.id === 'aegon-ii' || ruler.id === 'daeron-i') {
    return 'valyrian-rubies'
  }
  if (ruler.id === 'jaehaerys-i' || ruler.id === 'viserys-i' || ruler.id === 'rhaenyra-i') {
    return 'conciliator-gems'
  }
  if (ruler.dynastyKey === 'Baratheon') return 'baratheon-antler'
  if (ruler.dynastyKey === 'Lannister') return 'lannister-diadem'
  if (ruler.dynastyKey === 'Stark') return 'stark-circlet'
  return 'targaryen-gold'
}

function RoyalCrownSvg({ variant }) {
  if (variant === 'valyrian-rubies') {
    return (
      <svg viewBox="0 0 120 44" className="rp-crown-svg" aria-hidden="true">
        <path
          d="M16 36 L22 14 L38 24 L60 6 L82 24 L98 14 L104 36 Z"
          fill="url(#rp-steel)"
          stroke="#c9a84c"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <rect x="15" y="33" width="90" height="6" rx="1.5" fill="#2c2d33" stroke="#c9a84c" strokeWidth="1.2" />
        {/* Square-cut rubies */}
        <rect x="56" y="19" width="8" height="8" transform="rotate(45 60 23)" fill="#b91c1c" stroke="#f59e0b" strokeWidth="0.9" />
        <rect x="34" y="25" width="5.5" height="5.5" transform="rotate(45 36.75 27.75)" fill="#b91c1c" stroke="#e8c97a" strokeWidth="0.8" />
        <rect x="80" y="25" width="5.5" height="5.5" transform="rotate(45 82.75 27.75)" fill="#b91c1c" stroke="#e8c97a" strokeWidth="0.8" />
        <defs>
          <linearGradient id="rp-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6c727f" />
            <stop offset="50%" stopColor="#353942" />
            <stop offset="100%" stopColor="#1b1d22" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  if (variant === 'conciliator-gems') {
    return (
      <svg viewBox="0 0 120 44" className="rp-crown-svg" aria-hidden="true">
        <path
          d="M18 35 L26 16 L44 25 L60 11 L76 25 L94 16 L102 35 Z"
          fill="url(#rp-gold)"
          stroke="#f3df9e"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <rect x="17" y="32" width="86" height="6.5" rx="2" fill="#8b691c" stroke="#f3df9e" strokeWidth="1.1" />
        {/* Seven-colored stones representing the Faith */}
        <circle cx="30" cy="35.2" r="2.1" fill="#dc2626" />
        <circle cx="40" cy="35.2" r="2.1" fill="#2563eb" />
        <circle cx="50" cy="35.2" r="2.1" fill="#16a34a" />
        <circle cx="60" cy="35.2" r="2.6" fill="#fef08a" />
        <circle cx="70" cy="35.2" r="2.1" fill="#9333ea" />
        <circle cx="80" cy="35.2" r="2.1" fill="#f97316" />
        <circle cx="90" cy="35.2" r="2.1" fill="#e2e8f0" />
        <defs>
          <linearGradient id="rp-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4dc91" />
            <stop offset="60%" stopColor="#b88c2d" />
            <stop offset="100%" stopColor="#6e4f12" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  if (variant === 'baratheon-antler') {
    return (
      <svg viewBox="0 0 120 44" className="rp-crown-svg" aria-hidden="true">
        <path
          d="M22 34 L18 15 L26 22 L33 10 L39 24 L52 16 L60 8 L68 16 L81 24 L87 10 L94 22 L102 15 L98 34 Z"
          fill="url(#rp-stag)"
          stroke="#fde68a"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <rect x="20" y="32" width="80" height="6.5" rx="1.5" fill="#7c5b14" stroke="#f6d57a" strokeWidth="1.2" />
        <circle cx="60" cy="35" r="2.3" fill="#1c1917" stroke="#f6d57a" strokeWidth="0.9" />
        <defs>
          <linearGradient id="rp-stag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbe299" />
            <stop offset="55%" stopColor="#c2922c" />
            <stop offset="100%" stopColor="#6b4e11" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  if (variant === 'lannister-diadem') {
    return (
      <svg viewBox="0 0 120 44" className="rp-crown-svg" aria-hidden="true">
        <path
          d="M18 35 Q38 22 60 8 Q82 22 102 35 L95 36 Q78 26 60 18 Q42 26 25 36 Z"
          fill="url(#rp-silver)"
          stroke="#e5e7eb"
          strokeWidth="1.2"
        />
        <path d="M48 28 L60 14 L72 28" fill="none" stroke="#c9a84c" strokeWidth="1.4" />
        <circle cx="60" cy="24" r="2.5" fill="#b91c1c" stroke="#f3df9e" strokeWidth="0.8" />
        <defs>
          <linearGradient id="rp-silver" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f3f4f6" />
            <stop offset="50%" stopColor="#9ca3af" />
            <stop offset="100%" stopColor="#4b5563" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  if (variant === 'stark-circlet') {
    return (
      <svg viewBox="0 0 120 44" className="rp-crown-svg" aria-hidden="true">
        <path
          d="M18 34 L26 20 L38 28 L48 16 L60 25 L72 16 L82 28 L94 20 L102 34 Z"
          fill="url(#rp-iron)"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <rect x="18" y="32" width="84" height="6" rx="1.5" fill="#334155" stroke="#94a3b8" strokeWidth="1.1" />
        <circle cx="60" cy="35" r="2.2" fill="#e2e8f0" />
        <defs>
          <linearGradient id="rp-iron" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="55%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 120 44" className="rp-crown-svg" aria-hidden="true">
      <path
        d="M18 35 L25 14 L42 25 L60 8 L78 25 L95 14 L102 35 Z"
        fill="url(#rp-dragon-gold)"
        stroke="#f5e09d"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="17" y="32" width="86" height="6.5" rx="1.5" fill="#7c5616" stroke="#f5e09d" strokeWidth="1.1" />
      <circle cx="60" cy="22" r="3" fill="#991b1b" stroke="#f5e09d" strokeWidth="0.9" />
      <defs>
        <linearGradient id="rp-dragon-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7e2a0" />
          <stop offset="55%" stopColor="#c49432" />
          <stop offset="100%" stopColor="#6e4b10" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function RulerPortrait({ ruler, size = 'card' }) {
  if (!ruler) return null
  const isHero = size === 'hero'
  const dynastyClass = `rp-dynasty--${(ruler.dynastyKey || 'targaryen').toLowerCase()}`
  const isContested = Boolean(ruler.isContestedReign) || ruler.id === 'rhaenyra-i' || ruler.id === 'aegon-ii'
  const crownVariant = getCrownStyle(ruler)

  // Official monarch Roman ordinal (23 official monarchs; Rhaenyra is preserved as unnumbered Contested Queen Regnant)
  const officialNum = ruler.order > 6 ? ruler.order - 1 : ruler.order
  const orderLabel =
    ruler.id === 'rhaenyra-i'
      ? 'BLACKS'
      : ruler.id === 'aegon-ii'
        ? 'VI · GREENS'
        : ROMAN[officialNum] || `#${officialNum}`

  return (
    <div
      className={`ruler-portrait ${isHero ? 'ruler-portrait--hero' : 'ruler-portrait--card'} ${dynastyClass} ${isContested ? 'ruler-portrait--contested' : ''}`}
      role="img"
      aria-label={`${ruler.name} royal heraldry medallion — ${ruler.house}, ${ruler.reign}`}
    >
      <div className="rp-frame">
        <span
          className="rp-order-seal"
          title={
            ruler.isContestedClaimant
              ? 'Contested Queen Regnant — Dance of the Dragons'
              : `Monarch ${ROMAN[officialNum]} of the Iron Throne`
          }
        >
          {orderLabel}
        </span>
        <div className="rp-crown-wrap">
          <RoyalCrownSvg variant={crownVariant} />
        </div>
        <div className="rp-sigil-ring">
          <Sigil
            type={ruler.sigil || ruler.houseId || 'crown'}
            size={isHero ? 108 : 66}
            color="var(--gold)"
          />
        </div>
        <div className="rp-plaque">
          <span className="rp-plaque-name">{ruler.shortName || ruler.name}</span>
          <span className="rp-plaque-reign">{ruler.reign}</span>
        </div>
      </div>
    </div>
  )
}
