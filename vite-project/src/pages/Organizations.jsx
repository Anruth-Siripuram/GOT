import { ORGANIZATIONS } from '../data/organizations'
import Sigil from '../components/Sigil/Sigil'

export default function Organizations() {
  return (
    <div className="realm-page">
      <div className="realm-container">
        <header className="chronicle-header">
          <span className="chronicle-eyebrow">BROTHERHOODS, GUILDS & ARMIES</span>
          <div className="chronicle-ornament">
            <span className="chronicle-ornament-line" />
            <span className="chronicle-ornament-diamond" />
            <span className="chronicle-ornament-line right" />
          </div>
          <h1 className="chronicle-title">
            Orders & <em>Organizations</em>
          </h1>
          <p className="chronicle-subtitle">
            The sworn institutions, secret assassins, mercenary armies, and banking powers that shape Westeros and Essos.
          </p>
        </header>

        <div className="grid-3">
          {ORGANIZATIONS.map((org) => (
            <article key={org.id} className="manuscript-panel" style={{ borderColor: `${org.accent}40`, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Sigil type={org.id === 'nights-watch' ? 'nights-watch' : 'shield'} size={34} color={org.accent} />
                <span className="canon-badge">{org.region}</span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--parchment-light)' }}>{org.name}</h2>
              <p style={{ fontSize: 13.5, fontStyle: 'italic', color: org.accent }}>&ldquo;{org.motto}&rdquo;</p>
              <p style={{ fontSize: 13, color: 'var(--gold-dim)', fontFamily: 'var(--font-heading)', letterSpacing: '0.16em' }}>
                HQ: {org.hq.toUpperCase()}
              </p>
              <p style={{ fontSize: 14.5, color: 'var(--parchment)' }}>{org.purpose}</p>
              <p style={{ fontSize: 14, color: 'var(--ash)' }}>{org.history}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto', paddingTop: 10 }}>
                {org.notableMembers.map((m) => (
                  <span key={m} className="canon-badge">
                    {m}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
