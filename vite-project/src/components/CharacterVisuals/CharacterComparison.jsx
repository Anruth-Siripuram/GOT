import { useEffect, useState } from 'react'
import { Tv, BookOpen, Columns2, Maximize2, X, Sparkles, Info, ArrowLeftRight } from 'lucide-react'
import { assetUrl } from '../../utils/assetUrl'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'
import './CharacterComparison.css'

function PortraitFrame({
  src,
  alt,
  objectPosition = 'center 18%',
  houseId,
  badge,
  badgeVariant,
  onExpand,
}) {
  const [loaded, setLoaded] = useState(false)
  const [errored, setErrored] = useState(false)

  return (
    <div className={`cc-frame ${loaded ? 'is-loaded' : ''} ${errored ? 'is-errored' : ''}`}>
      <span className={`cc-corner-badge cc-corner-badge--${badgeVariant}`}>{badge}</span>

      {!errored && src ? (
        <>
          {!loaded && (
            <div className="cc-shimmer" aria-hidden="true">
              <Sigil type={houseId} size={46} color="rgba(201,168,76,0.35)" />
            </div>
          )}
          <img
            ref={(el) => {
              if (el && el.complete && el.naturalWidth > 0 && !loaded) {
                setLoaded(true)
              }
            }}
            src={assetUrl(src)}
            alt={alt}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition }}
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            onClick={onExpand}
            className="cc-portrait-img"
          />
          <button
            type="button"
            className="cc-expand-btn"
            onClick={onExpand}
            aria-label={`Expand ${alt}`}
            title="Expand full portrait"
          >
            <Maximize2 size={14} />
            <span>Expand</span>
          </button>
        </>
      ) : (
        <div className="cc-fallback-box">
          <Sigil type={houseId} size={58} color="var(--gold)" />
          <span>Portrait Pending Verification</span>
        </div>
      )}
    </div>
  )
}

