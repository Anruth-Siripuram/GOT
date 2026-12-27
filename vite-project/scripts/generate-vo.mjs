// Build-Time Voice-Over Generation Pipeline (FR-B-010 through FR-B-015)
// Usage:
//   TTS_API_KEY=<key> TTS_PROVIDER=elevenlabs|google|azure node scripts/generate-vo.mjs
//   node scripts/generate-vo.mjs --verify-only   (validates 81 scripts & 45s/110-word budget without API key)
//
// Security (FR-B-011): Reads process.env.TTS_API_KEY exclusively at build/CLI time.
// Never writes API keys into src/ or public/. Incremental via SHA-256 textHash in public/audio/vo/manifest.json.

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { HISTORICAL_EVENTS } from '../src/knownWorld/history/historicalTimeline.js'
import { NARRATION_SCRIPTS, VALID_EMOTIONS } from '../src/knownWorld/history/narration/narrationScripts.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const VO_DIR = path.join(ROOT, 'public', 'audio', 'vo')
const MANIFEST_PATH = path.join(VO_DIR, 'manifest.json')
const PROFILE_PATH = path.join(import.meta.dirname, 'voiceProfile.json')

const MAX_WORDS_PER_SCENE = 110 // FR-B-005 (~45 seconds at normal speaking rate)
const MAX_SECONDS_PER_SCENE = 45
const WORDS_PER_SEC = 2.45

function hashScript(entry) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(entry.lines || []))
    .digest('hex')
    .slice(0, 16)
}

function validateAllScripts() {
  const errors = []
  let maxWords = 0
  let maxEstSec = 0

  for (const ev of HISTORICAL_EVENTS) {
    const entry = NARRATION_SCRIPTS[ev.id]
    if (!entry) {
      errors.push(`Missing narration script for event "${ev.id}"`)
      continue
    }
    if (!Array.isArray(entry.lines) || entry.lines.length === 0) {
      errors.push(`Event "${ev.id}" has no narration lines`)
      continue
    }
    let words = 0
    let pauseSec = 0
    for (let i = 0; i < entry.lines.length; i++) {
      const line = entry.lines[i]
      if (!line.text || typeof line.text !== 'string') {
        errors.push(`Event "${ev.id}" line ${i} has empty text`)
        continue
      }
      if (!VALID_EMOTIONS.has(line.emotion)) {
        errors.push(`Event "${ev.id}" line ${i} has invalid emotion "${line.emotion}"`)
      }
      words += line.text.trim().split(/\s+/).filter(Boolean).length
      pauseSec += (Number(line.pauseAfterMs) || 0) / 1000
    }
    const estSec = words / WORDS_PER_SEC + pauseSec
    maxWords = Math.max(maxWords, words)
    maxEstSec = Math.max(maxEstSec, estSec)

    if (words > MAX_WORDS_PER_SCENE) {
      errors.push(`Event "${ev.id}" exceeds ${MAX_WORDS_PER_SCENE} words (${words} words)`)
    }
    if (estSec > MAX_SECONDS_PER_SCENE) {
      errors.push(`Event "${ev.id}" exceeds ${MAX_SECONDS_PER_SCENE}s estimated duration (${estSec.toFixed(1)}s)`)
    }
    if ((entry.maxSeconds || 45) > MAX_SECONDS_PER_SCENE) {
      errors.push(`Event "${ev.id}" maxSeconds exceeds 45s`)
    }
  }

  return {
    totalEvents: HISTORICAL_EVENTS.length,
    scriptCount: Object.keys(NARRATION_SCRIPTS).length,
    maxWords,
    maxEstSec: Number(maxEstSec.toFixed(1)),
    errors,
  }
}

function normalizeLoudness(inFile, outFile, targetLufs = -16, truePeak = -1.0) {
  // FR-B-014: -16 LUFS integrated, <= -1 dBTP via ffmpeg loudnorm when available
  execFileSync('ffmpeg', [
    '-y',
    '-i',
    inFile,
    '-af',
    `loudnorm=I=${targetLufs}:TP=${truePeak}:LRA=11`,
    '-c:a',
    'libopus',
    '-b:a',
    '48k',
    outFile,
  ], { stdio: 'ignore' })
}

