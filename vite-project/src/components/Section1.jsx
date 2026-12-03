import { useEffect, useRef, useState } from 'react'
import { GREAT_HOUSES } from '../data/houses'
import { useRealm } from '../systems/RealmContext'
import Sigil from './Sigil/Sigil'
import './Section1.css'

export const HouseCard = ({ house, index }) => {
  const cardRef = useRef(null)
  const sigilRef = useRef(null)
  const lastPointerTypeRef = useRef('mouse')
  const [isVisible, setIsVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  const [revealed, setRevealed] = useState(false)
  const { navigateRealm, swearHouseOath, chronicle } = useRealm()

  const isSworn = chronicle.house === house.id && chronicle.houseSworn

  useEffect(() => {
    if (isVisible) return
    const el = cardRef.current
    if (!el) return
    let timerId = null
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timerId = setTimeout(() => setIsVisible(true), Math.min(index, 6) * 75)
          obs.disconnect()
        }
      },
      { threshold: 0.06 }
    )
    obs.observe(el)
    return () => {
      if (timerId) clearTimeout(timerId)
      obs.disconnect()
    }
  }, [index, isVisible])

  const handlePointerEnter = (e) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse'
    if (e.pointerType === 'mouse') {
      setRevealed(true)
    }
  }

  const handlePointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14
    if (sigilRef.current) {
      sigilRef.current.style.transform = `translateX(-50%) rotateY(${x}deg) rotateX(${-y}deg) scale(1.06)`
    }
  }

  const handlePointerLeave = (e) => {
    if (e.pointerType !== 'mouse') return
    if (sigilRef.current) sigilRef.current.style.transform = 'translateX(-50%)'
    setRevealed(false)
  }

  const handlePointerDown = (e) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse'
  }

  const handleCardClick = () => {
    if (lastPointerTypeRef.current !== 'mouse') {
      setRevealed((r) => !r)
    }
  }

  const openHouseHall = (e) => {
    e.stopPropagation()
    navigateRealm(`/houses/${house.id}`, {
      title: `HOUSE ${house.name}`,
      sub: `${house.region.toUpperCase()} — ${house.seat.toUpperCase()}`,
      sigil: house.sigilKey,
    })
  }

  const handleSwearOath = (e) => {
    e.stopPropagation()
    swearHouseOath(house.id)
  }

  return (
    <article
      ref={cardRef}
      className={`house-card house-card--${house.id}${isVisible ? ' visible' : ''}${revealed ? ' is-revealed' : ''}`}
      style={{ '--accent': house.accent, '--border': house.borderColor, background: house.bg }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onClick={handleCardClick}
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

      <div className={`house-content ${revealed ? 'content-hidden' : ''}`}>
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
          <button type="button" className="house-action-primary" onClick={openHouseHall}>
            Enter Hall
          </button>
          <button type="button" className="house-action-ghost" onClick={handleSwearOath}>
            {isSworn ? 'Sworn' : 'Swear Oath'}
          </button>
        </div>
      </div>

      <div className={`house-hover-content ${revealed ? 'hover-visible' : ''}`}>
        <p className="hover-words">&ldquo;{house.words}&rdquo;</p>
        <div className="house-divider hover-divider">
          <span className="divider-line" />
          <span className="divider-diamond" />
          <span className="divider-line" />
        </div>
        <h2 className="hover-name">HOUSE {house.name}</h2>
        <p className="hover-desc">{house.description}</p>
        <div className="house-card-actions">
          <button type="button" className="house-action-primary" onClick={openHouseHall}>
            Enter Hall
          </button>
          <button type="button" className="house-action-ghost" onClick={handleSwearOath}>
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
  const [headerVisible, setHeaderVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  const { navigateRealm } = useRealm()

  useEffect(() => {
    if (headerVisible) return
    const el = sectionRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeaderVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [headerVisible])

  return (
    <section ref={sectionRef} className="section1" id="great-houses">
      <div className="section1-bg-texture" />
      <div className="section1-bg-vignette" />

      <header className="section1-header">
        <p className={`section1-eyebrow fade-up${headerVisible ? ' visible' : ''}`}>
          THE GREAT HOUSES OF WESTEROS
        </p>
        <div className="header-ornament">
          <span className="ornament-line" />
          <span className="ornament-rune">✦</span>
          <span className="ornament-line" />
        </div>
        <h2
          className={`section1-title fade-up${headerVisible ? ' visible' : ''}`}
          style={{ transitionDelay: '110ms' }}
        >
          The Noble
          <br />
          <em>Houses</em>
        </h2>
        <p
          className={`section1-subtitle fade-up${headerVisible ? ' visible' : ''}`}
          style={{ transitionDelay: '220ms' }}
        >
          Seven kingdoms. Nine Great Houses. One Iron Throne. Hover or tap to unveil their creed, or enter their halls.
        </p>
      </header>

      <div className="houses-grid">
        {GREAT_HOUSES.map((house, i) => (
          <HouseCard key={house.id} house={house} index={i} />
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: 48, position: 'relative', zIndex: 2 }}>
        <button type="button" className="btn-oath" onClick={() => navigateRealm('/houses')}>
          View All 18 Great &amp; Vassal Houses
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
