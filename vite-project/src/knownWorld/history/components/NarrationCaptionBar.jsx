// Accessible Voice-Over Caption Bar, Interactive Transcript Drawer & Explore-Mode Narrate Trigger
// Implements FR-B-025, FR-B-026, FR-B-043, NFR-A-001, NFR-A-003.

import { Volume2, VolumeX, SkipForward, FileText, X, Play } from 'lucide-react'

export default function NarrationCaptionBar({
  narrationState,
  historyState,
  captionsEnabled = true,
  voEnabled = true,
  transcriptOpen = false,
  hudMode = 'cinematic',
  isMobile = false,
  onToggleTranscript,
  onSkipLine,
  onSeekLine,
  onNarrateNow,
  onToggleVo,
}) {
  if (!historyState?.active || !historyState?.currentEvent) return null
  if (hudMode === 'clean' && !captionsEnabled) return null

  const status = narrationState?.status || 'idle'
  const lines = narrationState?.lines || []
  const currentIdx = narrationState?.lineIndex ?? -1
  const currentText = narrationState?.currentText || ''
  const isExplore = historyState.mode === 'explore'
  const isPlaying = status === 'playing' || status === 'loading'

  const showCaption = Boolean(captionsEnabled && currentText && (isPlaying || status === 'ended' || status === 'paused'))

  return (
    <>
      {/* Interactive Scene Transcript Panel (FR-B-026) — clicking any line seeks directly to it */}
      {transcriptOpen && lines.length > 0 && (
        <aside
          className={`kw-vo-transcript ${isMobile ? 'kw-vo-transcript--mobile' : ''}`}
          data-testid="kw-vo-transcript"
          aria-label="Scene Narration Transcript"
        >
          <div className="kw-vo-transcript-head">
            <span>CHRONICLER TRANSCRIPT ({lines.length} LINES)</span>
            <button
              type="button"
              className="kw-hist-icon-btn"
              onClick={() => onToggleTranscript?.(false)}
              aria-label="Close Transcript"
            >
              <X size={14} />
            </button>
          </div>
          <div className="kw-vo-transcript-list">
            {lines.map((line, idx) => (
              <button
                key={`${historyState.currentEvent.id}-line-${idx}`}
                type="button"
                className={`kw-vo-transcript-line ${idx === currentIdx ? 'active' : ''}`}
                onClick={() => onSeekLine?.(idx)}
              >
                <span className="kw-vo-emo-tag">{line.emotion}</span>
                <span>{line.text}</span>
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Accessible Live Caption Bar (FR-B-025: role="status", aria-live="polite", >=16px, >=4.5:1 contrast) */}
      {(showCaption || (isExplore && hudMode !== 'clean')) && (
        <div
          className={`kw-vo-bar ${isMobile ? 'kw-vo-bar--mobile' : ''} ${hudMode === 'clean' ? 'kw-vo-bar--clean' : ''}`}
          data-testid="kw-vo-caption-bar"
        >
          {showCaption ? (
            <p className="kw-vo-caption-text" role="status" aria-live="polite">
              {currentText}
            </p>
          ) : (
            <button
              type="button"
              className="kw-vo-narrate-btn"
              data-testid="kw-vo-narrate-btn"
              onClick={onNarrateNow}
            >
              <Play size={13} /> Narrate Scene
            </button>
          )}

          {hudMode !== 'clean' && (
            <div className="kw-vo-actions">
              <button
                type="button"
                className={`kw-vo-mini-btn ${voEnabled ? 'active' : ''}`}
                onClick={onToggleVo}
                aria-label={voEnabled ? 'Mute Voice-Over' : 'Enable Voice-Over'}
                title={voEnabled ? 'Mute Voice-Over' : 'Enable Voice-Over'}
              >
                {voEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>

              {isPlaying && (
                <button
                  type="button"
                  className="kw-vo-mini-btn"
                  onClick={onSkipLine}
                  aria-label="Next narration line (N)"
                  title="Skip narration line (N)"
                >
                  <SkipForward size={14} />
                </button>
              )}

              {lines.length > 0 && (
                <button
                  type="button"
                  className={`kw-vo-mini-btn ${transcriptOpen ? 'active' : ''}`}
                  data-testid="kw-vo-transcript-btn"
                  onClick={() => onToggleTranscript?.(!transcriptOpen)}
                  aria-label="Toggle Narration Transcript (T)"
                  title="Scene Transcript (T)"
                >
                  <FileText size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}
