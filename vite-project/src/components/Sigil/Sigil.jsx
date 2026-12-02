import { useState } from 'react'
import { assetUrl } from '../../utils/assetUrl'

// Book-Accurate Heraldic Medallions & Emblems for A Song of Ice and Fire
// 14 Houses use museum-grade 512x512 WebP antique hammered-gold medallions (/images/sigils/*.webp).
// 4 Houses (Arryn, Mormont, Frey, Reed) render intricately detailed multi-layered medieval SVG
// coats-of-arms framed inside the exact matching hammered-gold circular bezel (/images/sigils/medallion-bezel.webp).

const RASTER_HOUSE_SIGILS = new Set([
  'stark',
  'lannister',
  'targaryen',
  'baratheon',
  'greyjoy',
  'tyrell',
  'martell',
  'tully',
  'bolton',
  'hightower',
  'dayne',
  'karstark',
  'umber',
  'manderly',
])

const BEZEL_SVG_HOUSES = new Set(['arryn', 'mormont', 'frey', 'reed'])

function BezelMedallionSvg({ house, size, className }) {
  return (
    <span
      className={`sigil-medallion-wrap ${className}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        flexShrink: 0,
        background: '#0a0908',
      }}
    >
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={`disc-${house}`}>
            <circle cx="100" cy="100" r="64" />
          </clipPath>
          <radialGradient id={`enamel-sheen-${house}`} cx="34%" cy="30%" r="65%">
            <stop offset="0%" stopColor="rgba(255,250,235,0.22)" />
            <stop offset="55%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#disc-${house})`}>
          {/* HOUSE ARRYN: Sky-blue azure field, white soaring falcon & crescent moon */}
          {house === 'arryn' && (
            <>
              <defs>
                <radialGradient id="arryn-sky" cx="40%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#3c7cb8" />
                  <stop offset="65%" stopColor="#1c4a7d" />
                  <stop offset="100%" stopColor="#0f2b4c" />
                </radialGradient>
              </defs>
              <rect x="30" y="30" width="140" height="140" fill="url(#arryn-sky)" />
              {/* Subtle engraved sky-diaper arcs */}
              <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(220,240,255,0.16)" strokeWidth="1" strokeDasharray="3 4" />
              {/* Crescent Moon (Book blazon: silver-white crescent) */}
              <path
                d="M122 54 A44 44 0 1 0 122 146 A35 35 0 1 1 122 54 Z"
                fill="#eef6fc"
                stroke="#8bb0cf"
                strokeWidth="1.4"
              />
              {/* Detailed Soaring White Falcon */}
              <path
                d="M52 108 L80 94 L98 76 L142 66 L124 85 L138 92 L114 98 L128 110 L108 110 L124 134 L98 118 L86 128 L88 114 L64 118 L76 106 Z"
                fill="#ffffff"
                stroke="#25486e"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Feather engraving lines */}
              <path
                d="M96 86 L126 74 M94 94 L120 88 M92 102 L114 102 M100 112 L116 124 M76 104 L92 98"
                stroke="#85a8c7"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              <circle cx="64" cy="106" r="1.6" fill="#183554" />
            </>
          )}

          {/* HOUSE MORMONT: Black bear standing upright over a green forest wood */}
          {house === 'mormont' && (
            <>
              <defs>
                <linearGradient id="mormont-wood" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3c7342" />
                  <stop offset="55%" stopColor="#224a28" />
                  <stop offset="100%" stopColor="#122916" />
                </linearGradient>
              </defs>
              <rect x="30" y="30" width="140" height="140" fill="url(#mormont-wood)" />
              {/* Northern Pine Forest Silhouette */}
              <path
                d="M36 144 L50 112 L62 144 M56 144 L72 104 L88 144 M114 144 L130 104 L146 144 M134 144 L150 114 L166 144"
                fill="#16331b"
                stroke="#4d8552"
                strokeWidth="0.9"
              />
              {/* Fierce Standing Black Bear */}
              <path
                d="M92 54 C96 48 106 48 110 54 L116 58 L113 66 C122 72 128 84 126 98 L134 92 L138 98 L124 110 L122 128 L128 142 L114 144 L110 128 L94 128 L90 144 L76 142 L82 122 L76 106 L64 98 L68 90 L78 94 C76 82 82 70 90 64 L87 58 Z"
                fill="#141413"
                stroke="#859684"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Fur engraving highlights & fierce eye/claws */}
              <path
                d="M92 74 Q102 78 112 74 M88 86 Q102 92 116 86 M88 100 Q102 106 116 100 M92 114 Q102 118 112 114"
                stroke="#4a544a"
                strokeWidth="1.2"
                fill="none"
              />
              <circle cx="96" cy="59" r="1.6" fill="#e8c97a" />
              <path d="M64 94 L60 92 M64 98 L59 98 M137 94 L141 92 M137 98 L142 98" stroke="#d9d2c0" strokeWidth="1.3" />
            </>
          )}

          {/* HOUSE FREY: Two dark blue-grey stone towers joined by a bridge on silver-grey */}
          {house === 'frey' && (
            <>
              <defs>
                <linearGradient id="frey-field" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#bcc5cf" />
                  <stop offset="72%" stopColor="#85919e" />
                  <stop offset="100%" stopColor="#355578" />
                </linearGradient>
              </defs>
              <rect x="30" y="30" width="140" height="140" fill="url(#frey-field)" />
              {/* Green Fork River water waves */}
              <path
                d="M36 132 Q56 126 76 132 T116 132 T164 132 V166 H36 Z"
                fill="#29486b"
                stroke="#7da1c7"
                strokeWidth="1.2"
              />
              {/* Arched Stone Bridge */}
              <path
                d="M74 96 H126 V118 C118 106 82 106 74 118 Z"
                fill="#2b3d54"
                stroke="#d6dde6"
                strokeWidth="1.4"
              />
              {/* Left Stone Keep Tower */}
              <path
                d="M52 136 V66 H58 V72 H64 V66 H70 V72 H76 V66 H82 V136 Z"
                fill="#223247"
                stroke="#dce3eb"
                strokeWidth="1.4"
              />
              {/* Right Stone Keep Tower */}
              <path
                d="M118 136 V66 H124 V72 H130 V66 H136 V72 H142 V66 H148 V136 Z"
                fill="#223247"
                stroke="#dce3eb"
                strokeWidth="1.4"
              />
              {/* Masonry lines & arrow slits */}
              <path
                d="M67 82 V92 M67 104 V116 M133 82 V92 M133 104 V116 M84 102 H116"
                stroke="#9fb4cc"
                strokeWidth="1.5"
              />
              <path d="M54 96 H80 M54 118 H80 M120 96 H146 M120 118 H146" stroke="#4f6785" strokeWidth="1" />
            </>
          )}

          {/* HOUSE REED: Coiled black lizard-lion on mossy grey-green */}
          {house === 'reed' && (
            <>
              <defs>
                <radialGradient id="reed-marsh" cx="45%" cy="40%" r="65%">
                  <stop offset="0%" stopColor="#6c8c72" />
                  <stop offset="65%" stopColor="#3f5e48" />
                  <stop offset="100%" stopColor="#213627" />
                </radialGradient>
              </defs>
              <rect x="30" y="30" width="140" height="140" fill="url(#reed-marsh)" />
              {/* Marsh water ripples */}
              <path
                d="M44 134 Q72 128 100 134 T156 134 M52 70 Q80 64 108 70 T148 70"
                fill="none"
                stroke="rgba(180,215,188,0.22)"
                strokeWidth="1.2"
              />
              {/* Armored Black Lizard-Lion coiled S-curve */}
              <path
                d="M52 104 L68 92 C82 82 96 86 106 96 C116 106 128 104 138 92 C146 84 146 102 134 114 C122 124 104 126 92 116 C82 108 70 112 58 118 L48 112 Z"
                fill="#111412"
                stroke="#8fb096"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Snout, jaws, clawed limbs & dorsal armored scales */}
              <path
                d="M72 90 L64 78 L78 86 M112 120 L118 134 L106 124 M74 112 L68 128 L82 116 M122 98 L130 82 L116 94"
                fill="#151916"
                stroke="#8fb096"
                strokeWidth="1.2"
              />
              <path
                d="M74 96 L82 92 L90 96 L98 104 L108 110 L120 112 L130 106"
                fill="none"
                stroke="#5c7862"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <circle cx="62" cy="100" r="1.8" fill="#d9b65c" />
            </>
          )}

          {/* Enamel convex highlight & deep rim shadow */}
          <circle cx="100" cy="100" r="64" fill={`url(#enamel-sheen-${house})`} />
        </g>
      </svg>

      {/* Exact matching antique hammered-gold circular medallion bezel */}
      <img
        src={assetUrl('images/sigils/medallion-bezel.webp')}
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          pointerEvents: 'none',
        }}
      />
    </span>
  )
}

