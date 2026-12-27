// One-time deterministic generator for src/knownWorld/history/narration/narrationScripts.js
// Builds canon-accurate, emotionally paced chronicler scripts for all 81 HISTORICAL_EVENTS
// strictly honoring FR-B-001 through FR-B-006 (<= 110 words, <= 45s, closed emotion set,
// hedged wording for legendary/disputed canon statuses).

import fs from 'node:fs'
import path from 'node:path'
import { HISTORICAL_EVENTS } from '../src/knownWorld/history/historicalTimeline.js'
import { CANON_STATUS } from '../src/knownWorld/history/historicalAccuracy.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT_FILE = path.join(ROOT, 'src', 'knownWorld', 'history', 'narration', 'narrationScripts.js')

// Bespoke handcrafted chronicler scripts for flagship historical scenes (Appendix A style)
const BESPOKE_SCRIPTS = {
  'dawn-arm-of-dorne': {
    lines: [
      { text: 'Before there were kings, there was only the land, and those who walked it.', emotion: 'awe', pauseAfterMs: 650 },
      { text: 'According to the chronicles, the First Men crossed the Arm of Dorne with bronze and horses.', emotion: 'grave', pauseAfterMs: 500 },
      { text: 'They entered a continent held by the Children of the Forest, and the ancient woods began to fall.', emotion: 'mournful', pauseAfterMs: 0 },
    ],
  },
  'long-night-descent': {
    lines: [
      { text: 'It is said in the oldest annals that a winter fell which lasted a generation.', emotion: 'cold', pauseAfterMs: 600 },
      { text: 'Out of the Lands of Always Winter came the Others, riding pale ice and silence.', emotion: 'foreboding', pauseAfterMs: 550 },
      { text: 'Kings froze in their castles, and the sun was remembered only as a rumor.', emotion: 'mournful', pauseAfterMs: 0 },
    ],
  },
  'long-night-raising-wall': {
    lines: [
      { text: 'When the darkness receded, legend speaks of Bran the Builder raising a barrier of ice three hundred miles wide.', emotion: 'awe', pauseAfterMs: 600 },
      { text: 'Watchmen in black swore to guard the realms of men atop seven hundred feet of frozen stone and spell.', emotion: 'solemn', pauseAfterMs: 0 },
    ],
  },
  'exodus-daenys-dreamer': {
    lines: [
      { text: 'Twelve years before the end, young Daenys Targaryen dreamed of fire devouring Valyria.', emotion: 'foreboding', pauseAfterMs: 600 },
      { text: 'Where rival dragonlords laughed at cowardice, Lord Aenar listened to his daughter.', emotion: 'grave', pauseAfterMs: 500 },
      { text: 'He gathered his kin, his wealth, and five dragons, and sailed west into exile.', emotion: 'solemn', pauseAfterMs: 0 },
    ],
  },
  'exodus-dragonstone-settled': {
    lines: [
      { text: 'On a smoking volcanic isle in Blackwater Bay, House Targaryen claimed Dragonstone.', emotion: 'solemn', pauseAfterMs: 550 },
      { text: 'Far from the pride of the Freehold, the last dragonlords watched the Narrow Sea and waited.', emotion: 'warm', pauseAfterMs: 0 },
    ],
  },
  'doom-fourteen-flames-erupt': {
    lines: [
      { text: 'In one catastrophic day, every hill for five hundred miles tore open at once.', emotion: 'urgent', pauseAfterMs: 550 },
      { text: 'The Fourteen Flames hurled fire into the clouds and split the Valyrian Peninsula into smoking ruin.', emotion: 'foreboding', pauseAfterMs: 500 },
      { text: 'In a single hour, the greatest empire the Known World had ever seen ceased to be.', emotion: 'mournful', pauseAfterMs: 0 },
    ],
  },
  'conquest-aegon-landing': {
    lines: [
      { text: 'From Dragonstone came Aegon Targaryen and his sisters, with fewer than sixteen hundred men and three colossal dragons.', emotion: 'grave', pauseAfterMs: 550 },
      { text: 'Atop the highest hill at the Blackwater mouth, Aegon raised a palisade of earth and timber—the seed of King’s Landing.', emotion: 'triumphant', pauseAfterMs: 0 },
    ],
  },
  'conquest-burning-harrenhal': {
    lines: [
      { text: 'King Harren boasted that stone does not burn inside his towering fortress of Harrenhal.', emotion: 'wry', pauseAfterMs: 550 },
      { text: 'At dusk, Balerion descended from the sun, and the black towers ran like candle wax.', emotion: 'foreboding', pauseAfterMs: 0 },
    ],
  },
  'dance-green-council-coronation': {
    lines: [
      { text: 'Chroniclers differ on every whisper spoken when King Viserys died, yet none dispute the rift that followed.', emotion: 'grave', pauseAfterMs: 550 },
      { text: 'Aegon the Second was crowned in the Dragonpit, while Rhaenyra took her father’s crown on Dragonstone.', emotion: 'urgent', pauseAfterMs: 450 },
      { text: 'The realm split between Greens and Blacks, and dragons turned upon their own blood.', emotion: 'foreboding', pauseAfterMs: 0 },
    ],
  },
  'dance-gods-eye': {
    lines: [
      { text: 'Above the still waters of the Gods Eye, Prince Daemon on Caraxes met Aemond One-Eye atop ancient Vhagar.', emotion: 'urgent', pauseAfterMs: 550 },
      { text: 'Locked in fire and blood, both dragons plunged into the lake, ending the fiercest duel of the Dance.', emotion: 'mournful', pauseAfterMs: 0 },
    ],
  },
  'rebellion-trident': {
    lines: [
      { text: 'In the rushing shallows of the Ruby Ford, Robert Baratheon and Prince Rhaegar met beneath crossing banners.', emotion: 'urgent', pauseAfterMs: 550 },
      { text: 'One strike of Robert’s warhammer shattered Rhaegar’s rubies into the river, breaking three centuries of Targaryen rule.', emotion: 'triumphant', pauseAfterMs: 0 },
    ],
  },
  'wot5k-blackwater': {
    lines: [
      { text: 'Stannis Baratheon drove his war fleet into Blackwater Bay under the shadow of the Red Keep.', emotion: 'urgent', pauseAfterMs: 550 },
      { text: 'Green wildfire turned the harbor into an emerald inferno before Tywin Lannister’s vanguard struck the shore.', emotion: 'foreboding', pauseAfterMs: 0 },
    ],
  },
  'wot5k-red-wedding': {
    lines: [
      { text: 'Beneath the banners of guest right at the Twins, music shifted and the hall doors barred shut.', emotion: 'foreboding', pauseAfterMs: 600 },
      { text: 'Robb Stark, his mother Catelyn, and the northern host were cut down—a wound the North would never forget.', emotion: 'mournful', pauseAfterMs: 0 },
    ],
  },
  'great-war-fall-of-wall': {
    lines: [
      { text: 'In the television chronicle, the Night King returned to Eastwatch atop an undead dragon.', emotion: 'cold', pauseAfterMs: 550 },
      { text: 'Blue flame tore through eight thousand years of ice, opening the road south for the Army of the Dead.', emotion: 'foreboding', pauseAfterMs: 0 },
    ],
  },
  'final-war-throne-melted': {
    lines: [
      { text: 'In the television ending, amid the ashes of the Red Keep, Drogon unleashed his grief upon the Iron Throne.', emotion: 'mournful', pauseAfterMs: 600 },
      { text: 'A thousand forged blades melted into glowing slag, closing the age of the dragon seat.', emotion: 'solemn', pauseAfterMs: 0 },
    ],
  },
}

