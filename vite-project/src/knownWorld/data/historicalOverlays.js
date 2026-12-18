// Historical & Political Overlays, Eras, Character Journeys, Quartermaester-Style
// Chronology / Spoiler Scrubber, Trade Routes, Dragon Sites & Battle Markers.

export const MAP_OVERLAY_MODES = [
  { id: 'physical', label: 'Physical Geography', desc: 'Pure natural relief terrain, mountains, rivers & weather' },
  { id: 'political', label: 'Political Boundaries', desc: 'Subtle kingdom & imperial borders across the map' },
  { id: 'houses', label: 'Great Houses', desc: 'Ruling domains of Stark, Lannister, Targaryen, Tyrell & more' },
  { id: 'kingdoms', label: 'Historical Kingdoms', desc: 'Seven Kingdoms, Free Cities, Ghiscari & Yi Ti realms' },
  { id: 'journeys', label: 'Character Journeys', desc: 'Quartermaester-style tracks of Jon, Arya, Daenerys & Tyrion' },
  { id: 'battles', label: 'Major Battles', desc: 'Historic battlefields & decisive campaign arcs' },
  { id: 'dragons', label: 'Dragon Locations', desc: 'Valyrian nests, conquest flights & reborn dragon sites' },
  { id: 'trade', label: 'Trade Routes', desc: 'Kingsroad, Roseroad, Narrow Sea & Jade Sea spice lanes' },
  { id: 'settlements', label: 'Important Settlements', desc: 'All castles, citadels, Free Cities & ports highlighted' },
]

export const HISTORICAL_ERAS = [
  {
    id: 'age-of-heroes',
    label: 'Age of Heroes',
    year: 'c. 8,000 BC',
    summary: 'Hundreds of First Men realms before the Andal invasion; the Wall is raised and Old Valyria rises in the east.',
    politicalNote: 'Westeros fractured among Kings of Winter, Storm Kings, Reach Gardeners, and Casterlys.',
    canonNote: 'Shared mythic history; dates are approximate in Citadel records.',
    activeRulers: {
      north: 'Kings of Winter (Stark)',
      south: 'Independent First Men Kings',
      essos: 'Rising Valyrian Freehold & Old Ghis',
    },
  },
  {
    id: 'andal-invasion',
    label: 'Andal Invasion',
    year: 'c. 6,000–2,000 BC',
    summary: 'Andal warlords cross the Narrow Sea into the Fingers, conquering the southern kingdoms while Moat Cailin holds the North for the Old Gods.',
    politicalNote: 'Faith of the Seven spreads south of the Neck; House Arryn conquers the Vale.',
    canonNote: 'Book & World of Ice & Fire history (dates disputed by Citadel maesters).',
    activeRulers: {
      north: 'Kings of Winter (Unconquered)',
      south: 'Andal Kingdoms & Seven-Pointed Star',
      essos: 'Peak of the Valyrian Freehold',
    },
  },
  {
    id: 'conquest',
    label: "Aegon's Conquest",
    year: '1 AC',
    summary: 'Aegon I, Visenya, and Rhaenys descend from Dragonstone with Balerion, Vhagar, and Meraxes to forge the Iron Throne.',
    politicalNote: 'Six of the Seven Kingdoms bend the knee; Dorne remains independent.',
    canonNote: 'Shared Canon across ASOIAF, Fire & Blood, and HBO.',
    activeRulers: {
      north: 'Torrhen Stark (Warden)',
      south: 'Aegon I Targaryen',
      essos: 'Century of Blood Aftermath',
    },
  },
  {
    id: 'dance',
    label: 'Dance of the Dragons',
    year: '129–131 AC',
    summary: 'Contested succession between Queen Rhaenyra (Blacks) and King Aegon II (Greens) tears Westeros apart in dragonfire.',
    politicalNote: 'North, Vale, Riverlands & Velaryons back the Blacks; Westerlands, Stormlands & Oldtown back the Greens.',
    canonNote: 'Book & House of the Dragon Canon.',
    activeRulers: {
      north: 'Cregan Stark (The Blacks)',
      south: 'Contested: Rhaenyra vs. Aegon II',
      essos: 'Triarchy War in the Stepstones',
    },
  },
  {
    id: 'roberts-rebellion',
    label: "Robert's Rebellion",
    year: '282–283 AC',
    summary: 'Stark, Arryn, Tully, and Baratheon banners rise against the Mad King Aerys II, culminating at the Ruby Ford and Sack of King’s Landing.',
    politicalNote: 'Ends 283 years of Targaryen rule and establishes House Baratheon upon the Iron Throne.',
    canonNote: 'Shared Canon.',
    activeRulers: {
      north: 'Eddard Stark (Warden)',
      south: 'Aerys II → Robert I Baratheon',
      essos: 'Exiled Viserys & Infant Daenerys',
    },
  },
  {
    id: 'five-kings',
    label: 'War of the Five Kings',
    year: '298–300 AC',
    summary: 'Robert Baratheon’s death shatters the realm into five competing crowns while Daenerys hatches three dragons in Essos.',
    politicalNote: 'Starks proclaim King in the North; Lannisters hold King’s Landing; Stannis sails from Dragonstone.',
    canonNote: 'Shared Canon (Books diverge from TV after 300 AC).',
    activeRulers: {
      north: 'Robb Stark (King in the North)',
      south: 'Joffrey / Tommen (Iron Throne)',
      essos: 'Daenerys Targaryen (Slaver’s Bay)',
    },
  },
  {
    id: 'post-long-night',
    label: 'After the Long Night',
    year: '305 AC (TV)',
    summary: 'Following the Great War and destruction of King’s Landing, the Great Council elects Bran I Stark over the Six Kingdoms while the North stands independent.',
    politicalNote: 'TV Canon Only — Book Canon remains ongoing after A Dance with Dragons.',
    canonNote: 'TV Canon Only.',
    activeRulers: {
      north: 'Sansa Stark (Queen in the North · TV)',
      south: 'Bran I Stark (Six Kingdoms · TV)',
      essos: 'Bay of Dragons & Free Cities',
    },
  },
]

