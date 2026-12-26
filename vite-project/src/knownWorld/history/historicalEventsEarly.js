// Historical Timeline Scenes & 3D Map States — Eras 1 through 7 (33 Scenes)
// Every locationId & route endpoint maps strictly to verified KNOWN_WORLD_LOCATIONS IDs.

import { CANON_STATUS } from './historicalAccuracy.js'

export const HISTORICAL_EVENTS_EARLY = [
  // ═══════════════════════════════════════════════════════════
  // ERA 1 — THE DAWN AGE & THE FIRST MEN (4 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'dawn-arm-of-dorne',
    eraId: 'dawn-age',
    title: 'First Men Cross the Arm of Dorne',
    date: 'c. 12,000 BC (Approx.)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'sunspear',
    summary:
      'Bearing bronze weapons, leather shields, and great horses, the First Men migrated westward from Essos across the land bridge known as the Arm of Dorne into a continent held by the Children of the Forest.',
    significance:
      'Initiated human habitation across Westeros and sparked centuries of frontier conflict as settlers felled ancient weirwood groves.',
    characters: ['Garth Greenhand (Mythic)', 'Ancient First Men Chieftains'],
    houses: ['First Men Tribes', 'Children of the Forest'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Migration Across the Arm of Dorne', fromId: 'tyrosh', toId: 'sunspear', color: '#d4a84b' },
      { kind: 'migration', label: 'Northward Expansion into the Reach', fromId: 'sunspear', toId: 'highgarden', color: '#c9a054' },
    ],
    armies: [
      { faction: 'firstMen', label: 'First Men Migrants', fromId: 'tyrosh', toId: 'sunspear', kind: 'migration' },
      { faction: 'firstMen', label: 'Northern Settlers', fromId: 'sunspear', toId: 'storms-end', kind: 'migration' },
    ],
    castleStates: [
      { locationId: 'sunspear', state: 'founded', faction: 'firstMen', label: 'Early Landing Coast' },
      { locationId: 'gods-eye', state: 'weirwood', faction: 'children', label: 'Sacred Weirwood Groves' },
    ],
    environmentEffect: { frost: 0, darkness: 0.05, weirwoodGlow: true },
    territoryOverrides: {
      dorne: { faction: 'firstMen', approximate: true },
      reach: { faction: 'firstMen', approximate: true, disputed: true },
      stormlands: { faction: 'children', approximate: true, disputed: true },
    },
  },
  {
    id: 'dawn-hammer-of-waters',
    eraId: 'dawn-age',
    title: 'Wars of Forest & Stone — Hammer of the Waters',
    date: 'c. 10,500 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'moat-cailin',
    summary:
      'Desperate to halt the First Men’s relentless advance, greenseers of the Children of the Forest allegedly called down the Hammer of the Waters—shattering the Arm of Dorne into the Stepstones and later flooding the Neck into trackless bogs.',
    significance:
      'Permanently severed Westeros from Essos and turned the Neck into a natural choke point guarding the North.',
    characters: ['Greenseers of the Children'],
    houses: ['Children of the Forest', 'First Men Warbands'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'First Men Push North', fromId: 'highgarden', toId: 'moat-cailin', color: '#a88c5e' },
    ],
    armies: [
      { faction: 'firstMen', label: 'First Men Vanguard', fromId: 'harrenhal', toId: 'moat-cailin', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'moat-cailin', state: 'contested', faction: 'children', label: 'Flooding of the Neck' },
      { locationId: 'sunspear', state: 'burning', faction: 'firstMen', label: 'Shattering of the Arm' },
    ],
    battleMarkers: [{ locationId: 'moat-cailin', intensity: 0.9 }],
    environmentEffect: { frost: 0, darkness: 0.14, weirwoodGlow: true },
    territoryOverrides: {
      riverlands: { faction: 'firstMen', approximate: true, disputed: true },
      north: { faction: 'children', approximate: true, disputed: true },
    },
  },
  {
    id: 'dawn-the-pact',
    eraId: 'dawn-age',
    title: 'The Pact on the Isle of Faces',
    date: 'c. 10,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'gods-eye',
    summary:
      'Exhausted by millennia of war, wise leaders of the First Men and Children of the Forest met on the Isle of Faces in the Gods Eye, granting open lands to humanity and deep forests to the Children—carving faces into every weirwood to stand witness.',
    significance:
      'Established four thousand years of peace, the Order of the Green Men, and the worship of the Old Gods across Westeros.',
    characters: ['Order of the Green Men', 'First Men High Kings'],
    houses: ['First Men', 'Children of the Forest'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Spread of the Old Gods North', fromId: 'gods-eye', toId: 'winterfell', color: '#4d9e5c' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'gods-eye', state: 'weirwood', faction: 'children', label: 'The Pact · Isle of Faces' },
      { locationId: 'winterfell', state: 'weirwood', faction: 'firstMen', label: 'Ancient Godswood' },
      { locationId: 'wolfswood', state: 'weirwood', faction: 'children', label: 'Protected Deepwoods' },
    ],
    environmentEffect: { frost: 0, darkness: 0, weirwoodGlow: true },
    territoryOverrides: {
      north: { faction: 'firstMen', approximate: true },
      riverlands: { faction: 'firstMen', approximate: true },
      vale: { faction: 'firstMen', approximate: true },
      westerlands: { faction: 'firstMen', approximate: true },
      reach: { faction: 'firstMen', approximate: true },
      stormlands: { faction: 'firstMen', approximate: true },
      dorne: { faction: 'firstMen', approximate: true },
    },
  },
  {
    id: 'dawn-first-men-kingdoms',
    eraId: 'dawn-age',
    title: 'Rise of the First Men Petty Kingdoms',
    date: 'c. 9,000 BC (Approx.)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'winterfell',
    summary:
      'Across hills, river valleys, and northern barrows, hundreds of bronze-clad First Men kings—Barrow Kings, Red Kings, Marsh Kings, and First Men lords of the Reach and Rock—built early ringforts and hill holds.',
    significance:
      'Laid the ancient cultural bedrock of northern honor, guest right, and runes carved into stone.',
    characters: ['First Men Petty Kings'],
    houses: ['Early First Men Dynasties'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Northern Settlement Tracks', fromId: 'moat-cailin', toId: 'winterfell', color: '#94a3b8' },
      { kind: 'migration', label: 'Western Reach & Rock Expansion', fromId: 'highgarden', toId: 'casterly-rock', color: '#a88c5e' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'winterfell', state: 'founded', faction: 'firstMen', label: 'First Men Strongholds' },
      { locationId: 'casterly-rock', state: 'founded', faction: 'firstMen', label: 'House Casterly Seat' },
      { locationId: 'oldtown', state: 'founded', faction: 'firstMen', label: 'Battle Isle Foundation' },
    ],
    environmentEffect: { frost: 0, darkness: 0, weirwoodGlow: true },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 2 — THE LONG NIGHT (4 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'long-night-descent',
    eraId: 'long-night',
    title: 'Darkness Descends & Arrival of the Others',
    date: 'c. 8,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'lands-of-always-winter',
    summary:
      'A winter that lasted a generation plunged Westeros into endless twilight. From the uttermost north emerged the Others—pale shadows riding dead horses and raising legions of wights against every living holdfast.',
    significance:
      'Nearly extinguished humanity and the Children of the Forest across the northern realms.',
    characters: ['The Others (White Walkers)'],
    houses: ['The Others', 'First Men Kingdoms'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Advance of the Others', fromId: 'lands-of-always-winter', toId: 'winterfell', color: '#38bdf8' },
      { kind: 'army', label: 'Eastern Frozen Front', fromId: 'haunted-forest', toId: 'last-hearth', color: '#38bdf8' },
    ],
    armies: [
      { faction: 'others', label: 'Host of the Others', fromId: 'lands-of-always-winter', toId: 'winterfell', kind: 'undead' },
      { faction: 'others', label: 'Wight Column', fromId: 'frostfangs', toId: 'deepwood-motte', kind: 'undead' },
    ],
    castleStates: [
      { locationId: 'lands-of-always-winter', state: 'frozen', faction: 'others', label: 'Heart of Winter' },
      { locationId: 'winterfell', state: 'contested', faction: 'firstMen', label: 'Besieged by Darkness' },
    ],
    environmentEffect: { frost: 0.92, darkness: 0.62 },
    territoryOverrides: {
      beyondWall: { faction: 'others', approximate: true },
      north: { faction: 'others', approximate: true, disputed: true },
      riverlands: { faction: 'firstMen', approximate: true, disputed: true },
    },
  },
  {
    id: 'long-night-battle-dawn',
    eraId: 'long-night',
    title: 'The Battle for the Dawn & The Night’s Watch',
    date: 'c. 8,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'winterfell',
    summary:
      'Legend tells of the Last Hero seeking the Children of the Forest, discovering obsidian dragon-glass’s power, and rallying the first black-cloaked sworn brothers of the Night’s Watch to drive the Others back into the frozen wastes.',
    significance:
      'Broke the Long Night, restored the sun, and birthed the oldest sworn brotherhood in Westeros—the Night’s Watch.',
    characters: ['The Last Hero (Legendary)', 'First Lord Commander'],
    houses: ["Night's Watch", 'First Men', 'Children of the Forest'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Counteroffensive of the Dawn', fromId: 'winterfell', toId: 'castle-black', color: '#e6c56f' },
    ],
    armies: [
      { faction: 'stark', label: 'First Men & Night’s Watch', fromId: 'winterfell', toId: 'castle-black', kind: 'infantry' },
      { faction: 'others', label: 'Retreating Others', fromId: 'last-hearth', toId: 'haunted-forest', kind: 'undead' },
    ],
    castleStates: [
      { locationId: 'winterfell', state: 'captured', faction: 'stark', label: 'Dawn Counterattack' },
      { locationId: 'castle-black', state: 'contested', faction: 'stark', label: 'Battle for the Dawn Front' },
    ],
    battleMarkers: [
      { locationId: 'winterfell', intensity: 1.0 },
      { locationId: 'castle-black', intensity: 0.9 },
    ],
    environmentEffect: { frost: 0.65, darkness: 0.35 },
    territoryOverrides: {
      beyondWall: { faction: 'others', approximate: true },
      north: { faction: 'stark', approximate: true, disputed: true },
    },
  },
  {
    id: 'long-night-raising-wall',
    eraId: 'long-night',
    title: 'Construction of the Wall',
    date: 'c. 8,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'the-wall',
    summary:
      'To guard the realms of men forever, Bran the Builder—aided in song by giants and the ancient spells of the Children—raised a colossal 700-foot barrier of ice and stone stretching three hundred miles from sea to sea.',
    significance:
      'Created the defining northern frontier of Westeros and established Castle Black and the Watch’s nineteen forts.',
    characters: ['Brandon the Builder (Legendary)'],
    houses: ['House Stark', "Night's Watch"],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Fortifying the Wall Frontier', fromId: 'castle-black', toId: 'eastwatch', color: '#93c5fd' },
    ],
    armies: [
      { faction: 'stark', label: 'Builders & Watch Garrison', fromId: 'winterfell', toId: 'the-wall', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'the-wall', state: 'constructing', faction: 'stark', label: 'Raising the Wall' },
      { locationId: 'castle-black', state: 'founded', faction: 'stark', label: 'Watch Headquarters' },
      { locationId: 'eastwatch', state: 'founded', faction: 'stark', label: 'Eastern Sea Fort' },
    ],
    environmentEffect: { frost: 0.42, darkness: 0.14 },
    territoryOverrides: {
      beyondWall: { faction: 'others', approximate: true },
      north: { faction: 'stark', approximate: true },
    },
  },
  {
    id: 'long-night-northern-consolidation',
    eraId: 'long-night',
    title: 'Early Northern Kingdoms Consolidate',
    date: 'c. 7,500 BC (Approx.)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'dreadfort',
    summary:
      'As spring returned beneath the shadow of the Wall, House Stark at Winterfell began a centuries-long struggle against rival northern Kings—the Red Kings of House Bolton, Barrow Kings, and Marsh Kings—to unite the North.',
    significance:
      'Forged the fierce martial identity of the Kings of Winter and the enduring Stark–Bolton rivalry.',
    characters: ['Early Kings of Winter', 'Red Kings of the Dreadfort'],
    houses: ['House Stark', 'House Bolton'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Stark–Bolton Northern Wars', fromId: 'winterfell', toId: 'dreadfort', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'stark', label: 'Kings of Winter Host', fromId: 'winterfell', toId: 'dreadfort', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'winterfell', state: 'capital', faction: 'stark', label: 'Seat of the Kings of Winter' },
      { locationId: 'dreadfort', state: 'contested', faction: 'bolton', label: 'Red Kings of Bolton' },
    ],
    environmentEffect: { frost: 0.12, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 3 — THE AGE OF HEROES (4 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'heroes-bran-builder',
    eraId: 'age-of-heroes',
    title: 'Bran the Builder & Winterfell’s Foundations',
    date: 'c. 8,000–7,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'winterfell',
    summary:
      'Myth credits Brandon the Builder with raising Winterfell over natural hot springs, advising Durran Godsgrief on Storm’s End, and even inspiring the stone foundations of Oldtown’s Hightower.',
    significance:
      'Founded House Stark—one of the oldest unbroken dynasties in the Known World. Maesters caution these deeds likely span multiple generations.',
    characters: ['Bran the Builder (Legendary)', 'Durran Godsgrief (Legendary)'],
    houses: ['House Stark', 'House Durrandon', 'House Hightower'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Legendary Architect Tradition', fromId: 'winterfell', toId: 'storms-end', color: '#d4a84b' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'winterfell', state: 'founded', faction: 'stark', label: 'Winterfell Raised' },
      { locationId: 'storms-end', state: 'founded', faction: 'firstMen', label: 'Seventh Castle of Durran' },
      { locationId: 'oldtown', state: 'founded', faction: 'firstMen', label: 'Early Hightower' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'heroes-lann-clever',
    eraId: 'age-of-heroes',
    title: 'Lann the Clever Seizes Casterly Rock',
    date: 'c. 7,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'casterly-rock',
    summary:
      'Through wit rather than siege engines, the golden-haired trickster Lann the Clever outsmarted House Casterly out of their impenetrable gold-veined mountain stronghold without spilling a drop of blood.',
    significance:
      'Established House Lannister as Kings of the Rock and masters of Westeros’s richest gold mines.',
    characters: ['Lann the Clever (Legendary)'],
    houses: ['House Lannister', 'House Casterly'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'casterly-rock', state: 'captured', faction: 'lannister', label: 'House Lannister Founded' },
      { locationId: 'lannisport', state: 'founded', faction: 'lannister', label: 'Golden Harbor Grows' },
    ],
    territoryOverrides: {
      westerlands: { faction: 'lannister', approximate: true },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'heroes-garth-greenhand',
    eraId: 'age-of-heroes',
    title: 'Garth Greenhand & The Reach Kingdoms',
    date: 'c. 7,000 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'highgarden',
    summary:
      'Songs remember Garth Greenhand as the legendary High King of the First Men who made the Reach bloom; from his son Garth the Gardener sprang the Kings of the Reach at Highgarden, alongside Houses Florent, Rowan, Redwyne, and Tarly.',
    significance:
      'Explains the mythical kinship of nearly all noble Reach houses—a lineage House Tyrell later claimed through the female line.',
    characters: ['Garth Greenhand (Legendary)', 'Garth the Gardener'],
    houses: ['House Gardener', 'House Hightower', 'House Redwyne'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Gardeners Across the Reach', fromId: 'highgarden', toId: 'oldtown', color: '#6b9454' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'highgarden', state: 'capital', faction: 'firstMen', label: 'Oakenseat of the Gardeners' },
      { locationId: 'the-arbor', state: 'founded', faction: 'firstMen', label: 'Arbor Vineyards' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'heroes-grey-king',
    eraId: 'age-of-heroes',
    title: 'The Grey King & The Seastone Chair',
    date: 'c. 6,500 BC (Legendary)',
    canonStatus: CANON_STATUS.LEGENDARY,
    locationId: 'pyke',
    summary:
      'On Old Wyk and Pyke, Ironborn legend hails the Grey King who slew the sea dragon Nagga, carved the first longships, and ruled from the oily black Seastone Chair—siring the ancient Driftwood Kings.',
    significance:
      'Shaped the Ironborn Old Way, the Drowned God faith, and centuries of reaving along the Sunset Sea.',
    characters: ['The Grey King (Legendary)'],
    houses: ['House Greyjoy (Claimed Descent)', 'Ironborn Clans'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Early Ironborn Longships', fromId: 'great-wyk', toId: 'pyke', color: '#ca8a04' },
    ],
    armies: [
      { faction: 'ironborn', label: 'Ironborn Longships', fromId: 'great-wyk', toId: 'lannisport', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'pyke', state: 'capital', faction: 'ironborn', label: 'Seastone Chair' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 4 — THE ANDAL INVASION (4 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'andal-landing-vale',
    eraId: 'andal-invasion',
    title: 'Andal Crossings & Battle of the Seven Stars',
    date: 'c. 6,000–4,000 BC (Disputed)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'the-eyrie',
    summary:
      'Wielding forged iron and seven-pointed stars carved into their chests, Andal warlords sailed from Andalos across the Narrow Sea into the Fingers. Ser Artys Arryn slew the Griffin King to claim the Vale of Arryn.',
    significance:
      'Marked the arrival of iron metallurgy, knighthood, written Westerosi chronicles, and the Faith of the Seven.',
    characters: ['Ser Artys Arryn (The Winged Knight)', 'King Robar II Royce'],
    houses: ['House Arryn', 'House Royce'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Andal Migration Across the Narrow Sea', fromId: 'pentos', toId: 'gulltown', color: '#60a5fa' },
      { kind: 'army', label: 'Conquest of the Vale', fromId: 'gulltown', toId: 'the-eyrie', color: '#60a5fa' },
    ],
    armies: [
      { faction: 'andal', label: 'Andal Invasion Fleet', fromId: 'pentos', toId: 'gulltown', kind: 'fleet' },
      { faction: 'andal', label: 'Knights of Artys Arryn', fromId: 'gulltown', toId: 'the-eyrie', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'gulltown', state: 'captured', faction: 'andal', label: 'Andal Beachhead' },
      { locationId: 'the-eyrie', state: 'founded', faction: 'andal', label: 'Kingdom of Mountain & Vale' },
    ],
    battleMarkers: [{ locationId: 'the-eyrie', intensity: 0.85 }],
    environmentEffect: { frost: 0, darkness: 0 },
    territoryOverrides: {
      vale: { faction: 'andal', approximate: true },
      riverlands: { faction: 'firstMen', approximate: true, disputed: true },
    },
  },
  {
    id: 'andal-riverlands-faith',
    eraId: 'andal-invasion',
    title: 'Fall of the River Kings & Spread of the Seven',
    date: 'c. 4,500–3,000 BC (Disputed)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'riverrun',
    summary:
      'Andal hosts swept through the Trident, breaking House Mudd at Oldstones, cutting down southern weirwoods, and establishing the Starry Sept of Oldtown as the spiritual seat of the Faith of the Seven.',
    significance:
      'Replaced the Old Gods south of the Neck and fused First Men nobility with Andal knights through marriage.',
    characters: ['Tristifer IV Mudd', 'Early High Septons'],
    houses: ['House Mudd', 'House Tully', 'House Hightower'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Andal Sweep into the Trident', fromId: 'the-eyrie', toId: 'riverrun', color: '#60a5fa' },
      { kind: 'migration', label: 'Faith Established at Oldtown', fromId: 'riverrun', toId: 'oldtown', color: '#93c5fd' },
    ],
    armies: [
      { faction: 'andal', label: 'Andal Riverlands Host', fromId: 'the-eyrie', toId: 'riverrun', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'riverrun', state: 'captured', faction: 'andal', label: 'Andal Riverlands' },
      { locationId: 'oldtown', state: 'capital', faction: 'andal', label: 'Starry Sept & Citadel' },
    ],
    battleMarkers: [{ locationId: 'the-trident', intensity: 0.8 }],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'andal-moat-cailin-repulse',
    eraId: 'andal-invasion',
    title: 'Moat Cailin Holds — The North Stands Unconquered',
    date: 'c. 4,000–2,000 BC (Disputed)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'moat-cailin',
    summary:
      'Every Andal army that marched up the causeway through the Neck broke against the crannogmen and the ancient towers of Moat Cailin; King Theon Stark even sailed east to burn Andalos in reprisal.',
    significance:
      'Preserved the North as the sole realm keeping the blood of the First Men and the Old Gods unbroken.',
    characters: ['Theon Stark (The Hungry Wolf)'],
    houses: ['House Stark', 'House Reed'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Andal Assault Repulsed', fromId: 'the-twins', toId: 'moat-cailin', color: '#60a5fa' },
      { kind: 'naval', label: 'Theon Stark Reprisal Raid', fromId: 'white-harbor', toId: 'pentos', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'andal', label: 'Andal Northern Advance', fromId: 'the-twins', toId: 'moat-cailin', kind: 'infantry' },
      { faction: 'stark', label: 'Hungry Wolf Fleet', fromId: 'white-harbor', toId: 'pentos', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'moat-cailin', state: 'contested', faction: 'stark', label: 'Unbroken Shield of the North' },
    ],
    battleMarkers: [{ locationId: 'moat-cailin', intensity: 0.9 }],
    environmentEffect: { frost: 0.08, darkness: 0 },
  },
  {
    id: 'andal-seven-kingdoms',
    eraId: 'andal-invasion',
    title: 'Formation of the Seven Independent Kingdoms',
    date: 'c. 2,000 BC (Approx.)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'highgarden',
    summary:
      'Through conquest and marriage, Westeros crystallized into the Seven Kingdoms: the North (Stark), Mountain & Vale (Arryn), Isles & Rivers (Ironborn Hoares later), the Rock (Lannister), the Reach (Gardener), Stormlands (Durrandon), and Dorne.',
    significance:
      'Established the enduring regional borders and rival crowns that persisted until Aegon’s Conquest.',
    characters: ['Andal-First Men Kings'],
    houses: ['House Stark', 'House Arryn', 'House Lannister', 'House Gardener', 'House Durrandon'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'winterfell', state: 'capital', faction: 'stark', label: 'Kingdom of the North' },
      { locationId: 'casterly-rock', state: 'capital', faction: 'lannister', label: 'Kingdom of the Rock' },
      { locationId: 'highgarden', state: 'capital', faction: 'andal', label: 'Kingdom of the Reach' },
      { locationId: 'storms-end', state: 'capital', faction: 'andal', label: 'Kingdom of the Storm' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 5 — RHOYNAR MIGRATION & DORNE (3 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'rhoynar-exodus-essos',
    eraId: 'rhoynar-migration',
    title: 'Nymeria’s Ten Thousand Ships Flee Valyria',
    date: 'c. 700 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'chroyane',
    summary:
      'After the Valyrian Freehold’s 300 dragons crushed Prince Garin’s armies along the Rhoyne, Princess Nymeria of Ny Sar gathered the surviving women, children, and elders aboard ten thousand river vessels and sailed into the Summer Sea.',
    significance:
      'Preserved Rhoynish culture from extinction in one of the greatest maritime migrations in Known World history.',
    characters: ['Princess Nymeria', 'Prince Garin the Great'],
    houses: ['Rhoynar', 'Valyrian Freehold'],
    dragons: [
      { name: 'Valyrian Freehold Dragons', fromId: 'valyria', toId: 'chroyane', bodyColor: '#2d1e2f', wingColor: '#b91c1c', scale: 1.05 },
    ],
    routes: [
      { kind: 'naval', label: 'Rhoynar Flight Down the Rhoyne', fromId: 'chroyane', toId: 'volantis', color: '#ea8c3e' },
      { kind: 'naval', label: 'Voyage Across the Summer Sea', fromId: 'volantis', toId: 'summer-islands', color: '#f59e0b' },
      { kind: 'naval', label: 'Final Course to Dorne', fromId: 'summer-islands', toId: 'sunspear', color: '#ea8c3e' },
    ],
    armies: [
      { faction: 'rhoynar', label: 'Ten Thousand Ships', fromId: 'volantis', toId: 'summer-islands', kind: 'fleet' },
      { faction: 'rhoynar', label: 'Rhoynar Vanguard', fromId: 'summer-islands', toId: 'sunspear', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'chroyane', state: 'burning', faction: 'valyria', label: 'Ruined by Valyria' },
      { locationId: 'valyria', state: 'capital', faction: 'valyria', label: 'Zenith of the Freehold' },
    ],
    environmentEffect: { frost: 0, darkness: 0.08 },
  },
  {
    id: 'rhoynar-landing-sunspear',
    eraId: 'rhoynar-migration',
    title: 'Burning of the Ships & Alliance with House Martell',
    date: 'c. 700 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'sunspear',
    summary:
      'Reaching the mouth of the Greenblood, Nymeria wed Lord Mors Martell of Sunspear and ordered all ten thousand ships put to the torch so her people would never turn back—binding Rhoynar numbers to Martell steel.',
    significance:
      'Transformed a minor coastal house into the supreme dynasty of Dorne, adopting the spear piercing the sun as its sigil.',
    characters: ['Princess Nymeria', 'Lord Mors Martell'],
    houses: ['House Martell', 'Rhoynar'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Landing at the Greenblood', fromId: 'summer-islands', toId: 'sunspear', color: '#ea8c3e' },
    ],
    armies: [
      { faction: 'rhoynar', label: 'Nymeria’s Landing Fleet', fromId: 'summer-islands', toId: 'sunspear', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'sunspear', state: 'burning', faction: 'rhoynar', label: 'Ten Thousand Ships Burned' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'rhoynar-principality-dorne',
    eraId: 'rhoynar-migration',
    title: 'Nymeria’s War & Principality of Dorne',
    date: 'c. 700–680 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'yronwood',
    summary:
      'In a grueling campaign across the Red Mountains and sands, Nymeria and House Martell overcame six rival Dornish kings—including House Yronwood and House Dayne—sending defeated rivals to the Wall in golden fetters.',
    significance:
      'United Dorne as a distinct Principality ruled by equal primogeniture, destined to defy even Targaryen dragons.',
    characters: ['Princess Nymeria', 'King Yorick V Yronwood'],
    houses: ['House Martell', 'House Yronwood', 'House Dayne'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Nymeria’s Unification Campaign', fromId: 'sunspear', toId: 'yronwood', color: '#ea8c3e' },
      { kind: 'army', label: 'Submission of Starfall', fromId: 'yronwood', toId: 'starfall', color: '#f59e0b' },
    ],
    armies: [
      { faction: 'rhoynar', label: 'Martell–Rhoynar Host', fromId: 'sunspear', toId: 'yronwood', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'sunspear', state: 'capital', faction: 'rhoynar', label: 'Principality of Dorne' },
      { locationId: 'yronwood', state: 'captured', faction: 'rhoynar', label: 'Yronwood Submits' },
      { locationId: 'starfall', state: 'captured', faction: 'rhoynar', label: 'Dayne Allegiance' },
    ],
    battleMarkers: [{ locationId: 'yronwood', intensity: 0.75 }],
    territoryOverrides: {
      dorne: { faction: 'rhoynar' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // --- THE TARGARYEN EXODUS FROM VALYRIA (114 BC — 12 Years Before the Doom) ---
  {
    id: 'exodus-valyria-zenith',
    eraId: 'rhoynar-migration',
    title: 'Valyria at the Height of the Freehold',
    date: 'c. 114 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'valyria',
    summary:
      'At the zenith of its five-thousand-year empire, the Valyrian Freehold commanded forty dragonlord families, soaring fused-black-stone spires, seamless Dragon Roads, thriving harbors, and the volcanic mines of the Fourteen Flames.',
    significance:
      'Establishes the splendor and unrivaled power of Old Valyria while House Targaryen remained a lesser dragonlord house prior to their departure.',
    characters: ['Lord Aenar Targaryen', 'Daenys the Dreamer', 'Valyrian Dragonlords'],
    houses: ['Valyrian Freehold', 'House Targaryen'],
    dragons: [
      { name: 'Valyrian Freehold Dragon', fromId: 'valyria', toId: 'valyria', bodyColor: '#211c26', wingColor: '#b91c1c', scale: 1.2 },
      { name: 'Balerion (Young)', fromId: 'targaryen-manor-valyria', toId: 'valyria-spires', bodyColor: '#141416', wingColor: '#7f1d1d', scale: 1.05 },
    ],
    routes: [
      { kind: 'naval', label: 'Freehold Trade Lanes', fromId: 'valyria', toId: 'volantis', color: '#d946ef' },
    ],
    armies: [
      { faction: 'valyria', label: 'Freehold Merchant & War Galleys', fromId: 'valyria', toId: 'volantis', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'valyria', state: 'capital', faction: 'valyria', label: 'Zenith of the Freehold' },
      { locationId: 'dragonstone', state: 'founded', faction: 'valyria', label: 'Western Volcanic Outpost' },
    ],
    doomStage: 'calm-before',
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'exodus-daenys-dreamer',
    eraId: 'rhoynar-migration',
    title: 'Daenys the Dreamer’s Prophetic Vision',
    date: '114 BC — 12 Years Before the Doom',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'targaryen-manor-valyria',
    summary:
      'Maiden daughter Daenys Targaryen experienced a terrifying prophetic dream foreseeing the utter destruction of Valyria by fire. Where rival dragonlords mocked fear as cowardice, her father Lord Aenar believed her vision and acted immediately.',
    significance:
      'One of the pivotal turning points of Known World history; Daenys later recorded her visions in Signs and Portents. Exact dream imagery is a visual interpretation of documented book lore.',
    characters: ['Daenys the Dreamer', 'Lord Aenar Targaryen'],
    houses: ['House Targaryen'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'targaryen-manor-valyria', state: 'contested', faction: 'targaryen', label: 'House Targaryen Estate (Approx.)' },
      { locationId: 'fourteen-flames', state: 'burning', faction: 'valyria', label: 'Ominous Volcanic Foreshadowing' },
    ],
    doomStage: 'foreshadow',
    environmentEffect: { frost: 0, darkness: 0.22 },
  },
  {
    id: 'exodus-aenar-departure',
    eraId: 'rhoynar-migration',
    title: 'Lord Aenar’s Preparations & Departure from Valyria',
    date: '114 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'valyria-ancient-harbor',
    summary:
      'Twelve full years before any catastrophe struck, Lord Aenar Targaryen sold his holdings in the Freehold and assembled his wives, children, kinsmen, slaves, wealth, and five dragons—including the young Balerion—for a deliberate migration west.',
    significance:
      'House Targaryen left Valyria methodically during peacetime, not in panic during the Doom itself.',
    characters: ['Lord Aenar Targaryen', 'Daenys the Dreamer', 'Gaemon the Glorious'],
    houses: ['House Targaryen', 'House Velaryon', 'House Celtigar'],
    dragons: [
      { name: 'Balerion (Young)', fromId: 'valyria', toId: 'volantis', bodyColor: '#141416', wingColor: '#8b1d1d', scale: 1.08 },
      { name: 'Targaryen Dragons', fromId: 'valyria', toId: 'volantis', bodyColor: '#3a2323', wingColor: '#d97706', scale: 1.0 },
    ],
    routes: [
      { kind: 'naval', label: 'Targaryen Household Fleet Embarks', fromId: 'valyria', toId: 'volantis', color: '#dc2626' },
      { kind: 'dragon', label: 'Five Dragons Depart the Freehold', fromId: 'valyria', toId: 'volantis', color: '#f97316' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Aenar Targaryen’s Migration Fleet', fromId: 'valyria', toId: 'volantis', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'valyria-ancient-harbor', state: 'capital', faction: 'targaryen', label: 'Embarkation of House Targaryen' },
    ],
    doomStage: 'calm-before',
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'exodus-voyage-dragonstone',
    eraId: 'rhoynar-migration',
    title: 'The Voyage Across the Narrow Sea to Dragonstone',
    date: '114 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'valyria',
    summary:
      'Leaving the Valyrian Peninsula behind, Lord Aenar’s ships sailed west past Volantis, Lys, and the Stepstones into the Narrow Sea—escorted overhead by their five dragons—until the smoking volcanic citadel of Dragonstone rose from the waves.',
    significance:
      'Transplanted the last surviving lineage of Valyrian dragonlords to the very doorstep of Westeros.',
    characters: ['Lord Aenar Targaryen', 'Daenys the Dreamer', 'Gaemon the Glorious'],
    houses: ['House Targaryen'],
    dragons: [
      { name: 'Balerion', fromId: 'valyria', toId: 'dragonstone', bodyColor: '#141416', wingColor: '#8b1d1d', scale: 1.12 },
      { name: 'Targaryen Dragon', fromId: 'volantis', toId: 'dragonstone', bodyColor: '#4a2b2b', wingColor: '#ca8a04', scale: 1.0 },
    ],
    routes: [
      { kind: 'naval', label: 'Exodus Across the Summer & Narrow Seas', fromId: 'valyria', toId: 'dragonstone', color: '#dc2626' },
      { kind: 'dragon', label: 'Five Dragons Cross to Dragonstone', fromId: 'valyria', toId: 'dragonstone', color: '#f97316' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Targaryen Exodus Fleet', fromId: 'valyria', toId: 'dragonstone', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'valyria', state: 'capital', faction: 'valyria', label: 'Freehold Continues Unaware' },
      { locationId: 'dragonstone', state: 'founded', faction: 'targaryen', label: 'Volcanic Refuge Ahead' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'exodus-dragonstone-settled',
    eraId: 'rhoynar-migration',
    title: 'Establishment of House Targaryen on Dragonstone',
    date: '114 BC–102 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'dragonstone',
    summary:
      'House Targaryen claimed the volcanic island fortress of Dragonstone—the Freehold’s westernmost outpost shaped by Valyrian sorcery—ruling Blackwater Bay alongside Houses Velaryon and Celtigar for twelve peaceful years while Valyria still stood.',
    significance:
      'Turned Dragonstone into the enduring ancestral seat of House Targaryen and the future launchpad for Aegon’s Conquest.',
    characters: ['Lord Aenar the Exile', 'Daenys the Dreamer', 'Gaemon the Glorious'],
    houses: ['House Targaryen', 'House Velaryon', 'House Celtigar'],
    dragons: [
      { name: 'Balerion', fromId: 'dragonstone', toId: 'dragonstone', bodyColor: '#141416', wingColor: '#7f1d1d', scale: 1.15 },
    ],
    routes: [
      { kind: 'naval', label: 'Blackwater Bay Dominion', fromId: 'dragonstone', toId: 'driftmark', color: '#dc2626' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Dragonstone & Velaryon Patrol', fromId: 'dragonstone', toId: 'driftmark', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'dragonstone', state: 'capital', faction: 'targaryen', label: 'Seat of House Targaryen' },
      { locationId: 'driftmark', state: 'founded', faction: 'targaryen', label: 'House Velaryon Allies' },
    ],
    territoryOverrides: {
      crownlands: { faction: 'targaryen', approximate: true },
      valyria: { faction: 'valyria' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // --- THE DOOM OF VALYRIA (102 BC — 12 Years After the Targaryen Exodus) ---
  {
    id: 'doom-freehold-final-days',
    eraId: 'rhoynar-migration',
    title: 'Stage I — Valyria in the Final Days of the Freehold',
    date: '102 BC — 12 Years After the Exodus',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'valyria',
    summary:
      'Twelve years after Lord Aenar’s departure, the Valyrian Freehold still appeared invincible—its cities, Dragon Roads, ports, and towers teeming with wealth beneath the towering volcanic peaks of the Fourteen Flames.',
    significance:
      'Frames the immense scale and pride of the Valyrian civilization moments before the greatest cataclysm in Known World history.',
    characters: ['Valyrian Dragonlords'],
    houses: ['Valyrian Freehold'],
    dragons: [
      { name: 'Freehold Dragon I', fromId: 'valyria', toId: 'valyria', bodyColor: '#1c1921', wingColor: '#dc2626', scale: 1.2 },
      { name: 'Freehold Dragon II', fromId: 'valyria-spires', toId: 'fourteen-flames', bodyColor: '#2d2633', wingColor: '#d97706', scale: 1.1 },
    ],
    routes: [],
    armies: [
      { faction: 'valyria', label: 'Freehold Harbor Vessels', fromId: 'valyria', toId: 'volantis', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'valyria', state: 'capital', faction: 'valyria', label: 'Final Days of the Freehold' },
    ],
    doomStage: 'calm-before',
    environmentEffect: { frost: 0, darkness: 0.05 },
  },
  {
    id: 'doom-signs-of-catastrophe',
    eraId: 'rhoynar-migration',
    title: 'Stage II — Ominous Tremors & Signs of Catastrophe',
    date: '102 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'fourteen-flames',
    summary:
      'Skies darkened over the Valyrian Peninsula as violent earth tremors shook the mines beneath the Fourteen Flames; sulfurous smoke surged from the calderas, ash drifted over the marble plazas, and glowing magma fissures split the earth.',
    significance:
      'Visual reconstruction grounded in maester accounts of the sudden seismic onset preceding the Doom.',
    characters: ['Valyrian Freehold Citizens'],
    houses: ['Valyrian Freehold'],
    dragons: [
      { name: 'Startled Freehold Dragon', fromId: 'fourteen-flames', toId: 'valyria-spires', bodyColor: '#251e29', wingColor: '#b91c1c', scale: 1.15 },
    ],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'fourteen-flames', state: 'burning', faction: 'valyria', label: 'Fourteen Flames Destabilizing' },
      { locationId: 'valyria-spires', state: 'contested', faction: 'valyria', label: 'Earth Tremors Shake the Spires' },
    ],
    doomStage: 'tremors',
    environmentEffect: { frost: 0, darkness: 0.34 },
  },
  {
    id: 'doom-fourteen-flames-erupt',
    eraId: 'rhoynar-migration',
    title: 'Stage III — Eruption of the Fourteen Flames',
    date: '102 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'fourteen-flames',
    summary:
      'In a single catastrophic day, every hill for five hundred miles split asunder as all Fourteen Flames erupted simultaneously—hurling towering columns of ash and flame into the sky, raining molten rock, and unleashing rivers of lava across the Freehold.',
    significance:
      'The volcanic cataclysm shattered the Valyrian Peninsula itself, forever altering the geography of Essos.',
    characters: ['Valyrian Dragonlords'],
    houses: ['Valyrian Freehold'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'fourteen-flames', state: 'burning', faction: 'valyria', label: 'Simultaneous Volcanic Eruption' },
      { locationId: 'valyria', state: 'destroyed', faction: 'valyria', label: 'Peninsula Fracturing' },
    ],
    battleMarkers: [{ locationId: 'valyria', intensity: 1.35, color: '#ff5214' }],
    doomStage: 'eruption',
    environmentEffect: { frost: 0, darkness: 0.48 },
  },
  {
    id: 'doom-destruction-valyria',
    eraId: 'rhoynar-migration',
    title: 'Stage IV — Cataclysmic Destruction of Valyria',
    date: '102 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'valyria-spires',
    summary:
      'Soaring fused-stone towers collapsed into chasms of fire, ancient bridges and aqueducts shattered, molten lava swallowed the grand plazas, and boiling tidal waves surged inward as even dragons in the sky were consumed by pyroclastic storms.',
    significance:
      'Extinguished the Valyrian Freehold, the secrets of Valyrian steel forging, and thirty-nine of the forty dragonlord families. Exact casualty counts remain unknown.',
    characters: ['Lost Dragonlords of Valyria'],
    houses: ['Valyrian Freehold (Destroyed)'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'valyria-spires', state: 'destroyed', faction: 'valyria', label: 'Spires Collapsing in Fire' },
      { locationId: 'valyria-ancient-harbor', state: 'destroyed', faction: 'valyria', label: 'Harbor Swallowed by Sea' },
    ],
    battleMarkers: [{ locationId: 'valyria-spires', intensity: 1.25, color: '#ff3d00' }],
    territoryOverrides: {
      valyria: { faction: 'independent', disputed: true, approximate: true },
    },
    doomStage: 'destruction',
    environmentEffect: { frost: 0, darkness: 0.56 },
  },
  {
    id: 'doom-smoking-sea-aftermath',
    eraId: 'rhoynar-migration',
    title: 'Stage V — Aftermath: The Smoking Sea & Valyrian Ruins',
    date: '102 BC — The Century of Blood Begins',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'smoking-sea',
    summary:
      'Where the proud peninsula once stood remained only a shattered archipelago of blackened volcanic rock, fractured towers, cooled lava fields, and the boiling, ash-shrouded waters of the Smoking Sea—plunging Essos into the Century of Blood.',
    significance:
      'Left Old Valyria as the most haunted ruin in the Known World and freed the nine Free Cities from Valyrian rule.',
    characters: ['Survivors of the Free Cities'],
    houses: ['Free Cities of Essos'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'valyria', state: 'destroyed', faction: 'independent', label: 'Ruins of Old Valyria' },
      { locationId: 'smoking-sea', state: 'burning', faction: 'independent', label: 'The Smoking Sea Formed' },
    ],
    territoryOverrides: {
      valyria: { faction: 'independent', approximate: true },
      freeCities: { faction: 'independent', disputed: true },
    },
    doomStage: 'smoking-sea',
    environmentEffect: { frost: 0, darkness: 0.34 },
  },
  {
    id: 'doom-dragonstone-survival',
    eraId: 'rhoynar-migration',
    title: 'Stage VI — Survival on Dragonstone (Twelve Years After the Exodus)',
    date: '102 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'valyria',
    summary:
      'Far across the sea from the smoking ruins of Valyria, House Targaryen stood unbroken atop Dragonstone—vindicating Daenys the Dreamer’s vision from 114 BC and preserving the last dragons in the Known World for a century until Aegon’s Conquest.',
    significance:
      'Because House Targaryen departed twelve years before the Doom, they became the sole surviving dragonlords—shaping the entire future history of Westeros.',
    characters: ['Daenys the Dreamer', 'Gaemon the Glorious', 'Balerion'],
    houses: ['House Targaryen', 'House Velaryon'],
    dragons: [
      { name: 'Balerion', fromId: 'dragonstone', toId: 'dragonstone', bodyColor: '#141416', wingColor: '#8b1d1d', scale: 1.25 },
    ],
    routes: [
      { kind: 'migration', label: 'From Shattered Valyria to Surviving Dragonstone', fromId: 'valyria', toId: 'dragonstone', color: '#e6c56f' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'valyria', state: 'destroyed', faction: 'independent', label: 'Valyria in Ruins' },
      { locationId: 'dragonstone', state: 'capital', faction: 'targaryen', label: 'Last Dragonlords Survive' },
    ],
    territoryOverrides: {
      valyria: { faction: 'independent', approximate: true },
      crownlands: { faction: 'targaryen', approximate: true },
    },
    doomStage: 'smoking-sea',
    environmentEffect: { frost: 0, darkness: 0.08 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 6 — THE TARGARYEN CONQUEST (7 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'conquest-harrenhal-construction',
    eraId: 'targaryen-conquest',
    title: 'Harren the Black Raises Harrenhal',
    date: 'c. 42–2 BC (Book Canon)',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'harrenhal',
    summary:
      'For forty years King Harren Hoare of the Isles and the Rivers drained his realm of timber, stone, and labor to raise the largest castle Westeros had ever seen beside the God’s Eye—five colossal towers meant to defy every army in the Seven Kingdoms.',
    significance:
      'Completed on the very day Aegon Targaryen landed at the Blackwater, Harrenhal stood intact for barely months before Balerion reduced it to melted ruins.',
    characters: ['King Harren the Black'],
    houses: ['House Hoare'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'harrenhal', state: 'founded', faction: 'ironborn', label: 'Colossal Fortress Rising' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'conquest-aegon-landing',
    eraId: 'targaryen-conquest',
    title: 'Aegon Lands at the Blackwater',
    date: '2 BC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Sailing from Dragonstone with fewer than 1,600 men and three colossal dragons—Balerion, Vhagar, and Meraxes—Aegon Targaryen and his sisters Visenya and Rhaenys landed at the mouth of the Blackwater Rush and raised the Aegonfort atop the highest hill.',
    significance:
      'Marked the opening stroke of the Conquest and planted the seed of King’s Landing.',
    characters: ['Aegon I Targaryen', 'Visenya Targaryen', 'Rhaenys Targaryen', 'Orys Baratheon'],
    houses: ['House Targaryen', 'House Velaryon'],
    dragons: [
      { name: 'Balerion', fromId: 'dragonstone', toId: 'kings-landing', bodyColor: '#141416', wingColor: '#7f1d1d', scale: 1.35 },
      { name: 'Vhagar', fromId: 'dragonstone', toId: 'duskendale', bodyColor: '#3f4f3c', wingColor: '#6b705c', scale: 1.15 },
      { name: 'Meraxes', fromId: 'dragonstone', toId: 'rosby', bodyColor: '#cbd5e1', wingColor: '#94a3b8', scale: 1.1 },
    ],
    routes: [
      { kind: 'naval', label: 'Targaryen Crossing from Dragonstone', fromId: 'dragonstone', toId: 'kings-landing', color: '#dc2626' },
      { kind: 'dragon', label: 'Three Dragons Descend on Blackwater', fromId: 'dragonstone', toId: 'kings-landing', color: '#f97316' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Targaryen Landing Fleet', fromId: 'dragonstone', toId: 'kings-landing', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'dragonstone', state: 'capital', faction: 'targaryen', label: 'Staging Fortress' },
      { locationId: 'kings-landing', state: 'founded', faction: 'targaryen', label: 'The Aegonfort Raised' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'conquest-burning-harrenhal',
    eraId: 'targaryen-conquest',
    title: 'Burning of Harrenhal & The Last Storm',
    date: '2 BC–1 BC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'harrenhal',
    summary:
      'Refusing to kneel behind Harrenhal’s colossal stone walls, King Harren the Black mocked Aegon—only for Balerion to descend vertically out of the night sky and melt the castle’s towers into slag while Orys Baratheon slew Argilac at Storm’s End.',
    significance:
      'Ended Ironborn rule over the Riverlands, elevated Houses Tully and Baratheon, and shattered Westeros’s faith in stone castles.',
    characters: ['Aegon I Targaryen', 'Harren the Black', 'Orys Baratheon', 'Argilac the Arrogant', 'Edmyn Tully'],
    houses: ['House Targaryen', 'House Hoare', 'House Tully', 'House Baratheon'],
    dragons: [
      { name: 'Balerion', fromId: 'kings-landing', toId: 'harrenhal', bodyColor: '#141416', wingColor: '#991b1b', scale: 1.4, breathColor: '#ff5500' },
      { name: 'Meraxes', fromId: 'kings-landing', toId: 'storms-end', bodyColor: '#cbd5e1', wingColor: '#94a3b8', scale: 1.15 },
    ],
    routes: [
      { kind: 'dragon', label: 'Balerion Flies on Harrenhal', fromId: 'kings-landing', toId: 'harrenhal', color: '#f97316' },
      { kind: 'army', label: 'Orys Baratheon Marches on Storm’s End', fromId: 'kings-landing', toId: 'storms-end', color: '#dc2626' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Aegon’s Riverlands Host', fromId: 'kings-landing', toId: 'harrenhal', kind: 'infantry' },
      { faction: 'targaryen', label: 'Orys Baratheon Vanguard', fromId: 'kings-landing', toId: 'storms-end', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'harrenhal', state: 'destroyed', faction: 'targaryen', label: 'Melted by Balerion' },
      { locationId: 'storms-end', state: 'captured', faction: 'baratheon', label: 'House Baratheon Founded' },
      { locationId: 'riverrun', state: 'captured', faction: 'targaryen', label: 'House Tully Elevated' },
    ],
    battleMarkers: [
      { locationId: 'harrenhal', intensity: 1.0 },
      { locationId: 'storms-end', intensity: 0.85 },
    ],
    territoryOverrides: {
      riverlands: { faction: 'targaryen' },
      stormlands: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0.14 },
  },
  {
    id: 'conquest-field-of-fire',
    eraId: 'targaryen-conquest',
    title: 'The Field of Fire',
    date: '1 BC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'highgarden',
    summary:
      'Kings Mern IX Gardener and Loren I Lannister united 55,000 men—the largest army ever assembled in Westeros—against Aegon’s 11,000. For the only time in history, Balerion, Vhagar, and Meraxes took the field together, incinerating the Reach host.',
    significance:
      'Extinguished House Gardener, elevated House Tyrell to Highgarden, and broke the Rock and Reach in a single afternoon.',
    characters: ['Aegon I', 'Visenya', 'Rhaenys', 'Loren I Lannister', 'Mern IX Gardener', 'Harlen Tyrell'],
    houses: ['House Targaryen', 'House Lannister', 'House Gardener', 'House Tyrell'],
    dragons: [
      { name: 'Balerion', fromId: 'kings-landing', toId: 'highgarden', bodyColor: '#141416', wingColor: '#991b1b', scale: 1.4, breathColor: '#ff5500' },
      { name: 'Vhagar', fromId: 'harrenhal', toId: 'highgarden', bodyColor: '#3f4f3c', wingColor: '#6b705c', scale: 1.2, breathColor: '#ff7b1c' },
      { name: 'Meraxes', fromId: 'storms-end', toId: 'highgarden', bodyColor: '#cbd5e1', wingColor: '#94a3b8', scale: 1.15, breathColor: '#fbbf24' },
    ],
    routes: [
      { kind: 'army', label: 'Lannister–Gardener Host', fromId: 'casterly-rock', toId: 'highgarden', color: '#eab308' },
      { kind: 'dragon', label: 'Three Dragons Converge', fromId: 'kings-landing', toId: 'highgarden', color: '#f97316' },
    ],
    armies: [
      { faction: 'lannister', label: 'Two Kings Coalition (55,000)', fromId: 'casterly-rock', toId: 'highgarden', kind: 'cavalry' },
      { faction: 'targaryen', label: 'Targaryen Army', fromId: 'kings-landing', toId: 'highgarden', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'highgarden', state: 'captured', faction: 'targaryen', label: 'Tyrells Named Lords Paramount' },
      { locationId: 'casterly-rock', state: 'captured', faction: 'targaryen', label: 'Loren Lannister Kneels' },
    ],
    battleMarkers: [{ locationId: 'highgarden', intensity: 1.0 }],
    territoryOverrides: {
      riverlands: { faction: 'targaryen' },
      stormlands: { faction: 'targaryen' },
      reach: { faction: 'targaryen' },
      westerlands: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0.1 },
  },
  {
    id: 'conquest-king-who-knelt',
    eraId: 'targaryen-conquest',
    title: 'The King Who Knelt & Submission of the Vale',
    date: '1 BC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'the-trident',
    summary:
      'Marching 30,000 northmen south to the Red Fork, King Torrhen Stark beheld Aegon’s 45,000 men and three dragons and chose to lay down his ancient crown to spare his people; in the Vale, Visenya simply flew Vhagar into the Eyrie’s courtyard to win boy-king Ronnel Arryn’s submission.',
    significance:
      'Secured the North and Vale without slaughter, preserving House Stark as Wardens of the North.',
    characters: ['Torrhen Stark', 'Aegon I Targaryen', 'Visenya Targaryen', 'Sharra & Ronnel Arryn'],
    houses: ['House Stark', 'House Arryn', 'House Targaryen'],
    dragons: [
      { name: 'Vhagar', fromId: 'kings-landing', toId: 'the-eyrie', bodyColor: '#3f4f3c', wingColor: '#6b705c', scale: 1.2 },
      { name: 'Balerion', fromId: 'highgarden', toId: 'the-trident', bodyColor: '#141416', wingColor: '#991b1b', scale: 1.35 },
    ],
    routes: [
      { kind: 'army', label: 'Torrhen Stark Marches South', fromId: 'winterfell', toId: 'the-trident', color: '#94a3b8' },
      { kind: 'dragon', label: 'Visenya Flies into the Eyrie', fromId: 'kings-landing', toId: 'the-eyrie', color: '#f97316' },
    ],
    armies: [
      { faction: 'stark', label: 'Northern Host (30,000)', fromId: 'winterfell', toId: 'the-trident', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'the-trident', state: 'captured', faction: 'targaryen', label: 'Inn of the Kneeling Man' },
      { locationId: 'the-eyrie', state: 'captured', faction: 'targaryen', label: 'Vale Submits Bloodlessly' },
      { locationId: 'winterfell', state: 'captured', faction: 'targaryen', label: 'Wardens of the North' },
    ],
    territoryOverrides: {
      north: { faction: 'targaryen' },
      vale: { faction: 'targaryen' },
      riverlands: { faction: 'targaryen' },
      westerlands: { faction: 'targaryen' },
      reach: { faction: 'targaryen' },
      stormlands: { faction: 'targaryen' },
      ironIslands: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'conquest-iron-throne-founded',
    eraId: 'targaryen-conquest',
    title: 'Anointing at Oldtown & Forging of the Iron Throne',
    date: '1 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Anointed by the High Septon in Oldtown’s Starry Sept, Aegon I chose his Blackwater landing site as his capital—King’s Landing—and commanded Balerion’s breath to weld a thousand surrendered swords into the Iron Throne.',
    significance:
      'Inaugurated the Targaryen dynasty, the unified crown of Westeros, and Year 1 AC.',
    characters: ['Aegon I Targaryen', 'Visenya Targaryen', 'Rhaenys Targaryen', 'High Septon'],
    houses: ['House Targaryen', 'Faith of the Seven'],
    dragons: [
      { name: 'Balerion', fromId: 'oldtown', toId: 'kings-landing', bodyColor: '#141416', wingColor: '#991b1b', scale: 1.4, breathColor: '#ff6a00' },
    ],
    routes: [
      { kind: 'dragon', label: 'Royal Procession to the New Capital', fromId: 'oldtown', toId: 'kings-landing', color: '#dc2626' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'kings-landing', state: 'capital', faction: 'targaryen', label: 'Iron Throne Forged · Capital Founded' },
      { locationId: 'oldtown', state: 'captured', faction: 'targaryen', label: 'Starry Sept Coronation' },
    ],
    territoryOverrides: {
      north: { faction: 'targaryen' },
      vale: { faction: 'targaryen' },
      riverlands: { faction: 'targaryen' },
      westerlands: { faction: 'targaryen' },
      crownlands: { faction: 'targaryen' },
      reach: { faction: 'targaryen' },
      stormlands: { faction: 'targaryen' },
      ironIslands: { faction: 'targaryen' },
      dorne: { faction: 'rhoynar' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'conquest-dornish-resistance',
    eraId: 'targaryen-conquest',
    title: 'Unbowed, Unbent, Unbroken — Dorne Resists',
    date: '4–13 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'hellholt',
    summary:
      'Refusing pitched battle, Princess Meria Martell emptied castles and bled invading hosts in the desert. In 10 AC, a scorpion bolt felled Meraxes and Queen Rhaenys at Hellholt—forcing Aegon I to accept Dornish independence in 13 AC.',
    significance:
      'Proved that even dragonlords could be thwarted by guerrilla war; Dorne remained independent for another 174 years.',
    characters: ['Princess Meria Martell', 'Queen Rhaenys Targaryen', 'Aegon I Targaryen'],
    houses: ['House Martell', 'House Targaryen'],
    dragons: [
      { name: 'Meraxes (Fallen)', fromId: 'kings-landing', toId: 'hellholt', bodyColor: '#cbd5e1', wingColor: '#94a3b8', scale: 1.15 },
      { name: 'Balerion (Dragon’s Wroth)', fromId: 'kings-landing', toId: 'sunspear', bodyColor: '#141416', wingColor: '#991b1b', scale: 1.35, breathColor: '#ff4500' },
    ],
    routes: [
      { kind: 'dragon', label: 'First Dornish War Flights', fromId: 'kings-landing', toId: 'hellholt', color: '#dc2626' },
      { kind: 'army', label: 'Dornish Desert Guerrillas', fromId: 'sunspear', toId: 'yronwood', color: '#ea8c3e' },
    ],
    armies: [
      { faction: 'rhoynar', label: 'Dornish Spears', fromId: 'sunspear', toId: 'hellholt', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'hellholt', state: 'burning', faction: 'rhoynar', label: 'Fall of Meraxes & Rhaenys' },
      { locationId: 'sunspear', state: 'capital', faction: 'rhoynar', label: 'Unconquered Dorne' },
    ],
    battleMarkers: [{ locationId: 'hellholt', intensity: 1.0 }],
    environmentEffect: { frost: 0, darkness: 0.08 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 7 — THE TARGARYEN DYNASTY (8 scenes covering all 15 kings)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'dynasty-aenys-maegor',
    eraId: 'targaryen-dynasty',
    title: 'Aenys I, Maegor the Cruel & The Faith Militant',
    date: '37–48 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Gentle Aenys I buckled under the Faith Militant Uprising; his fierce half-brother Maegor I seized Balerion, burned the Sept of Remembrance, completed the Red Keep and Maegor’s Holdfast, and slew all its builders before dying mysteriously upon the Iron Throne.',
    significance:
      'Left behind the Red Keep’s secret tunnels and proved that brute terror alone could not rule Westeros.',
    characters: ['Aenys I Targaryen', 'Maegor I Targaryen', 'Visenya Targaryen'],
    houses: ['House Targaryen', 'Faith Militant'],
    dragons: [
      { name: 'Balerion', fromId: 'dragonstone', toId: 'kings-landing', bodyColor: '#141416', wingColor: '#991b1b', scale: 1.38, breathColor: '#ff5500' },
    ],
    routes: [
      { kind: 'dragon', label: 'Maegor’s Trial & Burning of the Sept', fromId: 'dragonstone', toId: 'kings-landing', color: '#b91c1c' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Maegor’s Royal Army', fromId: 'kings-landing', toId: 'gods-eye', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'burning', faction: 'targaryen', label: 'Red Keep Built · Faith Crushed' },
      { locationId: 'gods-eye', state: 'contested', faction: 'targaryen', label: 'Battle Beneath the Gods Eye (43 AC)' },
    ],
    battleMarkers: [{ locationId: 'gods-eye', intensity: 0.9 }],
    environmentEffect: { frost: 0, darkness: 0.12 },
  },
  {
    id: 'dynasty-jaehaerys-golden-reign',
    eraId: 'targaryen-dynasty',
    title: 'Jaehaerys I the Conciliator & The Kingsroad',
    date: '48–103 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Reigning 55 years alongside Good Queen Alysanne, Jaehaerys I reconciled the Faith, codified one unified law across Westeros, constructed the Kingsroad from Storm’s End to Castle Black, and convened the Great Council of 101 AC at Harrenhal.',
    significance:
      'The undisputed Golden Age of the Targaryen dynasty—though the Great Council of 101 AC planted the succession precedent behind the Dance.',
    characters: ['Jaehaerys I Targaryen', 'Queen Alysanne Targaryen', 'Septon Barth'],
    houses: ['House Targaryen'],
    dragons: [
      { name: 'Vermithor', fromId: 'kings-landing', toId: 'winterfell', bodyColor: '#8c6239', wingColor: '#b48a4e', scale: 1.25 },
      { name: 'Silverwing', fromId: 'kings-landing', toId: 'the-wall', bodyColor: '#d1d5db', wingColor: '#9ca3af', scale: 1.1 },
    ],
    routes: [
      { kind: 'migration', label: 'Construction of the Kingsroad', fromId: 'storms-end', toId: 'castle-black', color: '#e6c56f' },
      { kind: 'dragon', label: 'Royal Progress to Winterfell & Wall', fromId: 'kings-landing', toId: 'winterfell', color: '#f59e0b' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'kings-landing', state: 'capital', faction: 'targaryen', label: 'Golden Age of the Conciliator' },
      { locationId: 'harrenhal', state: 'founded', faction: 'targaryen', label: 'Great Council of 101 AC' },
      { locationId: 'castle-black', state: 'founded', faction: 'targaryen', label: 'Alysanne’s New Gift' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'dynasty-viserys-aegon-ii',
    eraId: 'targaryen-dynasty',
    title: 'Viserys I, Peak Dragon Power & Succession Rift',
    date: '103–129 AC',
    canonStatus: CANON_STATUS.DIVERGENCE,
    locationId: 'kings-landing',
    summary:
      'Viserys I inherited peace, full coffers, and more living dragons than at any time since Valyria. Naming his daughter Rhaenyra heir while wedding Alicent Hightower fractured court into Blacks and Greens, exploding into civil war under Aegon II.',
    significance:
      'Set the stage for the Dance of the Dragons (explored in full in Era 8).',
    characters: ['Viserys I Targaryen', 'Rhaenyra Targaryen', 'Alicent Hightower', 'Aegon II Targaryen', 'Daemon Targaryen'],
    houses: ['House Targaryen', 'House Hightower', 'House Velaryon'],
    dragons: [
      { name: 'Syrax', fromId: 'dragonstone', toId: 'kings-landing', bodyColor: '#eab308', wingColor: '#ca8a04', scale: 1.05 },
      { name: 'Caraxes', fromId: 'kings-landing', toId: 'driftmark', bodyColor: '#b91c1c', wingColor: '#7f1d1d', scale: 1.15 },
    ],
    routes: [
      { kind: 'dragon', label: 'Court Rift: Dragonstone vs. Red Keep', fromId: 'dragonstone', toId: 'kings-landing', color: '#f59e0b' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'kings-landing', state: 'capital', faction: 'greens', label: 'Green Court at Red Keep' },
      { locationId: 'dragonstone', state: 'capital', faction: 'blacks', label: 'Rhaenyra’s Seat' },
    ],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'dynasty-aegon-iii-last-dragon',
    eraId: 'targaryen-dynasty',
    title: 'Aegon III the Dragonbane & Death of the Last Dragon',
    date: '131–157 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Haunted forever by watching Sunfyre devour his mother Rhaenyra, boy-king Aegon III endured a turbulent regency and a bitter winter before ruling somberly to restore peace. In 153 AC the last stunted Targaryen dragon perished.',
    significance:
      'Ended the age of dragon-riding kings; henceforth House Targaryen ruled by statecraft, steel, and memory alone.',
    characters: ['Aegon III Targaryen', 'Viserys Targaryen (Hand)', 'Cregan Stark'],
    houses: ['House Targaryen', 'House Velaryon'],
    dragons: [],
    routes: [],
    armies: [],
    castleStates: [
      { locationId: 'kings-landing', state: 'capital', faction: 'targaryen', label: 'Last Dragon Dies (153 AC)' },
    ],
    environmentEffect: { frost: 0.14, darkness: 0.08 },
  },
  {
    id: 'dynasty-daeron-baelor-viserys-ii',
    eraId: 'targaryen-dynasty',
    title: 'Daeron I, Baelor the Blessed & Viserys II',
    date: '157–172 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'sunspear',
    summary:
      'Fourteen-year-old Daeron I ("the Young Dragon") briefly conquered Dorne without dragons before dying in a Dornish uprising; his pious brother Baelor I walked barefoot to Sunspear for peace and built the Great Sept, before brilliant statesman Viserys II steadied the realm for one brief year.',
    significance:
      'Shifted the Faith’s center from Oldtown to King’s Landing’s Great Sept of Baelor and paved the road toward Dornish union.',
    characters: ['Daeron I Targaryen', 'Baelor I Targaryen', 'Viserys II Targaryen', 'Aemon the Dragonknight'],
    houses: ['House Targaryen', 'House Martell'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Young Dragon’s Invasion of Dorne', fromId: 'kings-landing', toId: 'sunspear', color: '#dc2626' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Daeron I’s Dornish Host', fromId: 'storms-end', toId: 'sunspear', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'sunspear', state: 'contested', faction: 'rhoynar', label: 'Conquest & Rebellion (157–161 AC)' },
      { locationId: 'kings-landing', state: 'founded', faction: 'targaryen', label: 'Great Sept of Baelor Begun' },
    ],
    battleMarkers: [{ locationId: 'sunspear', intensity: 0.8 }],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'dynasty-aegon-iv-daeron-ii',
    eraId: 'targaryen-dynasty',
    title: 'Aegon IV the Unworthy & Daeron II Brings Dorne into the Realm',
    date: '172–209 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'sunspear',
    summary:
      'Corrupt King Aegon IV legitimized all his noble bastards on his deathbed—sowing five Blackfyre wars. His wise son Daeron II ("the Good") countered with diplomacy, marrying Mariah Martell and uniting Dorne peacefully with the Iron Throne in 187 AC.',
    significance:
      'Completed Aegon the Conqueror’s dream: all Seven Kingdoms finally stood united under one crown.',
    characters: ['Aegon IV Targaryen', 'Daeron II Targaryen', 'Prince Maron Martell', 'Princess Myriah Martell'],
    houses: ['House Targaryen', 'House Martell'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Double Marriage Treaty (187 AC)', fromId: 'sunspear', toId: 'kings-landing', color: '#ea8c3e' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'sunspear', state: 'captured', faction: 'targaryen', label: 'Peaceful Union with the Crown (187 AC)' },
      { locationId: 'kings-landing', state: 'capital', faction: 'targaryen', label: 'All Seven Kingdoms United' },
    ],
    territoryOverrides: {
      dorne: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'dynasty-aerys-i-maekar-aegon-v',
    eraId: 'targaryen-dynasty',
    title: 'Aerys I, Maekar I & Aegon V the Unlikely (Summerhall)',
    date: '209–259 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'storms-end',
    summary:
      'Bookish Aerys I left governance to Bloodraven through drought and plague; stern Maekar I died storming Starpike; his fourth son Aegon V ("Egg") championed the smallfolk against resistant lords before perishing in the mysterious Tragedy of Summerhall trying to hatch dragon eggs.',
    significance:
      'Decimated the senior Targaryen line at Summerhall on the very night Rhaegar Targaryen was born.',
    characters: ['Aerys I Targaryen', 'Maekar I Targaryen', 'Aegon V Targaryen', 'Ser Duncan the Tall'],
    houses: ['House Targaryen'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Royal Journey to Summerhall', fromId: 'kings-landing', toId: 'storms-end', color: '#f97316' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'storms-end', state: 'burning', faction: 'targaryen', label: 'Tragedy of Summerhall (259 AC)' },
      { locationId: 'kings-landing', state: 'capital', faction: 'targaryen', label: 'Smallfolk Reforms of Egg' },
    ],
    battleMarkers: [{ locationId: 'storms-end', intensity: 0.7 }],
    territoryOverrides: {
      dorne: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0.1 },
  },
  {
    id: 'dynasty-jaehaerys-ii-aerys-ii',
    eraId: 'targaryen-dynasty',
    title: 'Jaehaerys II & Descent of Aerys II the Mad King',
    date: '259–281 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'duskendale',
    summary:
      'Sickly Jaehaerys II crushed the last Blackfyre pretender in the Stepstones before leaving the throne to his charming son Aerys II. After six months of captivity in the Defiance of Duskendale (277 AC), Aerys spiraled into wildfire paranoia—estranging his brilliant Hand, Tywin Lannister.',
    significance:
      'Destroyed the stability of the realm and set the Tourney at Harrenhal (281 AC) on a collision course with rebellion.',
    characters: ['Jaehaerys II Targaryen', 'Aerys II Targaryen', 'Tywin Lannister', 'Barristan Selmy', 'Rhaegar Targaryen'],
    houses: ['House Targaryen', 'House Lannister', 'House Darklyn'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Defiance of Duskendale Siege', fromId: 'kings-landing', toId: 'duskendale', color: '#dc2626' },
      { kind: 'migration', label: 'Tourney at Harrenhal (281 AC)', fromId: 'kings-landing', toId: 'harrenhal', color: '#eab308' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Tywin’s Siege of Duskendale', fromId: 'kings-landing', toId: 'duskendale', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'duskendale', state: 'burning', faction: 'targaryen', label: 'Defiance of Duskendale (277 AC)' },
      { locationId: 'harrenhal', state: 'contested', faction: 'targaryen', label: 'Tourney of the False Spring (281 AC)' },
    ],
    territoryOverrides: {
      dorne: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0.08 },
  },
]
