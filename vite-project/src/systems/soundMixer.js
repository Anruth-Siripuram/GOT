// 4-Bus Web Audio Mixer, Streaming Music Crossfader, Seamless Biome Ambience & Timelapse SFX
// Purpose: Implements SRS Feature Group A (FR-A-010..043, NFR-P-010..011, NFR-R-001).
// Tier: all (graceful silent fallback on autoplay block or Web Audio errors).
// Dependencies: sound.js (shared AudioContext), audioManifest.js.

import { soundEngine } from './sound'
import { getAmbienceForContext, getAudioAsset, getMusicForEra } from './audioManifest'

const MAX_SIMULTANEOUS_SFX = 6 // FR-A-031
const MUSIC_CROSSFADE_SEC = 2.5 // FR-A-012
const AMBIENCE_CROSSFADE_SEC = 1.5 // FR-A-021
const DUCK_IN_SEC = 0.3 // FR-A-041 (300 ms)
const DUCK_OUT_SEC = 0.8 // FR-A-041 (800 ms)

export const DEFAULT_BUS_VOLUMES = {
  music: 0.72,
  ambience: 0.55,
  sfx: 0.78,
  vo: 0.95,
}

class WesterosSoundMixer {
  constructor() {
    this.initialized = false
    this.userGestured = false
    this.masterGain = null
    this.limiter = null
    this.buses = { music: null, ambience: null, sfx: null, vo: null }
    this.busVolumes = { ...DEFAULT_BUS_VOLUMES }
    this.enabled = { sound: true, music: true, ambience: false, vo: true }
    this.voDuckingActive = false

    this.activeMusicId = null
    this.activeMusicSlot = null // { el, source, gain }
    this.pendingMusicId = null

    this.activeAmbienceId = null
    this.activeAmbienceSlot = null
    this.pendingAmbienceId = null

    this.activeSfxVoices = 0
  }

  markUserGesture() {
    this.userGestured = true
    this.ensureGraph()
    if (this.pendingMusicId && this.enabled.sound && this.enabled.music) {
      const id = this.pendingMusicId
      this.pendingMusicId = null
      this.playMusicAsset(id)
    }
    if (this.pendingAmbienceId && this.enabled.sound && this.enabled.ambience) {
      const id = this.pendingAmbienceId
      this.pendingAmbienceId = null
      this.playAmbienceAsset(id)
    }
  }

  ensureGraph() {
    if (typeof window === 'undefined') return null
    try {
      const ctx = soundEngine.ensureContext()
      if (!ctx) return null
      if (!this.initialized) {
        // Master bus -> Limiter (FR-A-043) -> destination
        this.masterGain = ctx.createGain()
        this.masterGain.gain.value = soundEngine.getVolume()

        this.limiter = ctx.createDynamicsCompressor()
        this.limiter.threshold.value = -3
        this.limiter.knee.value = 6
        this.limiter.ratio.value = 12
        this.limiter.attack.value = 0.003
        this.limiter.release.value = 0.15

        this.buses.music = ctx.createGain()
        this.buses.ambience = ctx.createGain()
        this.buses.sfx = ctx.createGain()
        this.buses.vo = ctx.createGain()

        this.buses.music.connect(this.masterGain)
        this.buses.ambience.connect(this.masterGain)
        this.buses.sfx.connect(this.masterGain)
        this.buses.vo.connect(this.masterGain)
        this.masterGain.connect(this.limiter)
        this.limiter.connect(ctx.destination)

        this.initialized = true
        this.applyBusGains(0.05)
      }
      return ctx
    } catch (err) {
      console.warn('[audio] Failed to initialize 4-bus mixer:', err)
      return null
    }
  }

  getVoBusNode() {
    this.ensureGraph()
    return this.buses.vo
  }