export default function CharacterComparison({ character, representation }) {
  const hasTv = Boolean(representation?.tv)
  const hasBook = Boolean(representation?.book)
  const [viewMode, setViewMode] = useState('split') // 'split' | 'tv' | 'book'
  const [lightboxSide, setLightboxSide] = useState(null) // null | 'tv' | 'book'

  useEffect(() => {
    if (!lightboxSide) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxSide(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxSide])

  if (!character || !representation) return null

  const showTvPanel = viewMode === 'split' || viewMode === 'tv'
  const showBookPanel = viewMode === 'split' || viewMode === 'book'

  const openLightbox = (side) => {
    const img = side === 'tv' ? representation.tv?.image : representation.book?.image
    if (!img) return
    soundEngine.playClick?.()
    setLightboxSide(side)
  }

  return (
    <section className="cc-section manuscript-panel" aria-label="TV Series and Book Visual Comparison">
      <div className="cc-header">
        <div>
          <span className="cc-eyebrow">DUAL CANONICAL PORTRAITURE</span>
          <h2 className="cc-heading">TV Series &amp; Book Representations</h2>
        </div>

        <div className="cc-mode-bar" role="group" aria-label="Visual comparison view mode">
          <button
            type="button"
            className={`cc-mode-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playClick?.()
              setViewMode('split')
            }}
          >
            <Columns2 size={13} />
            <span>Side by Side</span>
          </button>
          <button
            type="button"
            className={`cc-mode-btn ${viewMode === 'tv' ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playClick?.()
              setViewMode('tv')
            }}
          >
            <Tv size={13} />
            <span>TV Series</span>
          </button>
          <button
            type="button"
            className={`cc-mode-btn ${viewMode === 'book' ? 'active' : ''}`}
            onClick={() => {
              soundEngine.playClick?.()
              setViewMode('book')
            }}
          >
            <BookOpen size={13} />
            <span>Books</span>
          </button>
        </div>
      </div>

      <div className={`cc-grid ${viewMode !== 'split' ? 'cc-grid--single' : ''}`}>
        {/* ─── TV SERIES REPRESENTATION ─── */}
        {showTvPanel && (
          <article className="cc-card cc-card--tv">
            <div className="cc-card-head">
              <span className="cc-card-tag cc-card-tag--tv">
                <Tv size={12} /> TV SERIES REPRESENTATION
              </span>
              {hasTv ? (
                <span className="cc-card-sub">{representation.tv.adaptation}</span>
              ) : (
                <span className="cc-card-sub">No Adaptation</span>
              )}
            </div>

            {hasTv ? (
              <>
                <PortraitFrame
                  key={representation.tv.image}
                  src={representation.tv.image}
                  alt={`${character.name} — ${representation.tv.actor} in ${representation.tv.adaptation}`}
                  objectPosition={representation.tv.objectPosition}
                  houseId={character.houseId}
                  badge="ON SCREEN"
                  badgeVariant="tv"
                  onExpand={() => openLightbox('tv')}
                />
                <div className="cc-meta">
                  <div className="cc-meta-row">
                    <span className="cc-meta-label">PORTRAYED BY</span>
                    <strong className="cc-meta-val">{representation.tv.actor}</strong>
                  </div>
                  <div className="cc-meta-row">
                    <span className="cc-meta-label">ADAPTATION &amp; RUN</span>
                    <strong className="cc-meta-val">
                      {representation.tv.adaptation} · {representation.tv.seasons}
                    </strong>
                  </div>
                  <p className="cc-desc">{representation.tv.appearance}</p>
                </div>
              </>
            ) : (
              <div className="cc-absent-panel">
                <Sigil type={character.houseId} size={64} color="var(--gold)" />
                <h3>No Television Representation</h3>
                <p>
                  <strong>{character.name}</strong> has not been portrayed in a live-action television adaptation and exists exclusively within George R. R. Martin&apos;s novels and historical chronicles.
                </p>
                <span className="canon-badge canon-badge--book">Book Canon Exclusive</span>
              </div>
            )}
          </article>
        )}

        {/* ─── BOOK REPRESENTATION ─── */}
        {showBookPanel && (
          <article className="cc-card cc-card--book">
            <div className="cc-card-head">
              <span className="cc-card-tag cc-card-tag--book">
                <BookOpen size={12} /> BOOK REPRESENTATION
              </span>
              {hasBook ? (
                <span className="cc-card-sub">{representation.book.source}</span>
              ) : (
                <span className="cc-card-sub">TV Exclusive</span>
              )}
            </div>

            {hasBook ? (
              <>
                <PortraitFrame
                  key={representation.book.image}
                  src={representation.book.image}
                  alt={`${character.name} — Book-accurate illustration based on ${representation.book.source}`}
                  objectPosition={representation.book.objectPosition}
                  houseId={character.houseId}
                  badge="NOVELS"
                  badgeVariant="book"
                  onExpand={() => openLightbox('book')}
                />
                <div className="cc-meta">
                  <div className="cc-meta-row">
                    <span className="cc-meta-label">LITERARY SOURCE</span>
                    <strong className="cc-meta-val">{representation.book.source}</strong>
                  </div>
                  <div className="cc-meta-row">
                    <span className="cc-meta-label">VISUAL EDITION</span>
                    <strong className="cc-meta-val">{representation.book.illustrationStyle}</strong>
                  </div>
                  <p className="cc-desc">{representation.book.appearance}</p>

                  {representation.book.traits?.length > 0 && (
                    <div className="cc-traits">
                      <span className="cc-meta-label">
                        <Sparkles size={11} /> CANONICAL PHYSICAL CHARACTERISTICS
                      </span>
                      <ul>
                        {representation.book.traits.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="cc-absent-panel">
                <Sigil type={character.houseId} size={64} color="var(--ice)" />
                <h3>No Book Representation</h3>
                <p>
                  <strong>{character.name}</strong> is a television-exclusive figure created for HBO&apos;s <em>Game of Thrones</em> and does not appear in this form in George R. R. Martin&apos;s published novels.
                </p>
                <span className="canon-badge canon-badge--tv">TV Series Exclusive</span>
              </div>
            )}
          </article>
        )}
      </div>

      {/* Key Visual & Continuity Differences */}
      {representation.differences?.length > 0 && (
        <div className="cc-diff-box">
          <div className="cc-diff-head">
            <Info size={14} />
            <span>KEY DIFFERENCES: TV SERIES VS. NOVELS</span>
          </div>
          <ul>
            {representation.differences.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Full-Resolution Portrait Lightbox */}
      {lightboxSide && (
        <div
          className="cc-lightbox-backdrop"
          onClick={() => setLightboxSide(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${character.name} expanded portrait`}
        >
          <div className="cc-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="cc-lightbox-close"
              onClick={() => setLightboxSide(null)}
              aria-label="Close expanded view"
            >
              <X size={18} />
            </button>

            <div className="cc-lightbox-img-wrap">
              <img
                src={assetUrl(lightboxSide === 'tv' ? representation.tv.image : representation.book.image)}
                alt={
                  lightboxSide === 'tv'
                    ? `${character.name} — ${representation.tv.actor}`
                    : `${character.name} — Book Representation`
                }
              />
            </div>

            <div className="cc-lightbox-caption">
              <div>
                <span className="cc-eyebrow">
                  {lightboxSide === 'tv'
                    ? `TV SERIES · ${representation.tv.adaptation.toUpperCase()}`
                    : `BOOK CANON · ${representation.book.source.toUpperCase()}`}
                </span>
                <h3>{character.name}</h3>
                <p>
                  {lightboxSide === 'tv'
                    ? `Portrayed by ${representation.tv.actor} (${representation.tv.seasons})`
                    : representation.book.appearance}
                </p>
              </div>

              {hasTv && hasBook && (
                <button
                  type="button"
                  className="btn-oath cc-lightbox-switch"
                  onClick={() => {
                    soundEngine.playClick?.()
                    setLightboxSide((s) => (s === 'tv' ? 'book' : 'tv'))
                  }}
                >
                  <ArrowLeftRight size={14} />
                  {lightboxSide === 'tv' ? 'View Book Version' : 'View TV Version'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
