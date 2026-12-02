import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRealm } from '../systems/RealmContext'
import { assetUrl } from '../utils/assetUrl'
import Sigil from './Sigil/Sigil'
import './Hero.css'

gsap.registerPlugin(ScrollTrigger)

const TOTAL_FRAMES = 120
const getFrameUrl = (i) => assetUrl(`video/frames/frame_${String(i).padStart(3, '0')}.webp`)

const CHAPTERS = [
  {
    id: 'prologue',
    subtitle: 'THE WORLD OF WESTEROS · PROLOGUE',
    title: 'A Song of Ice and Fire',
    body: 'In the beginning there were only the words of the Maesters — chronicles sealed within ancient tomes, waiting for a hand brave enough to open them.',
    sigil: 'crown',
    tintColor: 'rgba(201,168,76,0.22)',
    accent: '#c9a84c',
    route: '/chronicles',
    cta: 'Open the Chronicles',
  },
  {
    id: 'the-north',
    subtitle: 'THE NORTH · WINTERFELL',
    title: 'The North Remembers',
    body: 'Winter is coming. Beneath the weeping heart tree of Winterfell, the blood of the First Men endures where southern crowns crumble.',
    sigil: 'stark',
    tintColor: 'rgba(143,175,196,0.28)',
    accent: '#8fafc4',
    route: '/houses/stark',
    cta: 'Enter Winterfell',
  },
  {
    id: 'the-wall',
    subtitle: "THE WALL · THE NIGHT'S WATCH",
    title: 'Shield of the Realms of Men',
    body: 'Seven hundred feet of solid ice and forgotten spells. Night gathers, and on the parapet of Castle Black the sworn brothers keep their vigil.',
    sigil: 'nights-watch',
    tintColor: 'rgba(110,175,220,0.30)',
    accent: '#8ec8eb',
    route: '/the-wall',
    cta: 'Ascend The Wall',
  },
  {
    id: 'beyond-the-wall',
    subtitle: 'BEYOND THE WALL · LANDS OF ALWAYS WINTER',
    title: 'The Long Night Approaches',
    body: 'Where the haunted forests vanish into white silence, ancient enemies stir beneath blue stars — unconcerned with who wears a southern crown.',
    sigil: 'star',
    tintColor: 'rgba(65,135,195,0.34)',
    accent: '#7ab8e8',
    route: '/the-wall',
    cta: 'Hold the Wall',
  },
  {
    id: 'riverlands-vale',
    subtitle: 'THE RIVERLANDS & THE VALE · RIVERRUN & THE EYRIE',
    title: 'Crossroads & Sky Towers',
    body: 'From the blood-soaked fords of the Trident to the seven white spires of the Eyrie — Family, Duty, and Honor tested by every war.',
    sigil: 'arryn',
    tintColor: 'rgba(108,156,196,0.25)',
    accent: '#6c9cc4',
    route: '/map',
    cta: 'Inspect the Realm Map',
  },
  {
    id: 'westerlands',
    subtitle: 'THE WESTERLANDS · CASTERLY ROCK',
    title: 'Gold & The Golden Lion',
    body: 'Carved from a mountain above the Sunset Sea. Every fortress in Westeros measures its treasury against the vaults of House Lannister.',
    sigil: 'lannister',
    tintColor: 'rgba(212,168,75,0.28)',
    accent: '#d4a84b',
    route: '/houses/lannister',
    cta: 'Enter Casterly Rock',
  },
  {
    id: 'reach-stormlands',
    subtitle: "THE REACH & STORMLANDS · HIGHGARDEN & STORM'S END",
    title: 'Roses & Tempests',
    body: 'The golden roses of Highgarden feed the realm, while Storm’s End defies the sea god’s fury atop the cliffs of Shipbreaker Bay.',
    sigil: 'tyrell',
    tintColor: 'rgba(90,158,72,0.25)',
    accent: '#7ab648',
    route: '/houses/tyrell',
    cta: 'Visit Highgarden',
  },
  {
    id: 'iron-islands',
    subtitle: 'THE IRON ISLANDS · PYKE',
    title: 'What Is Dead May Never Die',
    body: 'Swaying bridges above black waves. The ironborn pay the iron price and answer no king save the Drowned God beneath the sea.',
    sigil: 'greyjoy',
    tintColor: 'rgba(112,130,145,0.28)',
    accent: '#b8a040',
    route: '/houses/greyjoy',
    cta: 'Sail to Pyke',
  },
  {
    id: 'dorne',
    subtitle: 'DORNE · SUNSPEAR',
    title: 'Unbowed, Unbent, Unbroken',
    body: 'The red sands that swallowed dragons. Guided by Nymeria’s legacy, Dorne alone defied Aegon’s Conquest and joined the realm on its own terms.',
    sigil: 'martell',
    tintColor: 'rgba(212,106,44,0.30)',
    accent: '#d46a2c',
    route: '/houses/martell',
    cta: 'Enter Sunspear',
  },
  {
    id: 'kings-landing',
    subtitle: "THE CROWNLANDS · KING'S LANDING",
    title: 'Where Crowns Are Won',
    body: 'The capital that swallows kings whole. Gold, wildfire, and whispers perfume the Red Keep; every smile conceals a dagger.',
    sigil: 'crown',
    tintColor: 'rgba(196,120,42,0.28)',
    accent: '#e0a448',
    route: '/kings-landing',
    cta: "Enter King's Landing",
  },
  {
    id: 'dragonstone-essos',
    subtitle: 'DRAGONSTONE & ESSOS · ACROSS THE NARROW SEA',
    title: 'Fire and Blood',
    body: 'From the obsidian cliffs of Dragonstone to Braavos, Pentos, and Meereen — the last echoes of Old Valyria awaken in dragonflame.',
    sigil: 'targaryen',
    tintColor: 'rgba(192,42,42,0.34)',
    accent: '#d93829',
    route: '/dragons',
    cta: 'Explore the Dragons',
  },
  {
    id: 'iron-throne',
    subtitle: 'THE IRON THRONE · FORGED IN CONQUEST',
    title: 'Win — Or Die',
    body: 'A thousand blades surrendered by Aegon’s enemies, fused by Balerion’s black fire into the deadliest seat in the known world.',
    sigil: 'swords',
    tintColor: 'rgba(165,29,29,0.30)',
    accent: '#e8c97a',
    route: '/iron-throne',
    cta: 'Approach the Throne',
  },
]

