// Complete 15-Era Chronology of Westeros & The Known World
// Spans from the Dawn Age and First Men through the Final War of Game of Thrones.
// Exact dates are never fabricated where Citadel records remain approximate.

import { CANON_STATUS } from './historicalAccuracy.js'

export const HISTORICAL_TIMELINE_ERAS = [
  {
    id: 'dawn-age',
    index: 1,
    shortLabel: 'Dawn Age',
    title: 'The Dawn Age & The First Men',
    period: 'c. 12,000–8,000 BC (Approx.)',
    canonStatus: CANON_STATUS.LEGENDARY,
    accentColor: '#7cb56b',
    environmentPreset: 'ancient',
    summary:
      'Before written history, the Children of the Forest inhabited Westeros until the First Men crossed the Arm of Dorne, warring for centuries before swearing the Pact on the Isle of Faces.',
    historicalNote:
      'No written annals survive from the Dawn Age; Citadel maesters treat all dates as broad approximations.',
  },
  {
    id: 'long-night',
    index: 2,
    shortLabel: 'Long Night',
    title: 'The Long Night',
    period: 'c. 8,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    accentColor: '#7dd3fc',
    environmentPreset: 'long-night',
    summary:
      'A generation-long winter descended upon the Known World as the Others marched south from the Lands of Always Winter, repelled in the Battle for the Dawn and sealed behind the newly raised Wall.',
    historicalNote:
      'Parallel legends exist across Essos (Azor Ahai, the Bloodstone Emperor, the Five Forts of Yi Ti).',
  },
  {
    id: 'age-of-heroes',
    index: 3,
    shortLabel: 'Age of Heroes',
    title: 'The Age of Heroes',
    period: 'c. 8,000–6,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    accentColor: '#d4a84b',
    environmentPreset: 'day',
    summary:
      'Mythic founders—Bran the Builder, Lann the Clever, Garth Greenhand, Durran Godsgrief, and the Grey King—established the ancient strongholds and lineages of the First Men kingdoms.',
    historicalNote:
      'Maesters note that singers compressed millennia of separate First Men dynasties into a single heroic age.',
  },
  {
    id: 'andal-invasion',
    index: 4,
    shortLabel: 'Andal Invasion',
    title: 'The Andal Invasion',
    period: 'c. 6,000–2,000 BC (Disputed)',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#60a5fa',
    environmentPreset: 'day',
    summary:
      'Iron-armed Andals sailed from Andalos in Essos into the Fingers and the Vale, bearing the Faith of the Seven and carving out the southern kingdoms while Moat Cailin held the North.',
    historicalNote:
      'True timelines vary between maesters (6,000 BC in the septons’ texts vs. ~4,000–2,000 BC in newer Citadel studies).',
  },
  {
    id: 'rhoynar-migration',
    index: 5,
    shortLabel: 'Valyria & Doom',
    title: 'Rhoynar, Targaryen Exodus & The Doom',
    period: 'c. 700–102 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#ea8c3e',
    environmentPreset: 'dusk',
    summary:
      'From Nymeria’s Ten Thousand Ships fleeing Valyrian dragonlords (c. 700 BC) to Daenys the Dreamer’s prophetic warning and House Targaryen’s deliberate exodus to Dragonstone (114 BC), culminating twelve years later in the cataclysmic Doom of Valyria (102 BC).',
    historicalNote:
      'Recorded in The World of Ice & Fire and Fire & Blood; preserves the documented twelve-year separation between 114 BC (Exodus) and 102 BC (Doom).',
  },
  {
    id: 'targaryen-conquest',
    index: 6,
    shortLabel: 'Conquest',
    title: 'The Targaryen Conquest',
    period: '2 BC–1 AC',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#dc2626',
    environmentPreset: 'dusk',
    summary:
      'Aegon I and his sister-wives Visenya and Rhaenys launched from Dragonstone atop Balerion, Vhagar, and Meraxes—forging the Iron Throne and uniting six kingdoms while Dorne resisted.',
    historicalNote:
      'Marks Year 1 AC (After the Conquest), the foundation of the standard Westerosi calendar.',
  },
  {
    id: 'targaryen-dynasty',
    index: 7,
    shortLabel: 'Targaryen Era',
    title: 'The Targaryen Dynasty',
    period: '1 AC–283 AC',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#b91c1c',
    environmentPreset: 'day',
    summary:
      'Nearly three centuries of dragonlord kings from Aegon I and the Golden Reign of Jaehaerys I through Baelor, Daeron II, Aegon V, and the descent of Aerys II the Mad King.',
    historicalNote:
      'Covers the reigns of Aegon I, Aenys I, Maegor I, Jaehaerys I, Viserys I, Aegon II–III, Daeron I, Baelor I, Viserys II, Aegon IV, Daeron II, Aerys I, Maekar I, Aegon V, Jaehaerys II, and Aerys II.',
  },
  {
    id: 'dance-of-dragons',
    index: 8,
    shortLabel: 'The Dance',
    title: 'The Dance of the Dragons',
    period: '129–131 AC',
    canonStatus: CANON_STATUS.DIVERGENCE,
    accentColor: '#f59e0b',
    environmentPreset: 'dusk',
    summary:
      'Viserys I’s death triggered a cataclysmic Targaryen civil war between Queen Rhaenyra (The Blacks) and King Aegon II (The Greens), shattering castles and driving dragons to near extinction.',
    historicalNote:
      'Chronicles differ between Fire & Blood (Septons Eustace, Orwyle, Mushroom) and HBO’s House of the Dragon.',
  },
  {
    id: 'blackfyre-rebellions',
    index: 9,
    shortLabel: 'Blackfyres',
    title: 'Blackfyre Rebellions & Later Dynasty',
    period: '196–260 AC',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#991b1b',
    environmentPreset: 'dusk',
    summary:
      'Aegon IV’s legitimization of his Great Bastards ignited five Blackfyre rebellions—from Daemon Blackfyre at the Redgrass Field to Bloodraven’s iron statecraft, Dunk & Egg, and the War of the Ninepenny Kings.',
    historicalNote:
      'Detailed across The World of Ice & Fire and the Tales of Dunk and Egg novellas.',
  },
  {
    id: 'roberts-rebellion',
    index: 10,
    shortLabel: "Robert's War",
    title: "Robert's Rebellion",
    period: '282–283 AC',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#eab308',
    environmentPreset: 'dusk',
    summary:
      'Following Lyanna Stark’s disappearance and Aerys II’s execution of Rickard and Brandon Stark, Robert Baratheon, Eddard Stark, Jon Arryn, and Hoster Tully toppled the Targaryen dynasty.',
    historicalNote:
      'Also known as the War of the Usurper; culminated at the Ruby Ford of the Trident and the Sack of King’s Landing.',
  },
  {
    id: 'greyjoy-rebellion',
    index: 11,
    shortLabel: 'Greyjoy War',
    title: 'The Greyjoy Rebellion',
    period: '289 AC',
    canonStatus: CANON_STATUS.BOOK,
    accentColor: '#d97706',
    environmentPreset: 'day',
    summary:
      'Balon Greyjoy crowned himself King of the Iron Islands and burned the Lannister fleet at Lannisport before Stannis Baratheon shattered the Iron Fleet off Fair Isle and Robert stormed Pyke.',
    historicalNote:
      'Cemented Robert I’s rule and led to Theon Greyjoy being taken as Eddard Stark’s ward at Winterfell.',
  },
  {
    id: 'war-five-kings',
    index: 12,
    shortLabel: 'Five Kings',
    title: 'The War of the Five Kings',
    period: '298–300 AC',
    canonStatus: CANON_STATUS.DIVERGENCE,
    accentColor: '#c2410c',
    environmentPreset: 'dusk',
    summary:
      'Robert’s death fractured the realm among five rival monarchs—Joffrey, Robb Stark, Stannis, Renly, and Balon Greyjoy—yielding Blackwater Bay, the Red Wedding, and Lannister hegemony.',
    historicalNote:
      'Core events align across A Clash of Kings / A Storm of Swords and HBO Seasons 2–4, with minor character merges.',
  },
  {
    id: 'daenerys-return',
    index: 13,
    shortLabel: "Daenerys's Return",
    title: "Northern Conflict & Daenerys's Return",
    period: '300–304 AC (Diverging)',
    canonStatus: CANON_STATUS.DIVERGENCE,
    accentColor: '#f97316',
    environmentPreset: 'day',
    summary:
      'While Daenerys Targaryen forged an army liberating Slaver’s Bay before sailing west, Jon Snow rallied northern loyalists to retake Winterfell from House Bolton.',
    historicalNote:
      'Published novels end at A Dance with Dragons (300 AC); the Battle of the Bastards and Dragonstone landing belong to HBO Seasons 6–7.',
  },
  {
    id: 'great-war',
    index: 14,
    shortLabel: 'Great War',
    title: 'The Long Night & The Great War',
    period: '304–305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    accentColor: '#38bdf8',
    environmentPreset: 'long-night',
    summary:
      'The Night King breached the Wall at Eastwatch-by-the-Sea with undead Viserion and marched the Army of the Dead upon Winterfell, where the living won the decisive Battle of Winterfell.',
    historicalNote:
      'Television-only storyline from Game of Thrones Seasons 7–8; The Winds of Winter remains unpublished.',
  },
  {
    id: 'final-war',
    index: 15,
    shortLabel: 'Final War',
    title: 'The Final War & End of Game of Thrones',
    period: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    accentColor: '#a855f7',
    environmentPreset: 'dusk',
    summary:
      'Daenerys assaulted Cersei’s capital in dragonfire, destroying King’s Landing before Jon Snow ended her reign; the Great Council crowned Bran I Stark over the Six Kingdoms as the North gained independence.',
    historicalNote:
      'Strictly Television Canon (HBO Season 8). Book Canon outcomes remain unresolved after A Dance with Dragons.',
  },
]

export const HISTORICAL_ERAS_BY_ID = new Map(HISTORICAL_TIMELINE_ERAS.map((e) => [e.id, e]))
