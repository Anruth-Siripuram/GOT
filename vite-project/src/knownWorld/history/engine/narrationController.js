// Runtime Voice-Over Narration Controller for Historical Time Machine (FR-B-020..043)
// Purpose: Plays pre-recorded VO audio via soundMixer's VO bus with automatic ducking,
// falls back seamlessly to window.speechSynthesis with emotion-mapped rate/pitch (FR-B-030),
// or timed captions-only mode when speechSynthesis is unavailable (FR-B-031) — never blocking timelapse.
// Tier: all. Dependencies: narrationScripts.js, audioManifest.js, soundMixer.js.

import { getNarrationScript, normalizeEmotion } from '../narration/narrationScripts.js'
import { AUDIO_MANIFEST } from '../../../systems/audioManifest.js'
import { soundMixer } from '../../../systems/soundMixer.js'

// Exact SRS Section 5 B-4 emotion -> speechSynthesis rate/pitch table (FR-B-030)
export const SPEECH_EMOTION_MAP = {
  grave: { rate: 0.85, pitch: 0.8 },
  solemn: { rate: 0.8, pitch: 0.85 },
  foreboding: { rate: 0.8, pitch: 0.7 },
  urgent: { rate: 1.05, pitch: 0.95 },
  mournful: { rate: 0.78, pitch: 0.75 },
  triumphant: { rate: 0.95, pitch: 1.05 },
  wry: { rate: 0.95, pitch: 0.95 },
  awe: { rate: 0.82, pitch: 0.9 },
  cold: { rate: 0.9, pitch: 0.7 },
  warm: { rate: 0.92, pitch: 1.0 },
}

const PRELOAD_BUDGET_BYTES = 2 * 1024 * 1024 // FR-B-024 (2 MB max)

function clampVoRate(speed) {
  // FR-B-022: Timelapse speed (0.5/1/2) changes VO rate only within 0.9x - 1.1x without pitch shift
  if (speed <= 0.6) return 0.9
  if (speed >= 1.5) return 1.1
  return Math.max(0.9, Math.min(1.1, Number(speed) || 1.0))
}

function pickDeepEnglishVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null
  try {
    const voices = window.speechSynthesis.getVoices() || []
    const en = voices.filter((v) => /^en/i.test(v.lang || ''))
    if (!en.length) return voices[0] || null
    const preferred = en.find((v) => /male|deep|daniel|george|david|alex|arthur|brian/i.test(v.name || ''))
    return preferred || en[0]
  } catch {
    return null
  }
}