// Quartermaester-inspired Chronology / Spoiler Control Slider
export const CHRONOLOGY_STEPS = [
  { step: 1, label: '298 AC · Book 1 / S1', note: 'Robert visits Winterfell; Eddard rides south; Daenerys enters the Dothraki Sea.', canon: 'Shared Canon' },
  { step: 2, label: '299 AC · Book 2 / S2', note: 'War of the Five Kings erupts; Blackwater Bay burns; Daenerys reaches Qarth.', canon: 'Shared Canon' },
  { step: 3, label: '299–300 AC · Book 3 / S3–4', note: 'Red Wedding at The Twins; Battle of Castle Black; Daenerys liberates Slaver’s Bay.', canon: 'Shared Canon' },
  { step: 4, label: '300 AC · Books 4–5 / S5–6', note: 'Arya trains in Braavos; Tyrion crosses to Meereen; Stannis marches on Winterfell (Books).', canon: 'Shared Canon (Diverges)' },
  { step: 5, label: '304–305 AC · TV S7–8', note: 'Daenerys lands on Dragonstone; The Long Night at Winterfell; Great Council of 305 AC.', canon: 'TV Canon Only' },
]

// Character Journey Paths (filtered cleanly by the Chronology / Spoiler step!)
export const CHARACTER_JOURNEYS = [
  {
    id: 'daenerys',
    name: 'Daenerys Targaryen',
    color: '#e6632e',
    points: [
      { lat: 21.8, lon: -15.4, step: 1 }, // Pentos
      { lat: 26.8, lon: 56.2, step: 1 },  // Vaes Dothrak
      { lat: -10.8, lon: 63.2, step: 2 }, // Qarth
      { lat: -9.8, lon: 41.2, step: 3 },  // Astapor
      { lat: -6.6, lon: 44.8, step: 3 },  // Yunkai
      { lat: -3.2, lon: 46.5, step: 4 },  // Meereen
      { lat: 15.6, lon: -29.3, step: 5 }, // Dragonstone (TV)
      { lat: 43.2, lon: -44.2, step: 5 }, // Winterfell (TV)
      { lat: 14.2, lon: -35.8, step: 5 }, // King's Landing (TV)
    ],
  },
  {
    id: 'arya',
    name: 'Arya Stark',
    color: '#93c5fd',
    points: [
      { lat: 43.2, lon: -44.2, step: 1 }, // Winterfell
      { lat: 14.2, lon: -35.8, step: 1 }, // King's Landing
      { lat: 19.6, lon: -40.8, step: 2 }, // Harrenhal
      { lat: 27.6, lon: -45.3, step: 3 }, // The Twins
      { lat: 24.8, lon: -35.6, step: 3 }, // Vale / Bloody Gate
      { lat: 35.8, lon: -11.4, step: 4 }, // Braavos
      { lat: 43.2, lon: -44.2, step: 5 }, // Winterfell (TV)
    ],
  },
  {
    id: 'jon',
    name: 'Jon Snow',
    color: '#cbd5e1',
    points: [
      { lat: 43.2, lon: -44.2, step: 1 }, // Winterfell
      { lat: 52.1, lon: -42.0, step: 1 }, // Castle Black
      { lat: 59.0, lon: -46.5, step: 2 }, // Beyond the Wall
      { lat: 52.1, lon: -42.0, step: 3 }, // Castle Black
      { lat: 43.2, lon: -44.2, step: 4 }, // Winterfell (TV S6)
      { lat: 15.6, lon: -29.3, step: 5 }, // Dragonstone (TV)
      { lat: 14.2, lon: -35.8, step: 5 }, // King's Landing (TV)
    ],
  },
  {
    id: 'tyrion',
    name: 'Tyrion Lannister',
    color: '#f5c259',
    points: [
      { lat: 43.2, lon: -44.2, step: 1 }, // Winterfell
      { lat: 52.1, lon: -42.0, step: 1 }, // The Wall
      { lat: 24.8, lon: -35.6, step: 1 }, // The Eyrie
      { lat: 14.2, lon: -35.8, step: 2 }, // King's Landing
      { lat: 21.8, lon: -15.4, step: 4 }, // Pentos
      { lat: -6.6, lon: 7.8, step: 4 },   // Volantis
      { lat: -11.4, lon: 22.8, step: 4 }, // Valyria (TV)
      { lat: -3.2, lon: 46.5, step: 4 },  // Meereen
      { lat: 15.6, lon: -29.3, step: 5 }, // Dragonstone (TV)
    ],
  },
]

