// Dynamic Weather & Day/Night Atmospheric Mapping

export function getRouteWeather(pathname, houseId) {
  if (pathname.startsWith('/the-wall')) return 'snow'
  if (pathname.startsWith('/dragons')) return 'embers'
  if (pathname.startsWith('/kings-landing')) return 'smoke'
  if (pathname.startsWith('/iron-throne')) return 'embers'
  if (pathname.startsWith('/houses/stark') || pathname.startsWith('/houses/mormont') || pathname.startsWith('/houses/karstark') || pathname.startsWith('/houses/umber')) return 'snow'
  if (pathname.startsWith('/houses/targaryen') || pathname.startsWith('/houses/bolton')) return 'embers'
  if (pathname.startsWith('/houses/greyjoy') || pathname.startsWith('/houses/baratheon')) return 'storm'
  if (pathname.startsWith('/houses/martell') || pathname.startsWith('/houses/dayne')) return 'dust'
  if (pathname.startsWith('/houses/tyrell')) return 'petals'
  if (pathname.startsWith('/houses/arryn') || pathname.startsWith('/houses/tully')) return 'mist'

  // Subtle fallback tied to sworn house
  if (houseId === 'stark') return 'snow'
  if (houseId === 'targaryen') return 'embers'
  if (houseId === 'greyjoy' || houseId === 'baratheon') return 'storm'
  if (houseId === 'tyrell') return 'petals'
  if (houseId === 'martell') return 'dust'
  return 'dust'
}

export const DAY_PHASES = ['dawn', 'day', 'sunset', 'dusk', 'night']

export function getRouteMeta(pathname) {
  const map = [
    { match: '/', title: 'THE REALM OF WESTEROS', sub: 'A SONG OF ICE AND FIRE', sigil: 'crown' },
    { match: '/realm', title: 'THE REALM HUB', sub: 'THE SEVEN KINGDOMS & BEYOND', sigil: 'crown' },
    { match: '/rulers', title: 'WHO RULES WESTEROS?', sub: 'SOVEREIGNS OF THE IRON THRONE', sigil: 'crown' },
    { match: '/war-room', title: 'THE WAR ROOM', sub: 'WAR OF THE FIVE KINGS & GREAT COUNCIL', sigil: 'swords' },
    { match: '/citadel', title: 'THE CITADEL', sub: 'MAESTER RESEARCH ARCHIVES OF OLDTOWN', sigil: 'book' },
    { match: '/houses', title: 'THE GREAT HOUSES', sub: 'BANNERS OF THE SEVEN KINGDOMS', sigil: 'stark' },
    { match: '/characters', title: 'CHARACTERS OF WESTEROS', sub: 'KINGS, QUEENS, KNIGHTS & SHADOWS', sigil: 'crown' },
    { match: '/map', title: 'THE KNOWN WORLD', sub: 'WAR ROOM OF WESTEROS & ESSOS', sigil: 'compass' },
    { match: '/chronicles', title: "THE MAESTER'S ARCHIVE", sub: 'HISTORY & ERAS OF WESTEROS', sigil: 'book' },
    { match: '/history', title: 'HISTORY OF WESTEROS', sub: 'TEN AGES FROM THE DAWN TO THE LONG NIGHT', sigil: 'book' },
    { match: '/battles', title: 'BATTLE CHRONICLES', sub: 'FIELDS OF FIRE, BLOOD & ICE', sigil: 'swords' },
    { match: '/dragons', title: 'DRAGONS OF VALYRIA', sub: 'FIRE MADE FLESH', sigil: 'targaryen' },
    { match: '/weapons', title: 'LEGENDARY WEAPONS', sub: 'VALYRIAN STEEL & STARFORGED BLADES', sigil: 'swords' },
    { match: '/religions', title: 'FAITHS OF THE WORLD', sub: 'THE OLD GODS AND THE NEW', sigil: 'star' },
    { match: '/organizations', title: 'ORDERS & FACTIONS', sub: 'SWORN BROTHERHOODS & SECRET GUILDS', sigil: 'shield' },
    { match: '/kings-landing', title: "KING'S LANDING", sub: 'THE RED KEEP & SMALL COUNCIL', sigil: 'lannister' },
    { match: '/the-wall', title: 'THE WALL', sub: "CASTLE BLACK — THE NIGHT'S WATCH", sigil: 'nights-watch' },
    { match: '/iron-throne', title: 'THE IRON THRONE', sub: 'A THOUSAND SURRENDERED BLADES', sigil: 'crown' },
    { match: '/games', title: 'TRIALS OF WESTEROS', sub: 'GAMES OF STRATEGY, STEEL & DRAGONFIRE', sigil: 'swords' },
    { match: '/quiz', title: 'TRIAL OF IDENTITY', sub: 'WHO ARE YOU IN WESTEROS?', sigil: 'book' },
    { match: '/journey', title: 'THE CHRONICLES OF WESTEROS', sub: 'YOUR CURRENT JOURNEY THROUGH THE REALM', sigil: 'shield' },
    { match: '/profile', title: 'THE CHRONICLES OF WESTEROS', sub: 'YOUR CURRENT JOURNEY THROUGH THE REALM', sigil: 'shield' },
    { match: '/secret', title: 'THE FORBIDDEN ARCHIVES', sub: 'SEVEN SEALED TIERS OF THE CITADEL', sigil: 'targaryen' },
    { match: '/archives', title: 'THE FORBIDDEN ARCHIVES', sub: 'SEVEN SEALED TIERS OF THE CITADEL', sigil: 'targaryen' },
  ]
  const exact = map.find((m) => m.match === pathname)
  if (exact) return exact
  const prefix = map.find((m) => m.match !== '/' && pathname.startsWith(m.match))
  return prefix || { title: 'BEYOND THE WALL', sub: 'UNCHARTED TERRITORY', sigil: 'nights-watch' }
}