export function createNarrationController() {
  const listeners = new Set()
  let voManifest = null
  let voManifestLoaded = false
  let preloadCache = new Map() // eventId -> { bytes, urls }

  let state = {
    status: 'idle', // idle | loading | playing | paused | ended | error
    eventId: null,
    lineIndex: -1,
    lines: [],
    currentText: '',
    currentEmotion: 'grave',
    rate: 1.0,
    voEnabled: true,
    captionsEnabled: true,
    backend: 'none', // audio | speech | captions-only | none
    fullCaptionForced: false,
  }

  let runToken = 0
  let pauseTimer = null
  let maxSecTimer = null
  let activeAudio = null
  let activeAudioSource = null
  let activeSpeech = null

  function emit() {
    const snap = getState()
    listeners.forEach((fn) => {
      try {
        fn(snap)
      } catch (err) {
        console.warn('[vo] listener error:', err)
      }
    })
  }

  async function ensureManifest() {
    if (voManifestLoaded || typeof fetch === 'undefined') return voManifest
    voManifestLoaded = true
    try {
      const res = await fetch(AUDIO_MANIFEST.voManifestUrl)
      if (res.ok) {
        voManifest = await res.json()
      }
    } catch (err) {
      console.warn('[vo] Could not load VO manifest, using speech/caption fallback:', err?.message || err)
    }
    return voManifest
  }

  function clearTimersAndMedia() {
    if (pauseTimer) {
      clearTimeout(pauseTimer)
      pauseTimer = null
    }
    if (maxSecTimer) {
      clearTimeout(maxSecTimer)
      maxSecTimer = null
    }
    if (activeAudio) {
      try {
        activeAudio.onended = null
        activeAudio.onerror = null
        activeAudio.pause()
        activeAudio.src = ''
      } catch {
        // ignore
      }
      activeAudio = null
    }
    if (activeAudioSource) {
      try {
        activeAudioSource.disconnect()
      } catch {
        // ignore
      }
      activeAudioSource = null
    }
    if (activeSpeech && typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }
      activeSpeech = null
    }
    soundMixer.setVoActive(false)
  }

  function finishScene(token, forced = false) {
    if (token !== runToken) return
    clearTimersAndMedia()
    state = {
      ...state,
      status: 'ended',
      fullCaptionForced: forced,
      currentText: forced ? state.lines.map((l) => l.text).join(' ') : state.currentText,
    }
    emit()
  }

  function scheduleNextLine(token, nextIdx, pauseMs) {
    if (token !== runToken) return
    if (nextIdx >= state.lines.length) {
      finishScene(token, false)
      return
    }
    pauseTimer = setTimeout(() => {
      pauseTimer = null
      if (token !== runToken || state.status === 'paused') return
      playLineAt(token, nextIdx)
    }, Math.max(0, Number(pauseMs) || 0))
  }

  function playLineWithCaptionsOnly(token, idx) {
    const line = state.lines[idx]
    const words = line.text.trim().split(/\s+/).filter(Boolean).length
    const durMs = Math.max(1800, Math.round((words / (2.45 * state.rate)) * 1000))
    state = { ...state, status: 'playing', backend: 'captions-only' }
    emit()
    pauseTimer = setTimeout(() => {
      pauseTimer = null
      scheduleNextLine(token, idx + 1, line.pauseAfterMs)
    }, durMs)
  }

  function playLineWithSpeech(token, idx) {
    const line = state.lines[idx]
    if (!state.voEnabled || typeof window === 'undefined' || !window.speechSynthesis) {
      playLineWithCaptionsOnly(token, idx)
      return
    }
    try {
      window.speechSynthesis.cancel()
      const emo = normalizeEmotion(line.emotion)
      const map = SPEECH_EMOTION_MAP[emo] || SPEECH_EMOTION_MAP.grave
      const voice = pickDeepEnglishVoice()
      // If browser exposes zero speech voices (e.g. headless/no-TTS environment), use timed captions cleanly
      if (!voice && (window.speechSynthesis.getVoices?.() || []).length === 0) {
        playLineWithCaptionsOnly(token, idx)
        return
      }
      const utter = new SpeechSynthesisUtterance(line.text)
      if (voice) utter.voice = voice
      utter.lang = voice?.lang || 'en-US'
      utter.rate = Math.max(0.65, Math.min(1.25, map.rate * state.rate))
      utter.pitch = map.pitch
      utter.volume = Math.max(0, Math.min(1, soundMixer.busVolumes.vo ?? 0.95))

      activeSpeech = utter
      soundMixer.setVoActive(true)
      state = { ...state, status: 'playing', backend: 'speech' }
      emit()

      let settled = false
      const spokenStartMs = performance.now()
      const words = line.text.trim().split(/\s+/).filter(Boolean).length
      const safetyMs = Math.max(4500, Math.round((words / 1.5) * 1000) + 2500)
      const safetyTimer = setTimeout(() => {
        if (!settled && token === runToken) {
          settled = true
          soundMixer.setVoActive(false)
          scheduleNextLine(token, idx + 1, line.pauseAfterMs)
        }
      }, safetyMs)

      utter.onend = () => {
        clearTimeout(safetyTimer)
        if (settled || token !== runToken) return
        settled = true
        activeSpeech = null
        soundMixer.setVoActive(false)
        // Guard against silent instant-end speech bugs in browsers without audio hardware
        if (performance.now() - spokenStartMs < 350) {
          playLineWithCaptionsOnly(token, idx)
          return
        }
        scheduleNextLine(token, idx + 1, line.pauseAfterMs)
      }
      utter.onerror = () => {
        clearTimeout(safetyTimer)
        if (settled || token !== runToken) return
        settled = true
        activeSpeech = null
        soundMixer.setVoActive(false)
        playLineWithCaptionsOnly(token, idx)
      }

      window.speechSynthesis.speak(utter)
    } catch (err) {
      console.warn('[vo] speechSynthesis fallback failed:', err)
      playLineWithCaptionsOnly(token, idx)
    }
  }

  function playLineAt(token, idx) {
    if (token !== runToken) return
    const line = state.lines[idx]
    if (!line) {
      finishScene(token, false)
      return
    }

    const emo = normalizeEmotion(line.emotion)
    state = {
      ...state,
      lineIndex: idx,
      currentText: line.text,
      currentEmotion: emo,
      fullCaptionForced: false,
    }
    emit()

    const manifestEntry = voManifest?.[state.eventId]
    const hasRecordedAudio = Boolean(state.voEnabled && manifestEntry?.generated && manifestEntry?.lines?.[idx])

    if (!hasRecordedAudio) {
      playLineWithSpeech(token, idx)
      return
    }

    try {
      const src = AUDIO_MANIFEST.getVoLineSrc(state.eventId, idx)
      const audio = new Audio()
      audio.crossOrigin = 'anonymous'
      audio.src = src
      audio.playbackRate = state.rate
      if ('preservesPitch' in audio) audio.preservesPitch = true
      if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true
      if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true

      const voBus = soundMixer.getVoBusNode()
      const ctx = soundMixer.ensureGraph()
      if (ctx && voBus) {
        activeAudioSource = ctx.createMediaElementSource(audio)
        activeAudioSource.connect(voBus)
      }

      activeAudio = audio
      soundMixer.setVoActive(true)
      state = { ...state, status: 'playing', backend: 'audio' }
      emit()

      audio.onended = () => {
        if (token !== runToken) return
        soundMixer.setVoActive(false)
        scheduleNextLine(token, idx + 1, line.pauseAfterMs)
      }
      audio.onerror = () => {
        if (token !== runToken) return
        soundMixer.setVoActive(false)
        playLineWithSpeech(token, idx)
      }
      audio.play().catch(() => {
        if (token !== runToken) return
        soundMixer.setVoActive(false)
        playLineWithSpeech(token, idx)
      })
    } catch (err) {
      console.warn('[vo] Pre-recorded audio failed, falling back to speechSynthesis:', err)
      playLineWithSpeech(token, idx)
    }
  }

  async function play(eventId, { startLineIndex = 0 } = {}) {
    runToken += 1
    const token = runToken
    clearTimersAndMedia()

    const script = getNarrationScript(eventId)
    if (!script || !script.lines?.length) {
      state = { ...state, status: 'idle', eventId, lines: [], lineIndex: -1, currentText: '' }
      emit()
      return
    }

    state = {
      ...state,
      status: 'loading',
      eventId,
      lines: script.lines,
      lineIndex: Math.max(0, Math.min(script.lines.length - 1, startLineIndex)),
      currentText: script.lines[startLineIndex]?.text || '',
      currentEmotion: normalizeEmotion(script.lines[startLineIndex]?.emotion),
      fullCaptionForced: false,
    }
    emit()

    await ensureManifest()
    if (token !== runToken) return

    // FR-B-023: Enforce maxSeconds cap so VO never blocks or outlasts a scene
    const maxMs = Math.min(45000, Math.max(8000, (script.maxSeconds || 45) * 1000))
    maxSecTimer = setTimeout(() => {
      finishScene(token, true)
    }, maxMs)

    if (script.captionsOnly) {
      playLineWithCaptionsOnly(token, state.lineIndex)
    } else {
      playLineAt(token, state.lineIndex)
    }
  }

  // FR-B-021: Cancel on pause; do not resume mid-line
  function pause() {
    if (state.status !== 'playing' && state.status !== 'loading') return
    runToken += 1
    clearTimersAndMedia()
    state = { ...state, status: 'paused' }
    emit()
  }

  function resume() {
    if (state.status !== 'paused' || !state.eventId) return
    const nextIdx = Math.min(state.lines.length - 1, Math.max(0, state.lineIndex))
    play(state.eventId, { startLineIndex: nextIdx })
  }

  function skip() {
    if (!state.eventId || !state.lines.length) return
    const nextIdx = state.lineIndex + 1
    if (nextIdx >= state.lines.length) {
      stop()
      return
    }
    play(state.eventId, { startLineIndex: nextIdx })
  }

  function seekLine(index) {
    if (!state.eventId || !state.lines.length) return
    const clamped = Math.max(0, Math.min(state.lines.length - 1, Number(index) || 0))
    play(state.eventId, { startLineIndex: clamped })
  }

  function stop() {
    runToken += 1
    clearTimersAndMedia()
    state = {
      ...state,
      status: 'idle',
      lineIndex: -1,
      currentText: '',
      fullCaptionForced: false,
    }
    emit()
  }

  function setRate(speed) {
    const next = clampVoRate(speed)
    state = { ...state, rate: next }
    if (activeAudio) {
      try {
        activeAudio.playbackRate = next
      } catch {
        // ignore
      }
    }
    emit()
  }

  function setEnabled({ vo, captions } = {}) {
    if (typeof vo === 'boolean') state = { ...state, voEnabled: vo }
    if (typeof captions === 'boolean') state = { ...state, captionsEnabled: captions }
    if (vo === false && (state.status === 'playing' || activeSpeech || activeAudio)) {
      // Stop spoken audio cleanly while preserving captions if enabled
      clearTimersAndMedia()
    }
    emit()
  }

  // FR-B-024: Preload 1 scene ahead within 2 MB cap
  async function preloadNext(nextEventId) {
    if (!nextEventId || preloadCache.has(nextEventId) || typeof fetch === 'undefined') return
    await ensureManifest()
    const entry = voManifest?.[nextEventId]
    if (!entry?.generated || !entry.lines?.length) return

    // Evict older preloads to stay strictly within 2 MB budget
    let totalBytes = 0
    for (const v of preloadCache.values()) totalBytes += v.bytes
    if (totalBytes > PRELOAD_BUDGET_BYTES * 0.6) {
      preloadCache.clear()
    }

    let loadedBytes = 0
    const urls = []
    for (let i = 0; i < entry.lines.length; i++) {
      if (loadedBytes > PRELOAD_BUDGET_BYTES) break
      const url = AUDIO_MANIFEST.getVoLineSrc(nextEventId, i)
      try {
        const res = await fetch(url)
        if (res.ok) {
          const buf = await res.arrayBuffer()
          loadedBytes += buf.byteLength
          urls.push(url)
        }
      } catch {
        break
      }
    }
    preloadCache.set(nextEventId, { bytes: loadedBytes, urls })
  }

  function getState() {
    return { ...state }
  }

  function subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  function dispose() {
    stop()
    listeners.clear()
    preloadCache.clear()
  }

  return {
    play,
    pause,
    resume,
    skip,
    seekLine,
    stop,
    setRate,
    setEnabled,
    preloadNext,
    getState,
    subscribe,
    dispose,
  }
}
