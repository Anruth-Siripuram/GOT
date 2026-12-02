import { useRealm } from '../systems/RealmContext'
import Sigil from '../components/Sigil/Sigil'

export default function NotFound() {
  const { navigateRealm } = useRealm()

  return (
    <div
      className="realm-page"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 35%, rgba(110,175,220,0.18), #04070c 72%)',
      }}
    >
      <div className="manuscript-panel" style={{ maxWidth: 600, textAlign: 'center', padding: '54px 36px', borderColor: 'rgba(159,216,255,0.4)' }}>
        <div style={{ marginBottom: 18 }}>
          <Sigil type="nights-watch" size={64} color="#9fd8ff" />
        </div>
        <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.45em', color: '#9fd8ff', marginBottom: 10 }}>
          ERROR 404 · UNCHARTED SNOWS
        </p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 38px)', color: 'var(--parchment-light)', marginBottom: 14 }}>
          THE RAVEN COULD NOT FIND THE PAGE.
        </h1>
        <p style={{ fontStyle: 'italic', fontSize: 18, color: 'var(--ash)', marginBottom: 28 }}>
          Perhaps it lies beyond the Wall.
        </p>
        <button type="button" className="btn-forged" onClick={() => navigateRealm('/')}>
          RETURN TO THE REALM
        </button>
      </div>
    </div>
  )
}
