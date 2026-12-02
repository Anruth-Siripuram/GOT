// Global Westerosi Progression, Ranks & Stat Computation

export const RANKS = [
  { name: 'Smallfolk', minXp: 0, title: 'Wanderer of the Kingsroad' },
  { name: 'Squire', minXp: 200, title: 'Sworn Apprentice of Steel' },
  { name: 'Knight', minXp: 500, title: 'Anointed Defender of the Realm' },
  { name: 'Lord', minXp: 1000, title: 'Keeper of Banner & Keep' },
  { name: 'Warden', minXp: 1800, title: 'Shield of the Great Quarters' },
  { name: 'Hand of the King', minXp: 2800, title: 'Voice of the Iron Throne' },
  { name: 'Prince / Princess', minXp: 4200, title: 'Heir of Royal Blood' },
  { name: 'King / Queen', minXp: 6000, title: 'Sovereign of the Seven Kingdoms' },
  { name: 'Dragonlord', minXp: 8500, title: 'Master of Valyrian Flame' },
  { name: 'Conqueror', minXp: 12000, title: 'Legend Carved Into History' },
]

export function getRankInfo(xp = 0) {
  let currentIndex = 0
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) currentIndex = i
  }
  const current = RANKS[currentIndex]
  const next = RANKS[currentIndex + 1] || null
  const progress = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100

  return {
    rank: current.name,
    rankTitle: current.title,
    level: currentIndex + 1,
    currentMinXp: current.minXp,
    nextRank: next ? next.name : 'Max Rank',
    nextXp: next ? next.minXp : current.minXp,
    progress,
  }
}

export const ROLE_OPTIONS = ['Knight', 'Lord', 'Maester', 'Ranger', 'Merchant', 'Advisor']

const HOUSE_STAT_BONUSES = {
  stark: { honor: 22, leadership: 14, combat: 12, cunning: 4, reputation: 12 },
  lannister: { honor: 4, leadership: 16, combat: 10, cunning: 24, reputation: 18 },
  targaryen: { honor: 10, leadership: 20, combat: 18, cunning: 12, reputation: 20 },
  baratheon: { honor: 14, leadership: 16, combat: 24, cunning: 6, reputation: 14 },
  greyjoy: { honor: 6, leadership: 12, combat: 22, cunning: 14, reputation: 10 },
  tyrell: { honor: 12, leadership: 16, combat: 8, cunning: 22, reputation: 22 },
  martell: { honor: 12, leadership: 14, combat: 18, cunning: 20, reputation: 14 },
  arryn: { honor: 24, leadership: 14, combat: 12, cunning: 10, reputation: 14 },
  tully: { honor: 20, leadership: 16, combat: 10, cunning: 10, reputation: 12 },
}

export function computePlayerStats(state) {
  const houseBonus = HOUSE_STAT_BONUSES[state.house] || { honor: 10, leadership: 10, combat: 10, cunning: 10, reputation: 10 }
  const xpBoost = Math.min(25, Math.floor((state.xp || 0) / 180))
  const achBoost = Math.min(15, (state.achievements?.length || 0) * 1.5)
  const locBoost = Math.min(12, (state.visitedLocations?.length || 0) * 1.2)

  const clamp99 = (n) => Math.min(99, Math.max(20, Math.round(n)))

  return {
    reputation: clamp99(48 + houseBonus.reputation + xpBoost * 0.9 + achBoost),
    honor: clamp99(50 + houseBonus.honor + (state.nightWatchOath ? 10 : 0) + (state.houseSworn ? 6 : 0)),
    cunning: clamp99(46 + houseBonus.cunning + (state.secretsFound?.length || 0) * 3 + locBoost * 0.5),
    combat: clamp99(48 + houseBonus.combat + (state.gamesWon || 0) * 3),
    leadership: clamp99(48 + houseBonus.leadership + xpBoost * 0.8 + locBoost * 0.6),
  }
}