async function synthesizeWithElevenLabs(text, voiceParams, apiKey, voiceId) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: voiceParams.stability ?? 0.7,
        similarity_boost: 0.75,
        style: voiceParams.style ?? 0.3,
        use_speaker_boost: true,
      },
    }),
  })
  if (!res.ok) {
    throw new Error(`TTS HTTP ${res.status}: ${await res.text()}`)
  }
  return Buffer.from(await res.arrayBuffer())
}

async function main() {
  const verifyOnly = process.argv.includes('--verify-only')
  const validation = validateAllScripts()

  if (validation.errors.length > 0) {
    console.error('Narration Script Validation FAILED:')
    validation.errors.forEach((e) => console.error(' -', e))
    process.exit(1)
  }

  fs.mkdirSync(VO_DIR, { recursive: true })
  const existingManifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : {}

  const profile = JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8'))
  const apiKey = process.env.TTS_API_KEY || ''
  const voiceId = process.env.TTS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB' // Original stock narrator voice ID

  if (verifyOnly || !apiKey) {
    // Write deterministic hash manifest (captions/fallback ready) without invoking external paid APIs
    const nextManifest = { ...existingManifest }
    for (const ev of HISTORICAL_EVENTS) {
      const entry = NARRATION_SCRIPTS[ev.id]
      const textHash = hashScript(entry)
      if (!nextManifest[ev.id] || nextManifest[ev.id].textHash !== textHash) {
        nextManifest[ev.id] = {
          textHash,
          generated: false,
          lines: entry.lines.map((l, idx) => ({
            file: `${ev.id}/${idx}.ogg`,
            durationSec: Number((l.text.trim().split(/\s+/).length / WORDS_PER_SEC).toFixed(1)),
            emotion: l.emotion,
          })),
        }
      }
    }
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2))
    console.log(
      JSON.stringify(
        {
          mode: verifyOnly ? 'verify-only' : 'manifest-sync-no-api-key',
          ...validation,
          note: apiKey ? undefined : 'Set TTS_API_KEY + TTS_VOICE_ID to synthesize final studio .ogg voice-over tracks.',
        },
        null,
        2
      )
    )
    return
  }

  // Incremental studio TTS generation (FR-B-013)
  let generatedCount = 0
  let skippedCount = 0
  const nextManifest = { ...existingManifest }

  for (const ev of HISTORICAL_EVENTS) {
    const entry = NARRATION_SCRIPTS[ev.id]
    const textHash = hashScript(entry)
    const prev = existingManifest[ev.id]
    const eventDir = path.join(VO_DIR, ev.id)
    const allFilesPresent =
      prev?.generated &&
      prev.textHash === textHash &&
      entry.lines.every((_, idx) => fs.existsSync(path.join(eventDir, `${idx}.ogg`)))

    if (allFilesPresent) {
      skippedCount += 1
      continue
    }

    fs.mkdirSync(eventDir, { recursive: true })
    const lineMeta = []
    for (let i = 0; i < entry.lines.length; i++) {
      const line = entry.lines[i]
      const emoParams = profile.emotions[line.emotion] || profile.emotions.grave
      const rawBuf = await synthesizeWithElevenLabs(line.text, emoParams, apiKey, voiceId)
      const tmpPath = path.join(eventDir, `${i}.tmp.mp3`)
      const outPath = path.join(eventDir, `${i}.ogg`)
      fs.writeFileSync(tmpPath, rawBuf)
      normalizeLoudness(tmpPath, outPath, profile.narrator.targetLufs, profile.narrator.truePeakDb)
      fs.unlinkSync(tmpPath)
      lineMeta.push({
        file: `${ev.id}/${i}.ogg`,
        durationSec: Number((line.text.trim().split(/\s+/).length / WORDS_PER_SEC).toFixed(1)),
        emotion: line.emotion,
      })
    }

    nextManifest[ev.id] = { textHash, generated: true, lines: lineMeta }
    generatedCount += 1
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2))
  }

  console.log(JSON.stringify({ mode: 'generated', ...validation, generatedCount, skippedCount }, null, 2))
}

main().catch((err) => {
  console.error('[generate-vo] Error:', err)
  process.exit(1)
})
