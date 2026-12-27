// Authoritative Audio Asset Manifest (FR-A-001, FR-A-002, FR-A-003)
// Single source of truth for all music moods, biome ambience loops, timelapse SFX, and VO paths.
// Tier: all | high | ultra. Dependencies: utils/assetUrl.js.

import { assetUrl } from '../utils/assetUrl'

export const MUSIC_MOODS = [
  'dawn',
  'ancient',
  'war',
  'court',
  'mourning',
  'dread',
  'triumph',
  'winter',
  'desert',
  'sea',
]

export const AMBIENCE_IDS = [
  'wind-north',
  'sea-waves',
  'desert-wind',
  'forest-birds',
  'city-crowd',
  'fire-crackle',
  'dragon-wings',
  'battle-distant',
  'night-owls',
  'snow-wind',
]

export const TIMELAPSE_SFX_IDS = [
  'army-march',
  'horn',
  'drum-hit',
  'dragon-roar',
  'bell-toll',
  'fire-whoosh',
  'sword-clash',
  'gate-creak',
  'throne-chime',
]

// Maps each of the 15 historical eras to a primary and secondary music mood (FR-A-010)
export const ERA_MOOD_MAP = {
  'dawn-age': { primary: 'dawn', secondary: 'ancient' },
  'long-night': { primary: 'winter', secondary: 'dread' },
  'age-of-heroes': { primary: 'ancient', secondary: 'triumph' },
  'andal-invasion': { primary: 'sea', secondary: 'war' },
  'rhoynar-migration': { primary: 'dread', secondary: 'desert' },
  'targaryen-conquest': { primary: 'war', secondary: 'triumph' },
  'targaryen-dynasty': { primary: 'court', secondary: 'ancient' },
  'dance-of-dragons': { primary: 'war', secondary: 'mourning' },
  'blackfyre-rebellions': { primary: 'war', secondary: 'court' },
  'roberts-rebellion': { primary: 'war', secondary: 'triumph' },
  'greyjoy-rebellion': { primary: 'sea', secondary: 'war' },
  'war-five-kings': { primary: 'mourning', secondary: 'war' },
  'daenerys-return': { primary: 'desert', secondary: 'sea' },
  'great-war': { primary: 'winter', secondary: 'dread' },
  'final-war': { primary: 'dread', secondary: 'mourning' },
}

// Biome & weather -> ambience loop ID mapping (FR-A-021)
export const BIOME_AMBIENCE_MAP = {
  snow: 'snow-wind',
  wall: 'wind-north',
  north: 'wind-north',
  'beyond-the-wall': 'snow-wind',
  'always-winter': 'snow-wind',
  sea: 'sea-waves',
  ocean: 'sea-waves',
  coast: 'sea-waves',
  'iron-islands': 'sea-waves',
  braavos: 'sea-waves',
  dragonstone: 'sea-waves',
  desert: 'desert-wind',
  dorne: 'desert-wind',
  'red-waste': 'desert-wind',
  'slavers-bay': 'desert-wind',
  'dothraki-sea': 'desert-wind',
  forest: 'forest-birds',
  riverlands: 'forest-birds',
  'the-reach': 'forest-birds',
  'kings-landing': 'city-crowd',
  oldtown: 'city-crowd',
  volantis: 'city-crowd',
  qarth: 'city-crowd',
  embers: 'fire-crackle',
  ash: 'fire-crackle',
  valyria: 'fire-crackle',
  'shadow-lands': 'fire-crackle',
  dragon: 'dragon-wings',
  battle: 'battle-distant',
  night: 'night-owls',
  clear: 'wind-north',
  rain: 'sea-waves',
  mist: 'wind-north',
  storm: 'sea-waves',
}

const MUSIC_ENTRIES = MUSIC_MOODS.map((mood) => ({
  id: `music-${mood}`,
  type: 'music',
  mood,
  src: assetUrl(`/audio/music/${mood}.wav`),
  oggSrc: assetUrl(`/audio/music/${mood}.ogg`),
  loop: true,
  durationSec: 6,
  tags: [mood, 'original', 'procedural'],
  tier: 'all',
}))

const AMBIENCE_ENTRIES = AMBIENCE_IDS.map((ambId) => ({
  id: `ambience-${ambId}`,
  type: 'ambience',
  ambienceKey: ambId,
  src: assetUrl(`/audio/ambience/${ambId}.wav`),
  oggSrc: assetUrl(`/audio/ambience/${ambId}.ogg`),
  loop: true,
  durationSec: 6,
  tags: [ambId, 'seamless', 'biome'],
  tier: 'all',
}))

const SFX_ENTRIES = TIMELAPSE_SFX_IDS.map((sfxId) => ({
  id: `sfx-${sfxId}`,
  type: 'sfx',
  sfxKey: sfxId,
  src: null, // Synthesized directly on the sfx Web Audio bus for zero-latency playback
  loop: false,
  durationSec: 1.4,
  tags: [sfxId, 'timelapse'],
  tier: 'all',
}))

export const AUDIO_MANIFEST = {
  version: '1.0.0',
  assets: [...MUSIC_ENTRIES, ...AMBIENCE_ENTRIES, ...SFX_ENTRIES],
  byId: Object.fromEntries(
    [...MUSIC_ENTRIES, ...AMBIENCE_ENTRIES, ...SFX_ENTRIES].map((item) => [item.id, item])
  ),
  voManifestUrl: assetUrl('/audio/vo/manifest.json'),
  getVoLineSrc(eventId, lineIndex) {
    return assetUrl(`/audio/vo/${eventId}/${lineIndex}.ogg`)
  },
}

export function getAudioAsset(id) {
  return AUDIO_MANIFEST.byId[id] || null
}

export function getMusicForEra(eraId, useSecondary = false) {
  const mapping = ERA_MOOD_MAP[eraId] || ERA_MOOD_MAP['dawn-age']
  const mood = useSecondary ? mapping.secondary : mapping.primary
  return getAudioAsset(`music-${mood}`)
}

export function getAmbienceForContext({ weather = 'clear', regionId = null, isFire = false, isBattle = false, isNight = false } = {}) {
  if (isFire) return getAudioAsset('ambience-fire-crackle')
  if (isBattle) return getAudioAsset('ambience-battle-distant')
  if (weather === 'snow') return getAudioAsset('ambience-snow-wind')
  if (weather === 'embers' || weather === 'ash') return getAudioAsset('ambience-fire-crackle')
  if (isNight) return getAudioAsset('ambience-night-owls')
  const key = BIOME_AMBIENCE_MAP[regionId] || BIOME_AMBIENCE_MAP[weather] || 'wind-north'
  return getAudioAsset(`ambience-${key}`)
}
