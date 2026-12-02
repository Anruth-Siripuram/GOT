import { Award, Feather, Sparkles, Crown } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'

export default function ToastContainer() {
  const { toasts } = useRealm()

  if (!toasts.length) return null

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 1500,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 360,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => {
        const Icon =
          t.kind === 'achievement'
            ? Award
            : t.kind === 'rank'
            ? Crown
            : t.kind === 'raven'
            ? Feather
            : Sparkles
        const borderColor =
          t.kind === 'achievement' || t.kind === 'rank'
            ? 'rgba(232, 201, 122, 0.72)'
            : 'rgba(201, 168, 76, 0.35)'

        return (
          <div
            key={t.id}
            style={{
              background: 'linear-gradient(160deg, rgba(22, 18, 13, 0.96) 0%, rgba(9, 8, 7, 0.97) 100%)',
              border: `1px solid ${borderColor}`,
              padding: '14px 18px',
              boxShadow: '0 14px 40px rgba(0,0,0,0.85), 0 0 22px rgba(201,168,76,0.16)',
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
              animation: 'modal-rise 0.32s cubic-bezier(0.22,1,0.36,1) forwards',
            }}
          >
            <Icon size={18} style={{ color: 'var(--gold-bright)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 10,
                  letterSpacing: '0.24em',
                  color: 'var(--gold-bright)',
                  marginBottom: 4,
                }}
              >
                {t.title}
              </p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: 13.5, color: 'var(--ash)', lineHeight: 1.45 }}>
                {t.body}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
