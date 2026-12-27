// Original Procedural Web Audio API Sound Engine (No copyrighted audio clips)
// Also supports optional user-supplied audio files dropped into /public/audio/

import { loadSoundPrefs, saveSoundPrefs } from './gameStorage'

class WesterosAudioEngine {
  constructor() {
    this.ctx = null
    this.ambienceNodes = null
    this.ambienceActive = false
    const saved = typeof window !== 'undefined' ? loadSoundPrefs() : { sound: true, music: true, ambience: false, vo: true, captions: true, volume: 0.75, busVolumes: { music: 0.72, ambience: 0.55, sfx: 0.78, vo: 0.95 } }
    this.settings = {
      sound: saved.sound ?? true,
      music: saved.music ?? true,
      ambience: saved.ambience ?? false,
      vo: saved.vo ?? true,
      captions: saved.captions ?? true,
      uiSounds: true,
      volume: typeof saved.volume === 'number' ? saved.volume : 0.75,
      busVolumes: {
        music: 0.72,
        ambience: 0.55,
        sfx: 0.78,
        vo: 0.95,
        ...(saved.busVolumes || {}),
      },
    }
  }

  setVolume(vol) {
    const clamped = Math.max(0, Math.min(1, Number(vol)))
    this.settings.volume = clamped
    saveSoundPrefs({ volume: clamped })
    if (this.ambienceNodes?.master) {
      this.ambienceNodes.master.gain.value = 0.024 * clamped
    }
  }

  getVolume() {
    return typeof this.settings.volume === 'number' ? this.settings.volume : 0.75
  }

  vol(base) {
    return Math.max(0.0005, base * this.getVolume())
  }

  configure(settings) {
    this.settings = {
      ...this.settings,
      ...settings,
      busVolumes: settings.busVolumes
        ? { ...this.settings.busVolumes, ...settings.busVolumes }
        : this.settings.busVolumes,
    }
    if (
      typeof settings.sound === 'boolean' ||
      typeof settings.music === 'boolean' ||
      typeof settings.ambience === 'boolean' ||
      typeof settings.vo === 'boolean' ||
      typeof settings.captions === 'boolean' ||
      typeof settings.volume === 'number' ||
      settings.busVolumes
    ) {
      saveSoundPrefs({
        sound: this.settings.sound,
        music: this.settings.music,
        ambience: this.settings.ambience,
        vo: this.settings.vo,
        captions: this.settings.captions,
        volume: this.getVolume(),
        busVolumes: this.settings.busVolumes,
      })
    }
    if (!this.settings.sound || !this.settings.ambience) {
      this.stopAmbience()
    } else if (this.settings.sound && this.settings.ambience && !this.ambienceActive) {
      this.startAmbience()
    }
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  canPlayUi() {
    return this.settings.sound && this.settings.uiSounds && !document.hidden
  }

  // Subtle parchment/metal UI click
  playClick() {
    if (!this.canPlayUi()) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(340, now)
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.06)
    gain.gain.setValueAtTime(this.vol(0.05), now)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.07)
  }

  // Sword steel unsheathe / ring
  playSword() {
    if (!this.settings.sound || document.hidden) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Metallic overtone ring
    ;[880, 1420, 2190].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.45)
      gain.gain.setValueAtTime(this.vol(0.032 / (i + 1)), now)
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.45)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.48)
    })
  }

  // Parchment rustle / page transition whoosh
  playTransition() {
    if (!this.canPlayUi()) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const bufferSize = ctx.sampleRate * 0.25
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(600, now)
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.24)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.06, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
    noise.connect(filter).connect(gain).connect(ctx.destination)
    noise.start(now)
  }

  // Achievement gilded chord
  playAchievement() {
    if (!this.settings.sound || document.hidden) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [293.66, 369.99, 440, 587.33] // D major medieval fifths
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      const start = now + idx * 0.08
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.055, start + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.75)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.8)
    })
  }

  // Raven croak
  playRaven() {
    if (!this.settings.sound || document.hidden) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(520, now)
    osc.frequency.linearRampToValueAtTime(340, now + 0.12)
    osc.frequency.linearRampToValueAtTime(270, now + 0.22)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(650, now)
    gain.gain.setValueAtTime(0.045, now)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.24)
    osc.connect(filter).connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.25)
  }

  // Fire burst (Dracarys)
  playFire() {
    if (!this.settings.sound || document.hidden) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const bufferSize = ctx.sampleRate * 0.9
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(900, now)
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.85)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.005, now)
    gain.gain.linearRampToValueAtTime(this.vol(0.11), now + 0.14)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88)
    noise.connect(filter).connect(gain).connect(ctx.destination)
    noise.start(now)
  }

  // Deep tolling bell (Red Wedding / Siege)
  playBell() {
    if (!this.settings.sound || document.hidden) return
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    ;[146.83, 293.66, 352, 587.33].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)
      gain.gain.setValueAtTime(0.075 / (i + 1), now)
      gain.gain.exponentialRampToValueAtTime(0.0004, now + 2.2)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 2.25)
    })
  }

  // Subtle low castle wind & hearth drone
  startAmbience() {
    if (!this.settings.sound || !this.settings.ambience || this.ambienceActive) return
    const ctx = this.ensureContext()
    if (!ctx) return
    try {
      const osc1 = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      const master = ctx.createGain()
      const filter = ctx.createBiquadFilter()

      osc1.type = 'sine'
      osc1.frequency.value = 55 // Low A1 drone
      osc2.type = 'triangle'
      osc2.frequency.value = 82.41 // E2 fifth

      filter.type = 'lowpass'
      filter.frequency.value = 180

      lfo.type = 'sine'
      lfo.frequency.value = 0.14
      lfoGain.gain.value = 0.01

      master.gain.value = 0.022

      lfo.connect(lfoGain).connect(master.gain)
      osc1.connect(filter)
      osc2.connect(filter)
      filter.connect(master).connect(ctx.destination)

      osc1.start()
      osc2.start()
      lfo.start()

      this.ambienceNodes = { osc1, osc2, lfo, master }
      this.ambienceActive = true
    } catch {
      this.ambienceActive = false
    }
  }

  stopAmbience() {
    if (!this.ambienceNodes) return
    try {
      this.ambienceNodes.osc1.stop()
      this.ambienceNodes.osc2.stop()
      this.ambienceNodes.lfo.stop()
    } catch {
      // ignore already stopped
    }
    this.ambienceNodes = null
    this.ambienceActive = false
  }
}

export const soundEngine = new WesterosAudioEngine()