  configure({ sound, music, ambience, vo, volume, busVolumes } = {}) {
    if (typeof sound === 'boolean') this.enabled.sound = sound
    if (typeof music === 'boolean') this.enabled.music = music
    if (typeof ambience === 'boolean') this.enabled.ambience = ambience
    if (typeof vo === 'boolean') this.enabled.vo = vo
    if (busVolumes && typeof busVolumes === 'object') {
      this.busVolumes = { ...this.busVolumes, ...busVolumes }
    }

    if (this.initialized) {
      try {
        const ctx = soundEngine.ensureContext()
        if (ctx && typeof volume === 'number' && this.masterGain) {
          this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), ctx.currentTime, 0.04)
        }
        this.applyBusGains(0.06)
      } catch (err) {
        console.warn('[audio] configure failed:', err)
      }
    }

    if (!this.enabled.sound || !this.enabled.music) {
      this.stopMusic(0.4)
    } else if (this.userGestured && this.pendingMusicId) {
      this.playMusicAsset(this.pendingMusicId)
    }

    if (!this.enabled.sound || !this.enabled.ambience) {
      this.stopAmbience(0.4)
    } else if (this.userGestured && this.pendingAmbienceId) {
      this.playAmbienceAsset(this.pendingAmbienceId)
    }
  }

  applyBusGains(rampSec = 0.08) {
    if (!this.initialized) return
    const ctx = soundEngine.ctx
    if (!ctx) return
    const now = ctx.currentTime
    const masterOn = this.enabled.sound ? 1 : 0
    const musicDuck = this.voDuckingActive ? 0.35 : 1.0 // FR-A-041
    const ambDuck = this.voDuckingActive ? 0.8 : 1.0 // FR-A-042

    const mTarget = masterOn * (this.enabled.music ? this.busVolumes.music : 0) * musicDuck
    const aTarget = masterOn * (this.enabled.ambience ? this.busVolumes.ambience : 0) * ambDuck
    const sTarget = masterOn * this.busVolumes.sfx
    const vTarget = masterOn * (this.enabled.vo ? this.busVolumes.vo : 0)

    this.buses.music.gain.cancelScheduledValues(now)
    this.buses.music.gain.setValueAtTime(this.buses.music.gain.value, now)
    this.buses.music.gain.linearRampToValueAtTime(mTarget, now + rampSec)

    this.buses.ambience.gain.cancelScheduledValues(now)
    this.buses.ambience.gain.setValueAtTime(this.buses.ambience.gain.value, now)
    this.buses.ambience.gain.linearRampToValueAtTime(aTarget, now + rampSec)

    this.buses.sfx.gain.setTargetAtTime(sTarget, now, 0.03)
    this.buses.vo.gain.setTargetAtTime(vTarget, now, 0.03)
  }

  // FR-A-041 & FR-A-042: Duck music to 35% over 300 ms, ambience -20%, restore over 800 ms
  setVoActive(active) {
    const next = Boolean(active)
    if (this.voDuckingActive === next) return
    this.voDuckingActive = next
    try {
      this.applyBusGains(next ? DUCK_IN_SEC : DUCK_OUT_SEC)
    } catch (err) {
      console.warn('[audio] ducking ramp error:', err)
    }
  }

  _createStreamingSlot(asset, targetBus, fadeSec) {
    const ctx = this.ensureGraph()
    if (!ctx || !targetBus || !asset?.src) return null
    try {
      const el = new Audio()
      el.crossOrigin = 'anonymous'
      el.loop = Boolean(asset.loop)
      el.preload = 'auto'
      el.src = asset.src

      const source = ctx.createMediaElementSource(el)
      const gain = ctx.createGain()
      const now = ctx.currentTime
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(1.0, now + fadeSec)

      source.connect(gain).connect(targetBus)
      el.play().catch((err) => {
        console.warn('[audio] Stream autoplay deferred:', err?.message || err)
      })
      return { id: asset.id, el, source, gain }
    } catch (err) {
      console.warn('[audio] Streaming slot creation failed:', err)
      return null
    }
  }

  _fadeOutSlot(slot, fadeSec) {
    if (!slot) return
    try {
      const ctx = soundEngine.ctx
      if (ctx && slot.gain) {
        const now = ctx.currentTime
        slot.gain.gain.cancelScheduledValues(now)
        slot.gain.gain.setValueAtTime(slot.gain.gain.value, now)
        slot.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec)
      }
      setTimeout(() => {
        try {
          slot.el?.pause?.()
          if (slot.el) slot.el.src = ''
          slot.source?.disconnect?.()
          slot.gain?.disconnect?.()
        } catch {
          // ignore cleanup errors
        }
      }, Math.round((fadeSec + 0.12) * 1000))
    } catch (err) {
      console.warn('[audio] fadeOutSlot error:', err)
    }
  }

  playMusicForEra(eraId, { useSecondary = false, fadeSec = MUSIC_CROSSFADE_SEC } = {}) {
    const asset = getMusicForEra(eraId, useSecondary)
    if (!asset) return
    this.playMusicAsset(asset.id, fadeSec)
  }

  playMusicAsset(assetId, fadeSec = MUSIC_CROSSFADE_SEC) {
    if (this.activeMusicId === assetId && this.activeMusicSlot) return
    if (!this.userGestured || !this.enabled.sound || !this.enabled.music) {
      this.pendingMusicId = assetId
      return
    }
    const asset = getAudioAsset(assetId)
    if (!asset) return
    const prev = this.activeMusicSlot
    const next = this._createStreamingSlot(asset, this.buses.music, fadeSec)
    if (next) {
      this.activeMusicSlot = next
      this.activeMusicId = assetId
      this.pendingMusicId = null
      if (prev) this._fadeOutSlot(prev, fadeSec)
    }
  }

  stopMusic(fadeSec = 0.6) {
    if (this.activeMusicSlot) {
      this._fadeOutSlot(this.activeMusicSlot, fadeSec)
      this.activeMusicSlot = null
      this.activeMusicId = null
    }
  }

  playAmbienceForContext(context, fadeSec = AMBIENCE_CROSSFADE_SEC) {
    const asset = getAmbienceForContext(context)
    if (!asset) return
    this.playAmbienceAsset(asset.id, fadeSec)
  }

  playAmbienceAsset(assetId, fadeSec = AMBIENCE_CROSSFADE_SEC) {
    if (this.activeAmbienceId === assetId && this.activeAmbienceSlot) return
    if (!this.userGestured || !this.enabled.sound || !this.enabled.ambience) {
      this.pendingAmbienceId = assetId
      return
    }
    const asset = getAudioAsset(assetId)
    if (!asset) return
    const prev = this.activeAmbienceSlot
    const next = this._createStreamingSlot(asset, this.buses.ambience, fadeSec)
    if (next) {
      this.activeAmbienceSlot = next
      this.activeAmbienceId = assetId
      this.pendingAmbienceId = null
      if (prev) this._fadeOutSlot(prev, fadeSec)
    }
  }

  stopAmbience(fadeSec = 0.6) {
    if (this.activeAmbienceSlot) {
      this._fadeOutSlot(this.activeAmbienceSlot, fadeSec)
      this.activeAmbienceSlot = null
      this.activeAmbienceId = null
    }
  }

  // FR-A-030 & FR-A-031: Timelapse Event SFX with strict 6-voice polyphony limit
  playEventSfx(sfxKey) {
    if (!this.userGestured || !this.enabled.sound || document.hidden) return
    if (this.activeSfxVoices >= MAX_SIMULTANEOUS_SFX) return
    const ctx = this.ensureGraph()
    if (!ctx || !this.buses.sfx) return

    this.activeSfxVoices += 1
    let durationSec = 0.9
    try {
      const now = ctx.currentTime
      const bus = this.buses.sfx

      if (sfxKey === 'horn') {
        durationSec = 1.6
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const filt = ctx.createBiquadFilter()
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(116.5, now)
        osc.frequency.linearRampToValueAtTime(110.0, now + 1.45)
        filt.type = 'lowpass'
        filt.frequency.setValueAtTime(420, now)
        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(0.14, now + 0.18)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.55)
        osc.connect(filt).connect(gain).connect(bus)
        osc.start(now)
        osc.stop(now + 1.58)
      } else if (sfxKey === 'drum-hit' || sfxKey === 'army-march') {
        durationSec = sfxKey === 'army-march' ? 1.5 : 0.7
        const hits = sfxKey === 'army-march' ? [0, 0.42, 0.84] : [0]
        hits.forEach((off) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(98, now + off)
          osc.frequency.exponentialRampToValueAtTime(44, now + off + 0.34)
          gain.gain.setValueAtTime(0.24, now + off)
          gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.4)
          osc.connect(gain).connect(bus)
          osc.start(now + off)
          osc.stop(now + off + 0.42)
        })
      } else if (sfxKey === 'dragon-roar' || sfxKey === 'fire-whoosh') {
        durationSec = 1.35
        const len = Math.floor(ctx.sampleRate * 1.25)
        const buf = ctx.createBuffer(1, len, ctx.sampleRate)
        const ch = buf.getChannelData(0)
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1
        const noise = ctx.createBufferSource()
        noise.buffer = buf
        const filt = ctx.createBiquadFilter()
        filt.type = 'bandpass'
        filt.frequency.setValueAtTime(sfxKey === 'dragon-roar' ? 280 : 620, now)
        filt.frequency.exponentialRampToValueAtTime(140, now + 1.2)
        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0.005, now)
        gain.gain.linearRampToValueAtTime(0.18, now + 0.16)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25)
        noise.connect(filt).connect(gain).connect(bus)
        noise.start(now)
      } else if (sfxKey === 'bell-toll' || sfxKey === 'throne-chime') {
        durationSec = 1.8
        const freqs = sfxKey === 'bell-toll' ? [146.83, 293.66, 352] : [293.66, 440, 587.33]
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(f, now)
          gain.gain.setValueAtTime(0.1 / (idx + 1), now)
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.7)
          osc.connect(gain).connect(bus)
          osc.start(now)
          osc.stop(now + 1.75)
        })
      } else {
        // sword-clash / gate-creak
        durationSec = 0.75
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = sfxKey === 'gate-creak' ? 'sawtooth' : 'triangle'
        osc.frequency.setValueAtTime(sfxKey === 'gate-creak' ? 140 : 1240, now)
        osc.frequency.exponentialRampToValueAtTime(sfxKey === 'gate-creak' ? 88 : 540, now + 0.65)
        gain.gain.setValueAtTime(0.08, now)
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.68)
        osc.connect(gain).connect(bus)
        osc.start(now)
        osc.stop(now + 0.7)
      }
    } catch (err) {
      console.warn('[audio] playEventSfx error:', err)
    } finally {
      setTimeout(() => {
        this.activeSfxVoices = Math.max(0, this.activeSfxVoices - 1)
      }, Math.round(durationSec * 1000))
    }
  }

  getState() {
    return {
      initialized: this.initialized,
      userGestured: this.userGestured,
      activeMusicId: this.activeMusicId,
      activeAmbienceId: this.activeAmbienceId,
      voDuckingActive: this.voDuckingActive,
      activeSfxVoices: this.activeSfxVoices,
      busVolumes: { ...this.busVolumes },
      enabled: { ...this.enabled },
    }
  }
}

export const soundMixer = new WesterosSoundMixer()