export function Sigil({ type = 'crown', size = 48, color = 'currentColor', className = '' }) {
  const [failedType, setFailedType] = useState(null)
  const imgErr = failedType === type

  // 1. Museum-grade 512x512 WebP book-canonical medallions for 14 Houses
  if (RASTER_HOUSE_SIGILS.has(type) && !imgErr) {
    return (
      <span
        className={`sigil-medallion-wrap ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: '50%',
          overflow: 'hidden',
          flexShrink: 0,
          background: '#080706',
          boxShadow: '0 2px 14px rgba(0,0,0,0.75)',
        }}
      >
        <img
          src={assetUrl(`images/sigils/${type}.webp`)}
          alt={`House ${type} heraldic coat of arms`}
          loading="lazy"
          onError={() => setFailedType(type)}
          style={{
            width: '116%',
            height: '116%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </span>
    )
  }

  // 2. Detailed book-accurate SVG coats-of-arms framed in the matching hammered-gold bezel
  if (BEZEL_SVG_HOUSES.has(type)) {
    return <BezelMedallionSvg house={type} size={size} className={className} />
  }

  // 3. Detailed non-house realm & order emblems (Night's Watch, Crown, Swords, Star, Compass, Book, Shield)
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className,
    'aria-hidden': 'true',
  }

  switch (type) {
    case 'nights-watch':
    case 'swords':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.55" />
          <circle cx="32" cy="32" r="25" stroke={color} strokeWidth="0.7" strokeOpacity="0.3" />
          <line x1="17" y1="47" x2="47" y2="17" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="47" y1="47" x2="17" y2="17" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="16" y1="38" x2="26" y2="48" stroke={color} strokeWidth="2.2" />
          <line x1="48" y1="38" x2="38" y2="48" stroke={color} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="3.5" fill={color} />
        </svg>
      )

    case 'star':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.5" />
          <polygon
            points="32,10 36,23 49,20 40,31 48,43 35,39 32,53 29,39 16,43 24,31 15,20 28,23"
            stroke={color}
            strokeWidth="1.7"
            fill={color}
            fillOpacity="0.18"
          />
          <circle cx="32" cy="32" r="4" stroke={color} strokeWidth="1.3" />
        </svg>
      )

    case 'compass':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="27" stroke={color} strokeWidth="1.6" strokeOpacity="0.6" />
          <circle cx="32" cy="32" r="21" stroke={color} strokeWidth="0.8" strokeOpacity="0.35" strokeDasharray="2 3" />
          <polygon points="32,9 37,32 32,55 27,32" stroke={color} strokeWidth="1.5" fill={color} fillOpacity="0.22" />
          <polygon points="9,32 32,27 55,32 32,37" stroke={color} strokeWidth="1.5" fill={color} fillOpacity="0.12" />
          <circle cx="32" cy="32" r="3" fill={color} />
        </svg>
      )

    case 'book':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.5" />
          <path d="M15 20 Q24 16 32 21 Q40 16 49 20 V45 Q40 41 32 46 Q24 41 15 45 Z" stroke={color} strokeWidth="1.8" fill={color} fillOpacity="0.16" />
          <line x1="32" y1="21" x2="32" y2="46" stroke={color} strokeWidth="1.5" />
          <line x1="19" y1="27" x2="28" y2="27" stroke={color} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="36" y1="27" x2="45" y2="27" stroke={color} strokeWidth="1" strokeOpacity="0.6" />
        </svg>
      )

    case 'shield':
      return (
        <svg {...common}>
          <path d="M32 9 L51 17 V33 C51 45 42 52 32 56 C22 52 13 45 13 33 V17 Z" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.16" />
          <path d="M32 15 L45 21 V33 C45 41 39 46 32 49 C25 46 19 41 19 33 V21 Z" stroke={color} strokeWidth="0.9" strokeOpacity="0.45" />
          <path d="M32 15 V49 M19 30 H45" stroke={color} strokeWidth="1.3" strokeOpacity="0.6" />
        </svg>
      )

    case 'crown':
    default:
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" stroke={color} strokeWidth="1.5" strokeOpacity="0.5" />
          <circle cx="32" cy="32" r="25" stroke={color} strokeWidth="0.7" strokeOpacity="0.28" />
          <path
            d="M14 42 L18 21 L27 31 L32 16 L37 31 L46 21 L50 42 Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
            fill={color}
            fillOpacity="0.2"
          />
          <circle cx="32" cy="14" r="2" fill={color} />
          <circle cx="18" cy="19" r="1.6" fill={color} />
          <circle cx="46" cy="19" r="1.6" fill={color} />
          <line x1="15" y1="46" x2="49" y2="46" stroke={color} strokeWidth="2" />
        </svg>
      )
  }
}

export default Sigil
