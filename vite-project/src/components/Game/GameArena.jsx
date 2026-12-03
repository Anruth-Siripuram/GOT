import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Maximize2, Minimize2, Pause, Play, RotateCcw, Smartphone, Volume2, VolumeX, Music } from 'lucide-react'
import { useRealm } from '../../systems/RealmContext'
import { soundEngine } from '../../systems/sound'
import Sigil from '../Sigil/Sigil'
import './GameArena.css'

export default function GameArena({
  game,
  score = null,
  bestScore = null,
  statusBadge = null,
  paused = false,
  canPause = false,
  onTogglePause,
  onRestart,
  children,
}) {
  const arenaRef = useRef(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [volume, setVolume] = useState(() => soundEngine.getVolume())
  const [showSoundMenu, setShowSoundMenu] = useState(false)
  const [dismissRotate, setDismissRotate] = useState(false)
  const [isNarrowPortrait, setIsNarrowPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 520 && window.innerHeight > window.innerWidth : false
  )

  const { chronicle, updateSettings, navigateRealm } = useRealm()

  const fullscreenSupported =
    typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled)

  useEffect(() => {
    const checkOrient = () => {
      setIsNarrowPortrait(window.innerWidth < 520 && window.innerHeight > window.innerWidth)
    }
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement))
    }
    window.addEventListener('resize', checkOrient)
    window.addEventListener('orientationchange', checkOrient)
    document.addEventListener('fullscreenchange', onFsChange)
    document.addEventListener('webkitfullscreenchange', onFsChange)
    return () => {
      window.removeEventListener('resize', checkOrient)
      window.removeEventListener('orientationchange', checkOrient)
      document.removeEventListener('fullscreenchange', onFsChange)
      document.removeEventListener('webkitfullscreenchange', onFsChange)
    }
  }, [])

  // Global ESC key toggles Pause while inside a pausable game
  useEffect(() => {
    if (!canPause || !onTogglePause) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onTogglePause()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canPause, onTogglePause])

  const toggleFullscreen = async () => {
    const el = arenaRef.current
    if (!el || !fullscreenSupported) return
    soundEngine.playClick()
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen()
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
      } else {
        if (document.exitFullscreen) await document.exitFullscreen()
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen()
      }
    } catch {
      // Gracefully ignore fullscreen denial
    }
  }

  const exitGame = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
    soundEngine.playTransition()
    navigateRealm('/games')
  }

  const toggleSound = () => {
    const next = !chronicle.settings.sound
    updateSettings({ sound: next })
    if (next) soundEngine.playClick()
  }

  const toggleMusic = () => {
    const next = !chronicle.settings.ambience
    updateSettings({ sound: true, ambience: next })
    soundEngine.playClick()
  }

  const handleVolumeChange = (val) => {
    const v = Number(val)
    setVolume(v)
    soundEngine.setVolume(v)
    if (v > 0 && !chronicle.settings.sound) {
      updateSettings({ sound: true })
    }
  }

  return (
    <div
      ref={arenaRef}
      className={`game-arena-shell ${isFullscreen ? 'is-fullscreen' : ''}`}
      style={{ '--arena-accent': game.accent || '#c9a84c', background: game.bg }}
    >
      {/* Compact Westerosi Game Chamber Header HUD */}
      <header className="game-hud-bar" role="banner">
        <div className="game-hud-left">
          <button
            type="button"
            className="game-hud-exit"
            onClick={exitGame}
            aria-label="Exit game and return to Games of Westeros"
          >
            <ArrowLeft size={16} />
            <span className="game-hud-exit-label">EXIT GAME</span>
          </button>

          <div className="game-hud-identity">
            <Sigil type={game.sigil || 'crown'} size={28} color={game.accent || 'var(--gold)'} />
            <div className="game-hud-title-wrap">
              <h1 className="game-hud-title">{game.title}</h1>
              <span className="game-hud-mode">{game.mode}</span>
            </div>
          </div>
        </div>

        <div className="game-hud-center" aria-live="polite">
          {statusBadge && <span className="game-hud-pill game-hud-pill--status">{statusBadge}</span>}
          {score !== null && (
            <span className="game-hud-pill">
              <span className="game-hud-pill-k">SCORE</span>
              <strong className="game-hud-pill-v">{score}</strong>
            </span>
          )}
          {bestScore !== null && bestScore > 0 && (
            <span className="game-hud-pill game-hud-pill--best">
              <span className="game-hud-pill-k">BEST</span>
              <strong className="game-hud-pill-v">{bestScore}</strong>
            </span>
          )}
        </div>

        <div className="game-hud-right">
          {canPause && onTogglePause && (
            <button
              type="button"
              className={`game-hud-btn ${paused ? 'is-active' : ''}`}
              onClick={() => {
                soundEngine.playClick()
                onTogglePause()
              }}
              aria-label={paused ? 'Resume game' : 'Pause game'}
              title="Pause / Resume (ESC)"
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
              <span className="game-hud-btn-label">{paused ? 'RESUME' : 'PAUSE'}</span>
            </button>
          )}

          <div className="game-hud-sound-wrap">
            <button
              type="button"
              className={`game-hud-btn ${chronicle.settings.sound ? 'is-lit' : ''}`}
              onClick={() => setShowSoundMenu((s) => !s)}
              aria-label="Audio and effects settings"
              aria-expanded={showSoundMenu}
              title="Sound & Volume"
            >
              {chronicle.settings.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {showSoundMenu && (
              <div className="game-hud-sound-popover" onClick={(e) => e.stopPropagation()}>
                <div className="game-sound-row">
                  <button type="button" className={`filter-pill ${chronicle.settings.sound ? 'active' : ''}`} onClick={toggleSound}>
                    {chronicle.settings.sound ? 'SFX ON' : 'SFX OFF'}
                  </button>
                  <button type="button" className={`filter-pill ${chronicle.settings.ambience ? 'active' : ''}`} onClick={toggleMusic}>
                    <Music size={12} style={{ marginRight: 4 }} />
                    {chronicle.settings.ambience ? 'MUSIC ON' : 'MUSIC OFF'}
                  </button>
                </div>
                <label className="game-volume-label">
                  <span>VOLUME {Math.round(volume * 100)}%</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => handleVolumeChange(e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {fullscreenSupported && (
            <button
              type="button"
              className={`game-hud-btn ${isFullscreen ? 'is-active' : ''}`}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          )}
        </div>
      </header>

      {/* Optional Non-Blocking Landscape Recommendation for Wide Battlefield Games */}
      {game.preferLandscape && isNarrowPortrait && !dismissRotate && (
        <div className="game-rotate-banner" role="status">
          <div className="game-rotate-copy">
            <Smartphone size={15} className="game-rotate-icon" />
            <span>
              <strong>THE BATTLE DEMANDS A WIDER FIELD</strong> — Rotate your device for a wider battlefield, or play in portrait below.
            </span>
          </div>
          <button
            type="button"
            className="game-rotate-dismiss"
            onClick={() => setDismissRotate(true)}
            aria-label="Dismiss rotate suggestion"
          >
            OK
          </button>
        </div>
      )}

      {/* Main Playable Chamber */}
      <div className="game-arena-stage" onClick={() => showSoundMenu && setShowSoundMenu(false)}>
        {children}
      </div>

      {/* Royal Pause Overlay */}
      {paused && (
        <div className="game-pause-backdrop" role="dialog" aria-modal="true" aria-label="Game Paused">
          <div className="game-pause-panel">
            <Sigil type={game.sigil || 'crown'} size={54} color={game.accent || 'var(--gold)'} />
            <p className="game-pause-eyebrow">THE BATTLE IS HELD</p>
            <h2 className="game-pause-title">PAUSED</h2>
            <p className="game-pause-sub">{game.title} — {game.mode}</p>
            <div className="game-pause-actions">
              <button
                type="button"
                className="btn-forged"
                onClick={() => {
                  soundEngine.playClick()
                  onTogglePause?.()
                }}
              >
                <Play size={15} /> RESUME GAME
              </button>
              {onRestart && (
                <button
                  type="button"
                  className="btn-oath"
                  onClick={() => {
                    soundEngine.playSword()
                    onRestart()
                  }}
                >
                  <RotateCcw size={15} /> RESTART
                </button>
              )}
              <button type="button" className="btn-blood" onClick={exitGame}>
                <ArrowLeft size={15} /> EXIT TO GAMES
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
