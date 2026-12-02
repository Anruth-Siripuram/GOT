import { useRealm } from '../../systems/RealmContext'
import { GREAT_HOUSES } from '../../data/houses'
import Sigil from '../Sigil/Sigil'

export default function Footer() {
  const { chronicle, navigateRealm, swearHouseOath, setSettingsOpen } = useRealm()

  return (
    <footer
      className="realm-footer"
      style={{
        position: 'relative',
        zIndex: 4,
        background: 'linear-gradient(180deg, #070605 0%, #030303 100%)',
        borderTop: '1px solid rgba(201, 168, 76, 0.24)',
        padding: '72px 32px 48px',
      }}
    >
      <div className="realm-container">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ display: 'inline-flex', marginBottom: 14 }}>
            <Sigil type={chronicle.house || 'crown'} size={44} color="var(--gold)" />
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
            THE CHRONICLES OF WESTEROS
          </p>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(22px, 3vw, 34px)',
              color: 'var(--parchment-light)',
              marginBottom: 12,
            }}
          >
            All men must die.
          </h3>
          <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ash)', fontSize: 16 }}>
            Valar Morghulis. &nbsp;✦&nbsp; Valar Dohaeris.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 28,
            padding: '32px 0',
            borderTop: '1px solid rgba(201, 168, 76, 0.14)',
            borderBottom: '1px solid rgba(201, 168, 76, 0.14)',
            marginBottom: 28,
          }}
        >
          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>
              EXPLORE THE REALM
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['The Realm Hub', '/realm'],
                ['Who Rules Westeros?', '/rulers'],
                ['War of the Five Kings', '/war-room'],
                ['The Citadel Library', '/citadel'],
                ['Interactive Map', '/map'],
                ['Dragons of Valyria', '/dragons'],
              ].map(([label, path]) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => navigateRealm(path)}
                  style={{
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    color: 'var(--ash)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    fontSize: 15,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>
              CHAMBERS & TRIALS
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['The Iron Throne', '/iron-throne'],
                ["King's Landing & Council", '/kings-landing'],
                ['The Wall & Castle Black', '/the-wall'],
                ['14 Trials of Westeros', '/games'],
                ['Your Current Journey', '/journey'],
                ['Forbidden Archives', '/secret'],
              ].map(([label, path]) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => navigateRealm(path)}
                  style={{
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    color: 'var(--ash)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    fontSize: 15,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: 10, letterSpacing: '0.3em', color: 'var(--gold)', marginBottom: 12 }}>
              SWEAR ALLEGIANCE
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {GREAT_HOUSES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`filter-pill ${chronicle.house === h.id ? 'active' : ''}`}
                  style={{ padding: '6px 10px', fontSize: 9 }}
                  onClick={() => swearHouseOath(h.id)}
                >
                  {h.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-oath"
              style={{ marginTop: 14, padding: '8px 16px', fontSize: 9 }}
              onClick={() => setSettingsOpen(true)}
            >
              Chronicle Settings
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 8,
            fontSize: 12,
            color: 'var(--ash-dim)',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 11,
              letterSpacing: '0.32em',
              color: 'var(--gold)',
            }}
          >
            THE REALM OF WESTEROS
          </span>
          <span
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 9.5,
              letterSpacing: '0.26em',
              color: 'var(--parchment-dim)',
            }}
          >
            Explore • Discover • Remember
          </span>
          <span style={{ color: 'var(--ash)', fontSize: 12.5 }}>
            Fan-made project © 2026 Anruth
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--ash-dim)', maxWidth: 680 }}>
            Unofficial interactive lore chronicle inspired by <em>A Song of Ice and Fire</em>. Not affiliated with HBO, Warner Bros. Discovery, or George R. R. Martin.
          </span>
        </div>
      </div>
    </footer>
  )
}
