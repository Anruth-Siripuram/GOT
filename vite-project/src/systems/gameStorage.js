// Lightweight localStorage persistence for Games of Westeros
// Stores ONLY best scores, completed games, achievements, and sound prefs (NO user accounts or PII).

const SCORES_KEY = 'got_game_scores'
const ACH_KEY = 'got_game_achievements'
const COMPLETED_KEY = 'got_game_completed'
const SOUND_KEY = 'got_sound_prefs'

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore private-mode or quota errors gracefully
  }
}

export function loadGameScores() {
  return readJson(SCORES_KEY, {})
}

export function saveGameScore(scoreKey, score) {
  if (!scoreKey || typeof score !== 'number') return loadGameScores()
  const scores = loadGameScores()
  const prev = Number(scores[scoreKey] || 0)
  if (score > prev) {
    scores[scoreKey] = score
    writeJson(SCORES_KEY, scores)
  }
  return scores
}

export function loadCompletedGames() {
  const list = readJson(COMPLETED_KEY, [])
  return Array.isArray(list) ? list : []
}

export function markGameCompleted(slug) {
  if (!slug) return loadCompletedGames()
  const list = loadCompletedGames()
  if (!list.includes(slug)) {
    const next = [...list, slug]
    writeJson(COMPLETED_KEY, next)
    return next
  }
  return list
}

export function loadGameAchievements() {
  const list = readJson(ACH_KEY, [])
  return Array.isArray(list) ? list : []
}

export function saveGameAchievement(id) {
  if (!id) return loadGameAchievements()
  const list = loadGameAchievements()
  if (!list.includes(id)) {
    const next = [...list, id]
    writeJson(ACH_KEY, next)
    return next
  }
  return list
}

const DEFAULT_SOUND_PREFS = {
  sound: true,
  music: true,
  ambience: false,
  vo: true,
  captions: true,
  volume: 0.75,
  busVolumes: {
    music: 0.72,
    ambience: 0.55,
    sfx: 0.78,
    vo: 0.95,
  },
}

export function loadSoundPrefs() {
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const stored = readJson(SOUND_KEY, null)
  if (!stored) {
    // FR-A-052: If prefers-reduced-motion is set, default VO to on and ambience to off
    return {
      ...DEFAULT_SOUND_PREFS,
      vo: true,
      ambience: reducedMotion ? false : DEFAULT_SOUND_PREFS.ambience,
      busVolumes: { ...DEFAULT_SOUND_PREFS.busVolumes },
    }
  }
  return {
    ...DEFAULT_SOUND_PREFS,
    ...stored,
    busVolumes: {
      ...DEFAULT_SOUND_PREFS.busVolumes,
      ...(stored.busVolumes || {}),
    },
  }
}

export function saveSoundPrefs(patch) {
  const cur = loadSoundPrefs()
  const next = {
    ...cur,
    ...patch,
    busVolumes: patch?.busVolumes
      ? { ...cur.busVolumes, ...patch.busVolumes }
      : cur.busVolumes,
  }
  writeJson(SOUND_KEY, next)
  return next
}
