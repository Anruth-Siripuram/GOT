// Stateless Session Journey State — NO User Accounts, NO Login, NO Personal Database
// Uses ephemeral in-memory state backed lightly by sessionStorage for the current tab visit only.

const SESSION_KEY = 'westeros_session_journey_v2'

export const EPHEMERAL_TITLES = [
  'The Wandering Raven',
  'The Unsworn',
  'The Dragonseed',
  'The Silent Wolf',
  'The Last Watcher',
  'The Citadel Seeker',
  'The Stormborn Traveler',
  'The Shadow of Oldtown',
]

export const DAY_IN_WESTEROS_SCENES = [
  {
    id: 'winterfell-dawn',
    headline: 'You wake in Winterfell beneath pale northern snow.',
    location: 'Winterfell',
    locationRoute: '/houses/stark',
    weather: 'snow',
    ruler: 'House Stark — Wardens of the North',
    nearby: ['Eddard Stark', 'Jon Snow', 'Arya Stark', 'Maester Luwin'],
    conflict: 'White ravens from the Citadel announce the end of the long summer.',
    quote: 'When the snows fall and the white winds blow, the lone wolf dies, but the pack survives.',
    suggested: { label: 'Explore Winterfell & The North', route: '/houses/stark' },
  },
  {
    id: 'kl-bells',
    headline: "Bells ring across King's Landing as banners gather on the Roseroad.",
    location: "King's Landing",
    locationRoute: '/kings-landing',
    weather: 'smoke',
    ruler: 'The Iron Throne — Red Keep',
    nearby: ['Tyrion Lannister', 'Lord Varys', 'Petyr Baelish', 'Cersei Lannister'],
    conflict: 'The Small Council debates Iron Bank debt while whispers spread through Flea Bottom.',
    quote: 'Power resides where men believe it resides. It’s a trick, a shadow on the wall.',
    suggested: { label: 'Convene the Small Council', route: '/kings-landing' },
  },
  {
    id: 'dragonstone-raven',
    headline: 'A black-winged raven arrives from volcanic Dragonstone at dusk.',
    location: 'Dragonstone',
    locationRoute: '/dragons',
    weather: 'embers',
    ruler: 'Seat of the Targaryen Heir',
    nearby: ['Daenerys Targaryen', 'Stannis Baratheon', 'Melisandre', 'Davos Seaworth'],
    conflict: 'Dragonglass veins glow beneath the Dragonmont as ancient Valyrian fires stir.',
    quote: 'Fire cannot kill a dragon.',
    suggested: { label: 'Compare the Dragons of Valyria', route: '/dragons' },
  },
  {
    id: 'wall-horn',
    headline: 'Three blasts of the horn echo across Castle Black.',
    location: 'The Wall',
    locationRoute: '/the-wall',
    weather: 'snow',
    ruler: "The Night's Watch",
    nearby: ['Jon Snow', 'Jeor Mormont', 'Samwell Tarly', 'Maester Aemon'],
    conflict: 'Rangers spot cold blue light moving beyond the Fist of the First Men.',
    quote: 'Night gathers, and now my watch begins.',
    suggested: { label: 'Stand Watch on The Wall', route: '/the-wall' },
  },
  {
    id: 'oldtown-citadel',
    headline: 'Candles flicker across the towering vaults of the Citadel in Oldtown.',
    location: 'Oldtown',
    locationRoute: '/citadel',
    weather: 'dust',
    ruler: 'House Hightower & The Conclave of Archmaesters',
    nearby: ['Samwell Tarly', 'Archmaester Marwyn', 'Leyton Hightower'],
    conflict: 'Locked glass candles burn again for the first time in a century.',
    quote: 'A mind needs books as a sword needs a whetstone, if it is to keep its edge.',
    suggested: { label: 'Enter The Citadel Library', route: '/citadel' },
  },
  {
    id: 'trident-war',
    headline: 'Warhorns sound along the Red and Green Forks of the Trident.',
    location: 'Riverrun & The Trident',
    locationRoute: '/war-room',
    weather: 'mist',
    ruler: 'Contested — War of the Five Kings',
    nearby: ['Robb Stark', 'Tywin Lannister', 'Brynden Blackfish', 'Jaime Lannister'],
    conflict: 'Five crowns contest the Seven Kingdoms across bloodied river crossings.',
    quote: 'Any man who must say, "I am the king," is no true king.',
    suggested: { label: 'Open War of the Five Kings Table', route: '/war-room' },
  },
]

export function createFreshJourney() {
  const title = EPHEMERAL_TITLES[Math.floor(Math.random() * EPHEMERAL_TITLES.length)]
  const dayScene = DAY_IN_WESTEROS_SCENES[Math.floor(Math.random() * DAY_IN_WESTEROS_SCENES.length)]

  return {
    ephemeralTitle: title,
    daySceneId: dayScene.id,
    house: 'stark',
    houseSworn: false,
    knowledgePoints: 0,
    xp: 0, // alias kept synchronized for progression/rank compatibility
    achievements: [],
    discoveries: [],
    unlockedArchives: [1], // Archive I unlocked by default; II-VII unlock via discoveries
    quizScores: {
      personalityResult: null,
      personalityCompleted: 0,
      triviaBest: 0,
      whoSaidItBest: 0,
      nameHouseBest: 0,
    },
    gameScores: {
      claimThroneWins: 0,
      throneSurvivalBest: 0,
      battleWins: 0,
      dragonRiderBest: 0,
      holdTheWallBest: 0,
      blackwaterBest: 0,
      joustWins: 0,
      duelWins: 0,
      sigilMatchBest: 0,
      masterCoinBest: 0,
      dragonEggBest: 0,
      smallCouncilWins: 0,
      kingdomTurnsBest: 0,
    },
    gamesPlayed: 0,
    gamesWon: 0,
    visitedLocations: [],
    visitedHouses: [],
    secretsFound: [],
    nightWatchOath: null,
    throneClaim: null,
    continuityMode: 'both', // 'book' | 'tv' | 'both'
    settings: {
      sound: true,
      ambience: false,
      uiSounds: true,
      animations: 'high',
      particles: true,
      reducedMotion: false,
      highValyrian: false,
      dayPhase: 'auto', // auto | dawn | day | sunset | dusk | night
    },
  }
}

export function loadSessionJourney() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY)
    if (!raw) return createFreshJourney()
    const parsed = JSON.parse(raw)
    const fresh = createFreshJourney()
    return {
      ...fresh,
      ...parsed,
      quizScores: { ...fresh.quizScores, ...(parsed.quizScores || {}) },
      gameScores: { ...fresh.gameScores, ...(parsed.gameScores || {}) },
      settings: { ...fresh.settings, ...(parsed.settings || {}) },
    }
  } catch {
    return createFreshJourney()
  }
}

export function saveSessionJourney(state) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(state))
  } catch {
    // Ephemeral fallback if sessionStorage disabled
  }
}

export function clearSessionJourney() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
  return createFreshJourney()
}
