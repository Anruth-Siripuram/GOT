import { useRealm } from '../../systems/RealmContext'
import Sigil from '../Sigil/Sigil'

export default function EasterEggOverlay() {
  const { easterOverlay, setEasterOverlay, oathReveal, setOathReveal } = useRealm()

  return (
    <>
      {/* ─── House Oath Swearing Ceremony Modal ─── */}
      {oathReveal && (
        <div className="realm-modal-backdrop" onClick={() => setOathReveal(null)}>
          <div
            className="realm-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 560,
              textAlign: 'center',
              borderColor: oathReveal.house.accent,
              boxShadow: `0 24px 80px rgba(0,0,0,0.95), 0 0 70px ${oathReveal.house.accent}35`,
            }}
          >
            <div style={{ marginBottom: 18 }}>
              <Sigil type={oathReveal.house.sigilKey} size={78} color={oathReveal.house.accent} />
            </div>
            <p
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 10,
                letterSpacing: '0.45em',
                color: 'var(--gold)',
                marginBottom: 10,
              }}
            >
              YOU HAVE SWORN YOUR OATH
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 4vw, 42px)',
                color: 'var(--parchment-light)',
                marginBottom: 10,
              }}
            >
              HOUSE {oathReveal.house.name}
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 22,
                fontStyle: 'italic',
                color: oathReveal.house.accent,
                marginBottom: 18,
              }}
            >
              &ldquo;{oathReveal.house.words}&rdquo;
            </p>
            <p style={{ color: 'var(--ash)', fontSize: 15, marginBottom: 26 }}>
              Your chronicle banners, accents, and atmospheric alignment now answer to {oathReveal.house.seat} and{' '}
              {oathReveal.house.region}.
            </p>
            <button type="button" className="btn-forged" onClick={() => setOathReveal(null)}>
              Rise, Sworn Bannerman
            </button>
          </div>
        </div>
      )}

      {/* ─── Dramatic Easter Egg Full-Screen Overlays ─── */}
      {easterOverlay && (
        <div
          onClick={() => setEasterOverlay(null)}
          role="alertdialog"
          aria-label={easterOverlay.title}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1950,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 32,
            textAlign: 'center',
            cursor: 'pointer',
            background:
              easterOverlay.type === 'dragon'
                ? 'radial-gradient(circle at 50% 60%, rgba(196, 48, 18, 0.72) 0%, rgba(18, 4, 2, 0.94) 70%)'
                : easterOverlay.type === 'walker'
                ? 'radial-gradient(circle at 50% 40%, rgba(44, 108, 152, 0.65) 0%, rgba(3, 8, 16, 0.96) 72%)'
                : easterOverlay.type === 'red-wedding'
                ? 'radial-gradient(circle at 50% 50%, rgba(92, 10, 10, 0.62) 0%, rgba(2, 2, 2, 0.98) 72%)'
                : 'rgba(4, 4, 4, 0.95)',
            animation: easterOverlay.type === 'hodor' ? 'door-shake 0.9s ease 2' : 'fade-in 0.3s ease',
          }}
        >
          {easterOverlay.type === 'dragon' && (
            <svg
              viewBox="0 0 240 110"
              width="220"
              style={{
                position: 'absolute',
                top: '22%',
                left: 0,
                pointerEvents: 'none',
                animation: 'dragon-glide 4s ease-in-out forwards',
              }}
            >
              <path
                d="M12 68 Q65 25 116 55 Q150 28 210 18 Q182 55 152 62 Q188 74 224 92 Q156 80 118 76 Q74 88 26 92 Q66 72 12 68 Z"
                fill="rgba(255, 136, 46, 0.75)"
              />
            </svg>
          )}

          <div style={{ marginBottom: 16 }}>
            <Sigil
              type={
                easterOverlay.type === 'dragon'
                  ? 'targaryen'
                  : easterOverlay.type === 'walker' || easterOverlay.type === 'red-wedding'
                  ? 'stark'
                  : 'swords'
              }
              size={72}
              color={
                easterOverlay.type === 'walker'
                  ? '#9fd8ff'
                  : easterOverlay.type === 'dragon'
                  ? '#ff9d47'
                  : 'var(--gold)'
              }
            />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(30px, 6vw, 68px)',
              letterSpacing: '0.12em',
              color: easterOverlay.type === 'walker' ? '#d9f2ff' : 'var(--parchment-light)',
              textShadow:
                easterOverlay.type === 'dragon'
                  ? '0 0 40px rgba(255, 102, 24, 0.85)'
                  : easterOverlay.type === 'walker'
                  ? '0 0 40px rgba(120, 200, 255, 0.85)'
                  : '0 0 32px rgba(201, 168, 76, 0.5)',
              marginBottom: 14,
            }}
          >
            {easterOverlay.title}
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontStyle: 'italic',
              fontSize: 'clamp(16px, 2vw, 22px)',
              color: 'var(--ash)',
              maxWidth: 620,
            }}
          >
            {easterOverlay.subtitle}
          </p>
          <p
            style={{
              marginTop: 28,
              fontFamily: 'var(--font-heading)',
              fontSize: 9,
              letterSpacing: '0.35em',
              color: 'var(--ash-dim)',
              textTransform: 'uppercase',
            }}
          >
            Click anywhere to dismiss
          </p>
        </div>
      )}
    </>
  )
}
