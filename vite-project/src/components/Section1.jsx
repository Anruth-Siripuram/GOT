import { useEffect, useRef, useState } from 'react'
import { GREAT_HOUSES } from '../data/houses'
import { useRealm } from '../systems/RealmContext'
import Sigil from './Sigil/Sigil'
import './Section1.css'

export const HouseCard = ({ house, index }) => {
  const cardRef = useRef(null)
  const sigilRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const { navigateRealm, swearHouseOath, chronicle } = useRealm()

  const isSworn = chronicle.house === house.id && chronicle.houseSworn

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => el.classList.add('visible'), Math.min(index, 6) * 90)
          obs.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [index])

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14
    if (sigilRef.current) {
      sigilRef.current.style.transform = `translateX(-50%) rotateY(${x}deg) rotateX(${-y}deg) scale(1.06)`
    }
  }

  const handleMouseLeave = () => {
    if (sigilRef.current) sigilRef.current.style.transform = 'translateX(-50%)'
    setHovered(false)
  }

  return (
    <article
      ref={cardRef}
      className={`house-card house-card--${house.id} ${hovered ? 'is-revealed' : ''}`}
      style={{ '--accent': house.accent, '--border': house.borderColor, background: house.bg }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onClick={() => setHovered((h) => !h)}
    >
      <span className="corner corner-tl" />
      <span className="corner corner-tr" />
      <span className="corner corner-bl" />
      <span className="corner corner-br" />

      <div className="card-glow" />

      {isSworn && <span className="house-sworn-tag">SWORN HOUSE</span>}

      <div ref={sigilRef} className="house-sigil-wrap">
        <div className="house-sigil-medallion">
          <Sigil type={house.sigilKey} size={126} color={house.accent} />
        </div>
        <div className="sigil-ring" />
      </div>

      <div className={`house-content ${hovered ? 'content-hidden' : ''}`}>
        <p className="house-region">{house.region}</p>
        <div className="house-divider">
          <span className="divider-line" />
          <span className="divider-diamond" />
          <span className="divider-line" />
        </div>
        <h2 className="house-name">
          HOUSE
          <br />
          {house.name}
        </h2>
        <p className="house-seat">{house.seat}</p>
        <p className="house-sigil-label">{house.sigil}</p>
        <div className="house-touch-actions">
          <button
            type="button"
            className="house-action-primary"
            onClick={(e) => {
              e.stopPropagation()
              navigateRealm(`/houses/${house.id}`, { title: `HOUSE ${house.name}`, sub: `${house.region.toUpperCase()} — ${house.seat.toUpperCase()}`, sigil: house.sigilKey })
            }}
          >
            Enter Hall
          </button>
          <button
            type="button"
            className="house-action-ghost"
            onClick={(e) => {
              e.stopPropagation()
              swearHouseOath(house.id)
            }}
          >
            {isSworn ? 'Sworn' : 'Swear Oath'}
          </button>
        </div>
      </div>

      <div className={`house-hover-content ${hovered ? 'hover-visible' : ''}`}>
        <p className="hover-words">&ldquo;{house.words}&rdquo;</p>
        <div className="house-divider hover-divider">
          <span className="divider-line" />
          <span className="divider-diamond" />
          <span className="divider-line" />
        </div>
        <h2 className="hover-name">HOUSE {house.name}</h2>
        <p className="hover-desc">{house.description}</p>
        <div className="house-card-actions">
          <button
            type="button"
            className="house-action-primary"
            onClick={() => navigateRealm(`/houses/${house.id}`, { title: `HOUSE ${house.name}`, sub: `${house.region.toUpperCase()} — ${house.seat.toUpperCase()}`, sigil: house.sigilKey })}
          >
            Enter Hall
          </button>
          <button
            type="button"
            className="house-action-ghost"
            onClick={(e) => {
              e.stopPropagation()
              swearHouseOath(house.id)
            }}
          >
            {isSworn ? 'Sworn' : 'Swear Oath'}
          </button>
        </div>
      </div>

      <div className="card-accent-bar" />
    </article>
  )
}

const Section1 = () => {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const subRef = useRef(null)
  const taglineRef = useRef(null)
  const { navigateRealm } = useRealm()

  useEffect(() => {
    const els = [subRef.current, headingRef.current, taglineRef.current].filter(Boolean)
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          els.forEach((el, i) => setTimeout(() => el.classList.add('visible'), i * 130))
          obs.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    if (sectionRef.current) obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="section1" id="great-houses">
      <div className="section1-bg-texture" />
      <div className="section1-bg-vignette" />

      <header className="section1-header">
        <p ref={subRef} className="section1-eyebrow fade-up">
          THE GREAT HOUSES OF WESTEROS
        </p>
        <div className="header-ornament">
          <span className="ornament-line" />
          <span className="ornament-rune">✦</span>
          <span className="ornament-line" />
        </div>
        <h2 ref={headingRef} className="section1-title fade-up">
          The Noble
          <br />
          <em>Houses</em>
        </h2>
        <p ref={taglineRef} className="section1-subtitle fade-up">
          Seven kingdoms. Nine Great Houses. One Iron Throne. Hover to unveil their creed, or enter their halls.
        </p>
      </header>

      <div className="houses-grid">
        {GREAT_HOUSES.map((house, i) => (
          <HouseCard key={house.id} house={house} index={i} />
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: 48, position: 'relative', zIndex: 2 }}>
        <button type="button" className="btn-oath" onClick={() => navigateRealm('/houses')}>
          View All 18 Great & Vassal Houses
        </button>
      </div>

      <div className="section1-footer-ornament">
        <span className="footer-line" />
        <span className="footer-sigil">⚔</span>
        <span className="footer-line" />
      </div>
    </section>
  )
}

export default Section1