function drawCover(ctx, img, cw, ch) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return
  const scale = Math.max(cw / iw, ch / ih)
  const dw = iw * scale
  const dh = ih * scale
  const dx = (cw - dw) * 0.5
  const dy = (ch - dh) * 0.5
  ctx.drawImage(img, dx, dy, dw, dh)
}

function findNearestLoaded(frames, index) {
  if (frames[index]) return frames[index]
  for (let d = 1; d < TOTAL_FRAMES; d++) {
    if (index - d >= 0 && frames[index - d]) return frames[index - d]
    if (index + d < TOTAL_FRAMES && frames[index + d]) return frames[index + d]
  }
  return null
}

const Hero = () => {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const progressRef = useRef(null)
  const vignetteRef = useRef(null)
  const runeBarRef = useRef(null)
  const contentRef = useRef(null)

  const framesRef = useRef(new Array(TOTAL_FRAMES).fill(null))
  const targetProgressRef = useRef(0)
  const smoothProgressRef = useRef(0)
  const lastDrawnFrameRef = useRef(-1)
  const dirtyRef = useRef(true)
  const activeRef = useRef(0)

  const [activeChapter, setActiveChapter] = useState(0)
  const [firstFrameReady, setFirstFrameReady] = useState(false)
  const { navigateRealm, chronicle } = useRealm()

  const reduced = chronicle.settings.reducedMotion || chronicle.settings.animations === 'low'

  // Progressive 2-stage frame sequence preloader (instant cover -> full 240 frames)
  useEffect(() => {
    let cancelled = false
    const frames = framesRef.current

    const loadFrame = (idx) =>
      new Promise((resolve) => {
        if (cancelled || frames[idx]) {
          resolve()
          return
        }
        const img = new Image()
        img.decoding = 'async'
        img.src = getFrameUrl(idx)
        const finish = () => {
          if (cancelled) return resolve()
          frames[idx] = img
          dirtyRef.current = true
          if (idx === 0) setFirstFrameReady(true)
          resolve()
        }
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(finish).catch(finish)
          } else {
            finish()
          }
        }
        img.onerror = () => resolve()
      })

    const runQueue = async () => {
      // 1. Frame 0 immediately so Hero paints instantly
      await loadFrame(0)
      if (cancelled) return

      // Connection-aware fallback: saveData / 2G stays on crisp static poster Frame 0
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection
      if (conn && (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g')) {
        return
      }

      // 2. Coarse stride pass (every 6th frame = 20 frames) for instant full-timeline scrubbing
      const coarse = []
      for (let i = 6; i < TOTAL_FRAMES; i += 6) coarse.push(i)
      coarse.push(TOTAL_FRAMES - 1)

      const runBatched = async (list, concurrency) => {
        for (let i = 0; i < list.length; i += concurrency) {
          if (cancelled) return
          await Promise.all(list.slice(i, i + concurrency).map(loadFrame))
        }
      }

      await runBatched(coarse, 10)
      if (cancelled) return

      // 3. Fill all remaining frames for 100% frame-accurate smoothness
      const coarseSet = new Set([0, ...coarse])
      const rest = []
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        if (!coarseSet.has(i)) rest.push(i)
      }
      await runBatched(rest, 12)
    }

    runQueue()
    return () => {
      cancelled = true
    }
  }, [])

  // Resize canvas crisply + GSAP ScrollTrigger playbar loop with sub-frame blending
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx2d = canvas.getContext('2d', { alpha: false })
    if (!ctx2d) return

    let cw = 0
    let ch = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cw = Math.max(1, Math.floor(window.innerWidth * dpr))
      ch = Math.max(1, Math.floor(window.innerHeight * dpr))
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
        dirtyRef.current = true
      }
    }
    resize()
    window.addEventListener('resize', resize)

    const gsapCtx = gsap.context(() => {
      if (runeBarRef.current) {
        const ticks = runeBarRef.current.querySelectorAll('.rune-tick')
        gsap.fromTo(
          ticks,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 0.75, stagger: 0.012, duration: 0.6, ease: 'power3.out' }
        )
      }

      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          targetProgressRef.current = self.progress
        },
      })
    }, containerRef)

    let lastTime = performance.now()

    const tick = () => {
      if (document.hidden) {
        lastTime = performance.now()
        return
      }
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // Exponentially smooth scroll playhead (butter-smooth forward & reverse)
      const target = targetProgressRef.current
      const alpha = reduced ? 1 : 1 - Math.exp(-9.5 * dt)
      const smooth = smoothProgressRef.current + (target - smoothProgressRef.current) * alpha
      smoothProgressRef.current = Math.abs(target - smooth) < 0.00008 ? target : smooth

      // Update progress bar
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${smooth})`
      }

      // Vignette breath
      if (vignetteRef.current) {
        vignetteRef.current.style.opacity = String(0.6 + Math.sin(smooth * Math.PI) * 0.16)
      }

      // Chapter sync
      const idx = Math.min(CHAPTERS.length - 1, Math.floor(smooth * CHAPTERS.length))
      if (idx !== activeRef.current) {
        activeRef.current = idx
        setActiveChapter(idx)
      }

      // Exact floating-point playbar frame
      const exactFrame = smooth * (TOTAL_FRAMES - 1)
      if (!dirtyRef.current && Math.abs(exactFrame - lastDrawnFrameRef.current) < 0.003) {
        return
      }

      const frames = framesRef.current
      const idxA = Math.floor(exactFrame)
      const idxB = Math.min(TOTAL_FRAMES - 1, idxA + 1)
      const frac = exactFrame - idxA

      const imgA = findNearestLoaded(frames, idxA)
      if (!imgA) return

      ctx2d.globalAlpha = 1
      drawCover(ctx2d, imgA, cw, ch)

      // Sub-frame cross-fade blending for ultra-liquid scroll transitions
      const imgB = frames[idxB]
      if (!reduced && imgB && imgB !== imgA && frac > 0.01) {
        ctx2d.globalAlpha = frac
        drawCover(ctx2d, imgB, cw, ch)
        ctx2d.globalAlpha = 1
      }

      lastDrawnFrameRef.current = exactFrame
      dirtyRef.current = false
    }

    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
      gsapCtx.revert()
    }
  }, [reduced])

  // Smooth chapter text reveal
  useEffect(() => {
    if (!contentRef.current || reduced) return
    gsap.fromTo(
      contentRef.current.children,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power3.out', overwrite: 'auto' }
    )
  }, [activeChapter, reduced])

  const jumpToChapter = (index) => {
    const container = containerRef.current
    if (!container) return
    const scrollable = container.offsetHeight - window.innerHeight
    const targetY = container.offsetTop + (index / CHAPTERS.length) * scrollable + 10
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

  const scrollPastHero = () => {
    const el = document.getElementById('seven-kingdoms')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const chapter = CHAPTERS[activeChapter]

  return (
    <section ref={containerRef} className="got-container" aria-label="Cinematic Journey Through Westeros">
      <div className="got-sticky">
        <canvas
          ref={canvasRef}
          className={`got-video-canvas ${firstFrameReady ? 'is-ready' : ''}`}
          aria-hidden="true"
        />

        {/* Smooth cross-fading atmospheric chapter color grading */}
        <div
          className="got-chapter-tint"
          style={{ '--chapter-tint': chapter.tintColor }}
          aria-hidden="true"
        />
        <div ref={vignetteRef} className="got-vignette" />
        <div className="got-overlay" />

        {/* Corner ornaments */}
        {['tl', 'tr', 'bl', 'br'].map((pos) => (
          <div key={pos} className={`got-corner got-corner-${pos}`} aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 2 L2 20 M2 2 L20 2" stroke="#c9a84c" strokeWidth="1" strokeOpacity="0.5" />
              <path d="M2 2 L8 8" stroke="#c9a84c" strokeWidth="0.5" strokeOpacity="0.4" />
              <rect x="1" y="1" width="4" height="4" fill="none" stroke="#c9a84c" strokeWidth="0.5" strokeOpacity="0.6" />
            </svg>
          </div>
        ))}

        {/* Rune tick bar */}
        <div ref={runeBarRef} className="got-rune-bar" aria-hidden="true">
          {Array.from({ length: 72 }).map((_, i) => (
            <div key={i} className="rune-tick" />
          ))}
        </div>

        {/* Main Chapter Content */}
        <div ref={contentRef} className="got-content">
          <div className="got-sigil-wrap">
            <Sigil type={chapter.sigil} size={46} color={chapter.accent} />
          </div>
          <div className="got-divider">
            <div className="got-divider-line" />
            <div className="got-divider-diamond" style={{ background: chapter.accent }} />
            <div className="got-divider-line right" />
          </div>
          <span className="got-subtitle" style={{ color: chapter.accent }}>
            {chapter.subtitle}
          </span>
          <h1 className="got-title">{chapter.title}</h1>
          <p className="got-body">{chapter.body}</p>
          <div className="got-cta-row">
            <button type="button" className="got-cta-btn" onClick={scrollPastHero}>
              Begin the Journey
            </button>
            <button type="button" className="got-cta-ghost" onClick={() => navigateRealm(chapter.route)}>
              {chapter.cta}
            </button>
          </div>
        </div>

        {/* Right vertical chapter selector */}
        <div className="got-right-panel">
          <div className="got-chapter-label">
            {String(activeChapter + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')}
          </div>
          <div className="got-vert-line" />
          <div className="got-dots" role="tablist" aria-label="Westeros Hero Chapters">
            {CHAPTERS.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                className={`got-dot ${i === activeChapter ? 'active' : ''}`}
                onClick={() => jumpToChapter(i)}
                title={ch.title}
                aria-label={`Jump to chapter ${i + 1}: ${ch.title}`}
              />
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        <div className="got-scroll-hint" aria-hidden="true">
          <span>Scroll</span>
          <div className="arrow" />
        </div>

        {/* Progress bar */}
        <div className="got-progress-bar-wrap">
          <div ref={progressRef} className="got-progress-bar-fill" />
        </div>
      </div>
    </section>
  )
}

export default Hero