export const TERRITORY_ZONES = [
  { id: 'north-zone', name: 'The North · House Stark', lat: 42.5, lon: -44.5, radiusDeg: 9.5, color: '#9ab4c7', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'riverlands-zone', name: 'Riverlands · House Tully', lat: 22.0, lon: -44.2, radiusDeg: 5.5, color: '#5b82a8', eras: ['andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'vale-zone', name: 'The Vale · House Arryn', lat: 25.0, lon: -34.6, radiusDeg: 4.8, color: '#6b9ac4', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'westerlands-zone', name: 'Westerlands · House Lannister', lat: 15.2, lon: -53.8, radiusDeg: 5.0, color: '#c9a042', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'crownlands-zone', name: 'Crownlands · Iron Throne', lat: 14.5, lon: -35.0, radiusDeg: 4.5, color: '#a82828', eras: ['conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'reach-zone', name: 'The Reach · House Tyrell', lat: 3.5, lon: -51.5, radiusDeg: 6.2, color: '#6b9454', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'stormlands-zone', name: 'Stormlands · House Baratheon', lat: 6.5, lon: -34.2, radiusDeg: 4.8, color: '#c49b36', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'dorne-zone', name: 'Dorne · House Martell', lat: -5.2, lon: -40.5, radiusDeg: 5.8, color: '#c97236', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'free-cities-zone', name: 'The Nine Free Cities', lat: 15.0, lon: -10.0, radiusDeg: 11.0, color: '#bfa165', eras: ['andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'valyria-zone', name: 'Valyrian Freehold', lat: -10.5, lon: 22.0, radiusDeg: 8.5, color: '#d95b26', eras: ['age-of-heroes', 'andal-invasion'] },
  { id: 'dothraki-zone', name: 'Dothraki Sea', lat: 23.0, lon: 43.0, radiusDeg: 12.5, color: '#a88c4a', eras: ['conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'slavers-zone', name: "Slaver's Bay / Ghiscar", lat: -6.5, lon: 44.5, radiusDeg: 6.5, color: '#c46c3b', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
  { id: 'yiti-zone', name: 'Golden Empire of Yi Ti', lat: 4.0, lon: 88.0, radiusDeg: 12.0, color: '#c9a84c', eras: ['age-of-heroes', 'andal-invasion', 'conquest', 'dance', 'roberts-rebellion', 'five-kings', 'post-long-night'] },
]

export const OVERLAY_ARCS = [
  { type: 'trade', label: 'The Kingsroad', from: [52.1, -42.0], to: [14.2, -35.8], color: '#d4b263' },
  { type: 'trade', label: 'The Roseroad', from: [-3.2, -55.4], to: [14.2, -35.8], color: '#d4b263' },
  { type: 'trade', label: 'Narrow Sea Braavos–Capital Lane', from: [35.8, -11.4], to: [14.2, -35.8], color: '#7db4cc' },
  { type: 'trade', label: 'Summer Sea Spice Route', from: [-3.2, -55.4], to: [-6.6, 7.8], color: '#7db4cc' },
  { type: 'trade', label: 'Jade Sea Qarth–Asshai Route', from: [-10.8, 63.2], to: [-14.2, 108.4], color: '#7db4cc' },
  { type: 'trade', label: 'Valyrian Demon Road & East Trade', from: [-6.6, 7.8], to: [-3.2, 46.5], color: '#c9a054' },
  { type: 'trade', label: 'Steel Road across Dothraki Sea', from: [-3.2, 46.5], to: [26.8, 56.2], color: '#c9a054' },

  { type: 'dragons', label: 'Targaryen Exodus (Valyria → Dragonstone)', from: [-11.4, 22.8], to: [15.6, -29.3], color: '#e6632e' },
  { type: 'dragons', label: 'Aegon’s Conquest Flight', from: [15.6, -29.3], to: [19.6, -40.8], color: '#e6632e' },
  { type: 'dragons', label: 'Field of Fire Campaign', from: [14.2, -35.8], to: [4.8, -51.2], color: '#e6632e' },
  { type: 'dragons', label: 'Daenerys’s Dragon Journey (Qarth → Meereen)', from: [-10.8, 63.2], to: [-3.2, 46.5], color: '#f59e0b' },
  { type: 'dragons', label: 'Return of Dragons to Dragonstone (TV)', from: [-3.2, 46.5], to: [15.6, -29.3], color: '#f59e0b' },

  { type: 'battles', label: 'Stark March South (War of Five Kings)', from: [43.2, -44.2], to: [20.6, -46.2], color: '#c23b3b' },
  { type: 'battles', label: 'Stannis Assault on Blackwater Bay', from: [15.6, -29.3], to: [14.2, -35.8], color: '#c23b3b' },
  { type: 'battles', label: 'Dance Above the God’s Eye', from: [15.6, -29.3], to: [18.0, -40.2], color: '#c23b3b' },
  { type: 'battles', label: 'Battle of the Trident & Sack of Capital', from: [20.6, -46.2], to: [14.2, -35.8], color: '#c23b3b' },
  { type: 'battles', label: 'March Beyond the Wall', from: [52.1, -42.0], to: [68.5, -48.0], color: '#6ea8d6' },
]

export const DRAGON_HOTSPOTS = [
  { name: 'Dragonstone (Dragonmont Hatchery)', lat: 15.6, lon: -29.3 },
  { name: 'Old Valyria (Fourteen Flames)', lat: -11.4, lon: 22.8 },
  { name: 'King’s Landing (Dragonpit)', lat: 14.2, lon: -35.8 },
  { name: 'Harrenhal (Balerion’s Fire)', lat: 19.6, lon: -40.8 },
  { name: 'Meereen (Drogon, Rhaegal & Viserion)', lat: -3.2, lon: 46.5 },
  { name: 'Asshai (Shadow Lands Origins)', lat: -14.2, lon: 108.4 },
]

export const BATTLE_HOTSPOTS = [
  { name: 'Battle of Winterfell / Long Night (TV)', lat: 43.2, lon: -44.2 },
  { name: 'Battle of Castle Black', lat: 52.1, lon: -42.0 },
  { name: 'Battle of the Blackwater', lat: 14.2, lon: -35.8 },
  { name: 'Battle Above the Gods Eye', lat: 18.0, lon: -40.2 },
  { name: 'Burning of Harrenhal', lat: 19.6, lon: -40.8 },
  { name: 'The Red Wedding (The Twins)', lat: 27.6, lon: -45.3 },
  { name: 'Siege of Pyke', lat: 23.4, lon: -58.6 },
  { name: 'Siege of Meereen', lat: -3.2, lon: 46.5 },
]
