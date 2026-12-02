import { useEffect, useRef, useState } from 'react'
import { soundEngine } from '../../systems/sound'
import './CreatorNote.css'

const MAILTO_HREF = 'mailto:anusirip05@gmail.com?subject=A%20Raven%20from%20the%20Realm'

export default function CreatorNote() {
  const sectionRef = useRef(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el || visible) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])

  const handleRavenClick = () => {
    soundEngine.playRaven()
    setSending(true)
    setTimeout(() => setSending(false), 650)
  }

  return (
    <section
      ref={sectionRef}
      className={`creator-note-section ${visible ? 'is-visible' : ''}`}
      aria-label="A Note from the Creator"
    >
      {/* Subtle drifting candlelight smoke wisps */}
      <div className="creator-note-smoke" aria-hidden="true" />

      <div className="creator-note-card">
        {/* Top gold/bronze ornament & raven feather */}
        <div className="creator-note-ornament" aria-hidden="true">
          <span className="creator-note-line" />
          <svg
            className="creator-note-top-feather"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
            <line x1="16" y1="8" x2="2" y2="22" />
            <line x1="17.5" y1="15" x2="9" y2="15" />
          </svg>
          <span className="creator-note-line creator-note-line--right" />
        </div>

        <h2 className="creator-note-heading">A NOTE FROM THE CREATOR</h2>

        <div className="creator-note-body">
          <p>
            I created this realm because the world of Westeros has always felt like more than just a
            story to me. I wanted to bring its characters, houses, battles, histories, dragons,
            mysteries, and countless little details together into one place where they could be
            explored in a more interactive way.
          </p>
          <p>
            This is a fan-made project created out of my love for the world of Game of Thrones and
            the stories behind it. I hope exploring this realm feels a little like opening an old
            chronicle, discovering a forgotten story, or hearing a raven arrive from somewhere
            beyond the Wall.
          </p>
          <p>
            I built it to share that feeling with anyone who loves Westeros as much as I do.
          </p>
        </div>

        <div className="creator-note-signature">
          <span className="creator-note-name">— Anruth</span>
          <span className="creator-note-role">Creator of this Realm</span>
        </div>

        <div className="creator-note-divider" aria-hidden="true" />

        <div className="creator-note-action">
          <a
            href={MAILTO_HREF}
            onClick={handleRavenClick}
            className={`creator-raven-btn ${sending ? 'is-sending' : ''}`}
            aria-label="Send a Raven via email to Anruth Siripuram"
          >
            <span className="creator-raven-shimmer" aria-hidden="true" />
            <svg
              className="creator-raven-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
              <line x1="16" y1="8" x2="2" y2="22" />
              <line x1="17.5" y1="15" x2="9" y2="15" />
            </svg>
            <span className="creator-raven-label">SEND A RAVEN</span>
          </a>

          <p className="creator-note-hint">
            Have a thought about the realm? Found something that needs correcting? Send a raven.
          </p>
        </div>
      </div>
    </section>
  )
}
