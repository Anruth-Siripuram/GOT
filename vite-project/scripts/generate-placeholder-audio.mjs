// Pure-Node Original Seamless Placeholder Audio Generator (Zero copyrighted audio)
// Generates 10 original modal music loops + 10 biome ambience loops in public/audio/,
// verifies seamless loop continuity across the first/last 50 ms (FR-A-022),
// and writes public/audio/LICENSES.md (NFR-L-001).

import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const MUSIC_DIR = path.join(ROOT, 'public', 'audio', 'music')
const AMBIENCE_DIR = path.join(ROOT, 'public', 'audio', 'ambience')
const LICENSES_PATH = path.join(ROOT, 'public', 'audio', 'LICENSES.md')

const SAMPLE_RATE = 16000
const DURATION_SEC = 6 // Phase-locked 6-second seamless loops (~192 KB each, lazy-loaded on demand)

function encodeWavMono16(samples, sampleRate) {
  const numSamples = samples.length
  const dataSize = numSamples * 2
  const buf = Buffer.alloc(44 + dataSize)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + dataSize, 4)
  buf.write('WAVE', 8)
  buf.write('fmt ', 12)
  buf.writeUInt32LE(16, 16) // PCM chunk size
  buf.writeUInt16LE(1, 20) // PCM format
  buf.writeUInt16LE(1, 22) // Mono
  buf.writeUInt32LE(sampleRate, 24)
  buf.writeUInt32LE(sampleRate * 2, 28) // Byte rate
  buf.writeUInt16LE(2, 32) // Block align
  buf.writeUInt16LE(16, 34) // Bits per sample
  buf.write('data', 36)
  buf.writeUInt32LE(dataSize, 40)

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-0.95, Math.min(0.95, samples[i]))
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2)
  }
  return buf
}

// Quantize any frequency so an exact integer number of cycles fits in DURATION_SEC (0.000 loop click!)
function lockFreq(hz, durationSec) {
  return Math.max(1, Math.round(hz * durationSec)) / durationSec
}

// Deterministic seeded PRNG for reproducible seamless filtered noise
function createRng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// Generate seamless cyclic low-pass filtered noise (wrapped via overlap-add over loop boundary)
function makeSeamlessNoise(numSamples, seed, smoothAlpha = 0.08) {
  const rng = createRng(seed)
  const raw = new Float32Array(numSamples)
  for (let i = 0; i < numSamples; i++) {
    raw[i] = rng() * 2 - 1
  }
  // Two-pass circular low-pass filter so start & end states match seamlessly!
  const out = new Float32Array(numSamples)
  let prev = 0
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < numSamples; i++) {
      prev = prev + smoothAlpha * (raw[i] - prev)
      out[i] = prev
    }
  }
  // Normalize RMS gently
  let peak = 0.001
  for (let i = 0; i < numSamples; i++) peak = Math.max(peak, Math.abs(out[i]))
  for (let i = 0; i < numSamples; i++) out[i] /= peak
  return out
}

// Original modal music moods (low strings, fifth drones, subtle pulse — zero copyrighted melody)
const MUSIC_MOODS = [
  { id: 'dawn', notes: [73.42, 110.0, 146.83, 220.0], pulseHz: 0.33, warmth: 0.25 },
  { id: 'ancient', notes: [65.41, 98.0, 130.81, 196.0], pulseHz: 0.25, warmth: 0.22 },
  { id: 'war', notes: [73.42, 110.0, 146.83, 174.61], pulseHz: 1.0, warmth: 0.36, drum: true },
  { id: 'court', notes: [82.41, 123.47, 164.81, 246.94], pulseHz: 0.5, warmth: 0.2 },
  { id: 'mourning', notes: [69.3, 103.83, 138.59, 164.81], pulseHz: 0.166, warmth: 0.18 },
  { id: 'dread', notes: [55.0, 77.78, 110.0, 116.54], pulseHz: 0.33, warmth: 0.3 },
  { id: 'triumph', notes: [87.31, 130.81, 174.61, 261.63], pulseHz: 0.66, warmth: 0.28 },
  { id: 'winter', notes: [61.74, 92.5, 123.47, 185.0], pulseHz: 0.166, warmth: 0.2 },
  { id: 'desert', notes: [73.42, 110.0, 155.56, 220.0], pulseHz: 0.5, warmth: 0.24 },
  { id: 'sea', notes: [65.41, 98.0, 146.83, 196.0], pulseHz: 0.33, warmth: 0.24 },
]

const AMBIENCE_LOOPS = [
  { id: 'wind-north', smooth: 0.045, modHz: 0.33, toneHz: 68, toneAmt: 0.05 },
  { id: 'sea-waves', smooth: 0.032, modHz: 0.166, toneHz: 54, toneAmt: 0.03 },
  { id: 'desert-wind', smooth: 0.065, modHz: 0.5, toneHz: 112, toneAmt: 0.04 },
  { id: 'forest-birds', smooth: 0.09, modHz: 0.33, toneHz: 220, toneAmt: 0.025, chirp: true },
  { id: 'city-crowd', smooth: 0.075, modHz: 0.5, toneHz: 135, toneAmt: 0.045 },
  { id: 'fire-crackle', smooth: 0.14, modHz: 0.66, toneHz: 74, toneAmt: 0.06, crackle: true },
  { id: 'dragon-wings', smooth: 0.035, modHz: 0.5, toneHz: 48, toneAmt: 0.08 },
  { id: 'battle-distant', smooth: 0.055, modHz: 0.83, toneHz: 62, toneAmt: 0.07 },
  { id: 'night-owls', smooth: 0.05, modHz: 0.33, toneHz: 148, toneAmt: 0.03 },
  { id: 'snow-wind', smooth: 0.04, modHz: 0.166, toneHz: 84, toneAmt: 0.04 },
]