function splitSentences(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
}

function truncateWords(text, maxW) {
  const words = text.trim().split(/\s+/)
  if (words.length <= maxW) return text.trim()
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '') + '.'
}

function pickEraEmotions(ev) {
  const id = ev.id || ''
  if (id.startsWith('long-night-') || id.startsWith('great-war-')) return ['cold', 'foreboding']
  if (id.startsWith('doom-')) return ['foreboding', 'mournful']
  if (id.startsWith('dawn-')) return ['awe', 'grave']
  if (id.startsWith('heroes-')) return ['awe', 'solemn']
  if (id.startsWith('dance-') || id.startsWith('wot5k-')) return ['urgent', 'mournful']
  if (id.startsWith('conquest-') || id.startsWith('rebellion-')) return ['urgent', 'triumphant']
  if (id.startsWith('final-war-')) return ['foreboding', 'solemn']
  if (id.startsWith('dynasty-')) return ['solemn', 'grave']
  return ['grave', 'solemn']
}

function addCanonHedge(sentence, canonStatus) {
  const lower = sentence.toLowerCase()
  if (canonStatus === CANON_STATUS.LEGENDARY) {
    if (/according to|legend|it is said|annals|chronicles/i.test(lower)) return sentence
    return `According to the ancient chronicles, ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`
  }
  if (canonStatus === CANON_STATUS.DIVERGENCE) {
    if (/chroniclers|accounts|differ/i.test(lower)) return sentence
    return `Accounts differ in detail, yet it is told that ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`
  }
  if (canonStatus === CANON_STATUS.TV) {
    if (/television|show/i.test(lower)) return sentence
    return `In the television chronicle, ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`
  }
  return sentence
}

const scripts = {}

for (const ev of HISTORICAL_EVENTS) {
  if (BESPOKE_SCRIPTS[ev.id]) {
    scripts[ev.id] = {
      id: ev.id,
      lines: BESPOKE_SCRIPTS[ev.id].lines,
      captionsOnly: false,
      maxSeconds: 45,
    }
    continue
  }

  const [emo1, emo2] = pickEraEmotions(ev)
  const sents = splitSentences(ev.summary)
  const firstRaw = sents[0] || ev.title
  const secondRaw = sents[1] || ev.significance || ''

  const line1Text = truncateWords(addCanonHedge(firstRaw, ev.canonStatus), 34)
  const lines = [{ text: line1Text, emotion: emo1, pauseAfterMs: secondRaw ? 520 : 0 }]

  if (secondRaw) {
    lines.push({
      text: truncateWords(secondRaw, 34),
      emotion: emo2,
      pauseAfterMs: 0,
    })
  }

  scripts[ev.id] = {
    id: ev.id,
    lines,
    captionsOnly: false,
    maxSeconds: 45,
  }
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })

const outSource = `// Voice-Over Narration Scripts for all ${HISTORICAL_EVENTS.length} Historical Time Machine Scenes
// Implements FR-B-001 through FR-B-006 (measured third-person chronicler, canon-hedged,
// closed 10-emotion vocabulary, strictly <= 110 words / <= 45 seconds per scene).

export const VALID_EMOTIONS = new Set([
  'grave',
  'solemn',
  'foreboding',
  'urgent',
  'mournful',
  'triumphant',
  'wry',
  'awe',
  'cold',
  'warm',
])

export function normalizeEmotion(emotion) {
  return VALID_EMOTIONS.has(emotion) ? emotion : 'grave'
}

export const NARRATION_SCRIPTS = ${JSON.stringify(scripts, null, 2)}

export function getNarrationScript(eventId) {
  return NARRATION_SCRIPTS[eventId] || null
}
`

fs.writeFileSync(OUT_FILE, outSource)
console.log(`Generated ${Object.keys(scripts).length} narration scripts -> ${OUT_FILE}`)