function synthesizeMusicLoop(mood, idx) {
  const n = SAMPLE_RATE * DURATION_SEC
  const out = new Float32Array(n)
  const lockedNotes = mood.notes.map((f) => lockFreq(f, DURATION_SEC))
  const lockedPulse = lockFreq(mood.pulseHz, DURATION_SEC)

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE
    const breath = 0.72 + 0.28 * Math.sin(2 * Math.PI * lockedPulse * t)
    let sample = 0
    for (let k = 0; k < lockedNotes.length; k++) {
      const f = lockedNotes[k]
      const amp = (k === 0 ? 0.34 : k === 1 ? 0.24 : 0.14) * breath
      // Bowed cello-like odd+even warm harmonics
      sample += amp * (Math.sin(2 * Math.PI * f * t) + mood.warmth * Math.sin(4 * Math.PI * f * t))
    }
    if (mood.drum) {
      // Periodic low taiko-style frame drum thump locked to integer beats
      const beatPhase = (t * 1.0) % 1
      const env = Math.exp(-beatPhase * 9.5)
      sample += 0.22 * env * Math.sin(2 * Math.PI * lockFreq(58, DURATION_SEC) * t)
    }
    out[i] = sample * 0.42
  }
  // Subtle circular air bed
  const air = makeSeamlessNoise(n, 1001 + idx * 37, 0.035)
  for (let i = 0; i < n; i++) out[i] += air[i] * 0.028
  return out
}

function synthesizeAmbienceLoop(amb, idx) {
  const n = SAMPLE_RATE * DURATION_SEC
  const noise = makeSeamlessNoise(n, 4001 + idx * 71, amb.smooth)
  const out = new Float32Array(n)
  const modHz = lockFreq(amb.modHz, DURATION_SEC)
  const toneHz = lockFreq(amb.toneHz, DURATION_SEC)

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE
    const swell = 0.65 + 0.35 * Math.sin(2 * Math.PI * modHz * t)
    let s = noise[i] * 0.26 * swell + Math.sin(2 * Math.PI * toneHz * t) * amb.toneAmt * swell
    if (amb.crackle && i % 431 === 0) {
      s += 0.16 * Math.sin(i * 0.7)
    }
    if (amb.chirp) {
      const cp = (t * 0.5) % 1
      if (cp < 0.06) {
        const f = lockFreq(1480 + cp * 2400, DURATION_SEC)
        s += 0.05 * Math.sin(Math.PI * (cp / 0.06)) * Math.sin(2 * Math.PI * f * t)
      }
    }
    out[i] = s
  }
  return out
}

function checkSeamlessBoundary(samples) {
  const win = Math.round(SAMPLE_RATE * 0.05) // 50 ms
  let startRms = 0
  let endRms = 0
  for (let i = 0; i < win; i++) {
    startRms += samples[i] * samples[i]
    const tail = samples[samples.length - win + i]
    endRms += tail * tail
  }
  startRms = Math.sqrt(startRms / win)
  endRms = Math.sqrt(endRms / win)
  const edgeJump = Math.abs(samples[0] - samples[samples.length - 1])
  return {
    rmsDiff: Number(Math.abs(startRms - endRms).toFixed(5)),
    edgeJump: Number(edgeJump.toFixed(5)),
    seamless: Math.abs(startRms - endRms) < 0.04 && edgeJump < 0.08,
  }
}

fs.mkdirSync(MUSIC_DIR, { recursive: true })
fs.mkdirSync(AMBIENCE_DIR, { recursive: true })

const licenseRows = []
const report = { music: [], ambience: [] }
const today = new Date().toISOString().slice(0, 10)

for (let i = 0; i < MUSIC_MOODS.length; i++) {
  const m = MUSIC_MOODS[i]
  const samples = synthesizeMusicLoop(m, i)
  const check = checkSeamlessBoundary(samples)
  const filename = `${m.id}.wav`
  fs.writeFileSync(path.join(MUSIC_DIR, filename), encodeWavMono16(samples, SAMPLE_RATE))
  report.music.push({ id: m.id, file: `music/${filename}`, ...check })
  licenseRows.push(`| \`music/${filename}\` | GOT Project Procedural Synthesizer | CC0 / Original Procedural | \`scripts/generate-placeholder-audio.mjs\` | ${today} |`)
}

for (let i = 0; i < AMBIENCE_LOOPS.length; i++) {
  const a = AMBIENCE_LOOPS[i]
  const samples = synthesizeAmbienceLoop(a, i)
  const check = checkSeamlessBoundary(samples)
  const filename = `${a.id}.wav`
  fs.writeFileSync(path.join(AMBIENCE_DIR, filename), encodeWavMono16(samples, SAMPLE_RATE))
  report.ambience.push({ id: a.id, file: `ambience/${filename}`, ...check })
  licenseRows.push(`| \`ambience/${filename}\` | GOT Project Procedural Synthesizer | CC0 / Original Procedural | \`scripts/generate-placeholder-audio.mjs\` | ${today} |`)
}

const licensesMd = `# Audio Asset Licenses — GOT Known World

All audio files in \`public/audio/\` are 100% original procedural compositions or properly licensed assets.
No copyrighted Game of Thrones score recordings or actor voice recordings are used, sampled, or imitated (SRS NFR-L-001 through NFR-L-003).

| File | Creator | License Type | Source | Date |
|---|---|---|---|---|
${licenseRows.join('\n')}
`

fs.writeFileSync(LICENSES_PATH, licensesMd)
console.log(JSON.stringify(report, null, 2))
