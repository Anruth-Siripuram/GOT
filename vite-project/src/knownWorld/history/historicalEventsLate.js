// Historical Timeline Scenes & 3D Map States — Eras 8 through 15 (35 Scenes)
// Strictly distinguishes Book Canon, Television Canon, and Adaptation Differences.

import { CANON_STATUS } from './historicalAccuracy.js'

export const HISTORICAL_EVENTS_LATE = [
  // ═══════════════════════════════════════════════════════════
  // ERA 8 — THE DANCE OF THE DRAGONS (6 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'dance-green-council-coronation',
    eraId: 'dance-of-dragons',
    title: 'Death of Viserys I & Crowning of Aegon II vs. Rhaenyra',
    date: '129 AC',
    canonStatus: CANON_STATUS.DIVERGENCE,
    locationId: 'kings-landing',
    summary:
      'Upon Viserys I’s death, Queen Alicent, Ser Otto Hightower, and Ser Criston Cole concealed the body and crowned Aegon II in the Dragonpit. On Dragonstone, Princess Rhaenyra was crowned Queen with Viserys’s circlet—splitting Westeros between Greens and Blacks.',
    significance:
      'Ignited the deadliest civil war in Targaryen history as ravens and dragonriders raced to claim every Great House.',
    characters: ['Rhaenyra Targaryen', 'Aegon II Targaryen', 'Alicent Hightower', 'Otto Hightower', 'Criston Cole'],
    houses: ['The Blacks', 'The Greens', 'House Hightower', 'House Velaryon'],
    dragons: [
      { name: 'Sunfyre', fromId: 'kings-landing', toId: 'kings-landing', bodyColor: '#d4a84b', wingColor: '#f59e0b', scale: 1.15 },
      { name: 'Syrax', fromId: 'dragonstone', toId: 'dragonstone', bodyColor: '#eab308', wingColor: '#ca8a04', scale: 1.1 },
    ],
    routes: [
      { kind: 'dragon', label: 'Jacaerys Flies North for the Pact', fromId: 'dragonstone', toId: 'winterfell', color: '#ef4444' },
      { kind: 'dragon', label: 'Aemond & Lucerys Race to Storm’s End', fromId: 'kings-landing', toId: 'storms-end', color: '#22c55e' },
    ],
    armies: [
      { faction: 'blacks', label: 'Velaryon Blockade Fleet', fromId: 'driftmark', toId: 'kings-landing', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'capital', faction: 'greens', label: 'Aegon II Crowned (Greens)' },
      { locationId: 'dragonstone', state: 'capital', faction: 'blacks', label: 'Rhaenyra Crowned (Blacks)' },
      { locationId: 'storms-end', state: 'contested', faction: 'greens', label: 'Death of Lucerys over Shipbreaker Bay' },
    ],
    battleMarkers: [{ locationId: 'storms-end', intensity: 0.8 }],
    environmentEffect: { frost: 0, darkness: 0.08 },
  },
  {
    id: 'dance-rooks-rest',
    eraId: 'dance-of-dragons',
    title: 'The Battle at Rook’s Rest',
    date: '129 AC',
    canonStatus: CANON_STATUS.DIVERGENCE,
    locationId: 'duskendale',
    summary:
      'Ser Criston Cole sprang a deadly Crownlands trap near Rook’s Rest. Princess Rhaenys ("the Queen Who Never Was") answered alone atop Meleys, fighting both Aegon II on Sunfyre and Aemond on Vhagar—perishing heroically while leaving Aegon II grievously burned.',
    significance:
      'First major dragon-versus-dragon battle of the war; crippled Aegon II and handed the Green regency to Aemond One-Eye.',
    characters: ['Rhaenys Targaryen', 'Aegon II Targaryen', 'Aemond Targaryen', 'Criston Cole'],
    houses: ['The Blacks', 'The Greens', 'House Velaryon'],
    dragons: [
      { name: 'Meleys (Red Queen)', fromId: 'driftmark', toId: 'duskendale', bodyColor: '#b91c1c', wingColor: '#ef4444', scale: 1.2, breathColor: '#ff4500' },
      { name: 'Vhagar', fromId: 'kings-landing', toId: 'duskendale', bodyColor: '#3f4f3c', wingColor: '#556b2f', scale: 1.45, breathColor: '#ff7b1c' },
      { name: 'Sunfyre', fromId: 'kings-landing', toId: 'duskendale', bodyColor: '#d4a84b', wingColor: '#fbbf24', scale: 1.15 },
    ],
    routes: [
      { kind: 'army', label: 'Criston Cole Crownlands March', fromId: 'kings-landing', toId: 'duskendale', color: '#22c55e' },
      { kind: 'dragon', label: 'Meleys Intercepts Green Ambush', fromId: 'driftmark', toId: 'duskendale', color: '#ef4444' },
    ],
    armies: [
      { faction: 'greens', label: 'Criston Cole’s Vanguard', fromId: 'kings-landing', toId: 'duskendale', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'duskendale', state: 'burning', faction: 'greens', label: 'Dragon Duel at Rook’s Rest' },
    ],
    battleMarkers: [{ locationId: 'duskendale', intensity: 1.0 }],
    environmentEffect: { frost: 0, darkness: 0.14 },
  },
  {
    id: 'dance-sowing-gullet',
    eraId: 'dance-of-dragons',
    title: 'Sowing of the Seeds & Battle of the Gullet',
    date: '130 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'driftmark',
    summary:
      'Prince Jacaerys opened Dragonstone’s unclaimed dragons to Valyrian-blooded dragonseeds—producing Addam Velaryon (Seasmoke), Hugh Hammer (Vermithor), Ulf White (Silverwing), and Nettles (Sheepstealer in Books). Days later, ninety Triarchy warships struck Driftmark, killing Jacaerys and Vermax.',
    significance:
      'Shattered Rhaenyra’s grief-stricken heart while giving the Blacks overwhelming aerial strength—at the perilous cost of trusting unruly dragonseeds.',
    characters: ['Jacaerys Velaryon', 'Corlys Velaryon', 'Addam Velaryon', 'Hugh Hammer', 'Ulf White'],
    houses: ['House Velaryon', 'The Blacks', 'Triarchy Fleet'],
    dragons: [
      { name: 'Vermithor', fromId: 'dragonstone', toId: 'driftmark', bodyColor: '#8c6239', wingColor: '#b48a4e', scale: 1.35, breathColor: '#ff6a00' },
      { name: 'Silverwing', fromId: 'dragonstone', toId: 'driftmark', bodyColor: '#d1d5db', wingColor: '#94a3b8', scale: 1.2 },
      { name: 'Seasmoke', fromId: 'dragonstone', toId: 'driftmark', bodyColor: '#94a3b8', wingColor: '#cbd5e1', scale: 1.1 },
    ],
    routes: [
      { kind: 'naval', label: 'Triarchy Armada Assault', fromId: 'tyrosh', toId: 'driftmark', color: '#22c55e' },
      { kind: 'dragon', label: 'Dragonseeds Strike the Fleet', fromId: 'dragonstone', toId: 'driftmark', color: '#ef4444' },
    ],
    armies: [
      { faction: 'greens', label: 'Triarchy War Fleet', fromId: 'myr', toId: 'driftmark', kind: 'fleet' },
      { faction: 'blacks', label: 'Velaryon Armada', fromId: 'dragonstone', toId: 'driftmark', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'driftmark', state: 'burning', faction: 'blacks', label: 'Spicetown Burned · Jacaerys Falls' },
      { locationId: 'dragonstone', state: 'capital', faction: 'blacks', label: 'Sowing of the Seeds' },
    ],
    battleMarkers: [{ locationId: 'driftmark', intensity: 1.0 }],
    environmentEffect: { frost: 0, darkness: 0.12 },
  },
  {
    id: 'dance-fall-kings-landing',
    eraId: 'dance-of-dragons',
    title: 'Rhaenyra Claims King’s Landing & Reach Campaign',
    date: '130 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'While Aemond marched north to empty Harrenhal, Daemon and Rhaenyra descended on King’s Landing with six dragons, capturing the capital and executing Otto Hightower as Larys Strong smuggled Aegon II away. Meanwhile Lord Ormund Hightower and Daeron the Daring advanced through the Reach.',
    significance:
      'Placed Rhaenyra briefly on the Iron Throne, yet harsh wartime taxes and betrayal at Tumbleton soon turned the capital against her.',
    characters: ['Rhaenyra Targaryen', 'Daemon Targaryen', 'Alicent Hightower', 'Ormund Hightower', 'Daeron Targaryen'],
    houses: ['The Blacks', 'The Greens', 'House Hightower'],
    dragons: [
      { name: 'Caraxes', fromId: 'harrenhal', toId: 'kings-landing', bodyColor: '#b91c1c', wingColor: '#7f1d1d', scale: 1.25 },
      { name: 'Syrax', fromId: 'dragonstone', toId: 'kings-landing', bodyColor: '#eab308', wingColor: '#ca8a04', scale: 1.15 },
      { name: 'Tessarion', fromId: 'oldtown', toId: 'tumbleton', bodyColor: '#2563eb', wingColor: '#60a5fa', scale: 1.1 },
    ],
    routes: [
      { kind: 'dragon', label: 'Blacks Seize King’s Landing', fromId: 'dragonstone', toId: 'kings-landing', color: '#ef4444' },
      { kind: 'army', label: 'Hightower Host Marches on Tumbleton', fromId: 'oldtown', toId: 'tumbleton', color: '#22c55e' },
    ],
    armies: [
      { faction: 'greens', label: 'Ormund Hightower’s Reach Army', fromId: 'oldtown', toId: 'tumbleton', kind: 'infantry' },
      { faction: 'blacks', label: 'Winter Wolves & Riverlords', fromId: 'riverrun', toId: 'tumbleton', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'captured', faction: 'blacks', label: 'Rhaenyra Sits the Iron Throne' },
      { locationId: 'tumbleton', state: 'burning', faction: 'greens', label: 'Tumbleton Betrayals & Heroism of Addam' },
    ],
    battleMarkers: [{ locationId: 'tumbleton', intensity: 0.95 }],
    territoryOverrides: {
      crownlands: { faction: 'blacks', disputed: true },
      reach: { faction: 'greens', disputed: true },
    },
    environmentEffect: { frost: 0, darkness: 0.1 },
  },
  {
    id: 'dance-gods-eye',
    eraId: 'dance-of-dragons',
    title: 'The Battle Above the Gods Eye',
    date: '130 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'gods-eye',
    summary:
      'Having terrorized the Riverlands atop Vhagar, Prince Aemond met his uncle Prince Daemon riding Caraxes above the lake of the Gods Eye. Locked in a spiraling plunge, Daemon leaped midair to drive Valyrian steel Dark Sister through Aemond’s sapphire eye as both dragons crashed into the boiling waters.',
    significance:
      'Eliminated the two deadliest dragonriders of the war and ended Vhagar’s 181-year reign as the largest living dragon.',
    characters: ['Daemon Targaryen', 'Aemond Targaryen', 'Alys Rivers'],
    houses: ['The Blacks', 'The Greens'],
    dragons: [
      { name: 'Caraxes (The Blood Wyrm)', fromId: 'harrenhal', toId: 'gods-eye', bodyColor: '#b91c1c', wingColor: '#991b1b', scale: 1.25, breathColor: '#ff3b00' },
      { name: 'Vhagar', fromId: 'riverrun', toId: 'gods-eye', bodyColor: '#3f4f3c', wingColor: '#556b2f', scale: 1.48, breathColor: '#ff8c00' },
    ],
    routes: [
      { kind: 'dragon', label: 'Duel Above the Gods Eye', fromId: 'harrenhal', toId: 'gods-eye', color: '#f97316' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'gods-eye', state: 'burning', faction: 'blacks', label: 'Caraxes & Vhagar Fall Together' },
      { locationId: 'harrenhal', state: 'contested', faction: 'greens', label: 'Alys Rivers Holds Harrenhal' },
    ],
    battleMarkers: [{ locationId: 'gods-eye', intensity: 1.0 }],
    environmentEffect: { frost: 0, darkness: 0.18 },
  },
  {
    id: 'dance-aftermath-hour-of-wolf',
    eraId: 'dance-of-dragons',
    title: 'Storming of the Dragonpit & Hour of the Wolf',
    date: '130–131 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Rioters slaughtered five dragons in the Dragonpit, driving Rhaenyra back to Dragonstone where Aegon II fed her to Sunfyre. Soon Aegon II was poisoned as Cregan Stark’s massive northern army marched into King’s Landing, delivering stern justice during the Hour of the Wolf and crowning Rhaenyra’s son Aegon III.',
    significance:
      'Ended the Dance of the Dragons with House Targaryen crippled, nearly all dragons dead, and rival branches wed through Aegon III and Jaehaera.',
    characters: ['Cregan Stark', 'Aegon III Targaryen', 'Corlys Velaryon', 'Larys Strong'],
    houses: ['House Stark', 'House Targaryen', 'House Velaryon'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Cregan Stark’s Northern Host Marches South', fromId: 'winterfell', toId: 'kings-landing', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'stark', label: 'Hour of the Wolf Army', fromId: 'moat-cailin', toId: 'kings-landing', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'destroyed', faction: 'targaryen', label: 'Dragonpit Ruined · Aegon III Crowned' },
      { locationId: 'dragonstone', state: 'burning', faction: 'greens', label: 'Death of Queen Rhaenyra' },
    ],
    territoryOverrides: {
      north: { faction: 'targaryen' },
      riverlands: { faction: 'targaryen' },
      vale: { faction: 'targaryen' },
      westerlands: { faction: 'targaryen' },
      crownlands: { faction: 'targaryen' },
      reach: { faction: 'targaryen' },
      stormlands: { faction: 'targaryen' },
      ironIslands: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0.08, darkness: 0.14 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 9 — BLACKFYRE REBELLIONS & DUNK AND EGG (4 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'blackfyre-redgrass-field',
    eraId: 'blackfyre-rebellions',
    title: 'First Blackfyre Rebellion — Battle of the Redgrass Field',
    date: '196 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'bitterbridge',
    summary:
      'Bearing the Conqueror’s Valyrian blade Blackfyre, Daemon Blackfyre rallied half the Reach and ambitious marcher lords against King Daeron II. At the Redgrass Field, Bloodraven’s Raven’s Teeth archers slew Daemon and his twin sons while Baelor Breakspear and Maekar crushed Bittersteel’s flank.',
    significance:
      'Saved Daeron II’s throne, drove Bittersteel to found the Golden Company in Essos, and forged Bloodraven’s fearsome reputation.',
    characters: ['Daemon I Blackfyre', 'Brynden Rivers (Bloodraven)', 'Baelor Breakspear', 'Maekar Targaryen', 'Aegor Bittersteel'],
    houses: ['House Targaryen', 'House Blackfyre', 'House Martell'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Blackfyre Rebel Advance', fromId: 'highgarden', toId: 'bitterbridge', color: '#1f2937' },
      { kind: 'army', label: 'Baelor Breakspear’s Dornish Hammer', fromId: 'sunspear', toId: 'bitterbridge', color: '#dc2626' },
      { kind: 'naval', label: 'Bittersteel Exiles to Tyrosh', fromId: 'storms-end', toId: 'tyrosh', color: '#4b5563' },
    ],
    armies: [
      { faction: 'blackfyre', label: 'Daemon Blackfyre’s Rebels', fromId: 'highgarden', toId: 'bitterbridge', kind: 'cavalry' },
      { faction: 'targaryen', label: 'Loyalist Host & Raven’s Teeth', fromId: 'kings-landing', toId: 'bitterbridge', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'bitterbridge', state: 'burning', faction: 'targaryen', label: 'Redgrass Field (196 AC)' },
      { locationId: 'tyrosh', state: 'founded', faction: 'blackfyre', label: 'Exile & Golden Company Roots' },
    ],
    battleMarkers: [{ locationId: 'bitterbridge', intensity: 1.0 }],
    environmentEffect: { frost: 0, darkness: 0.1 },
  },
  {
    id: 'blackfyre-dunk-and-egg',
    eraId: 'blackfyre-rebellions',
    title: 'Tourney at Ashford Meadow & Tales of Dunk and Egg',
    date: '209–212 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'ashford',
    summary:
      'Hedge knight Ser Duncan the Tall and his secret royal squire Egg (young Aegon V) defended a puppeteer in a Trial of Seven at Ashford Meadow—tragically costing Crown Prince Baelor Breakspear’s life—before later thwarting the Second Blackfyre Rebellion at Whitewalls.',
    significance:
      'Altered the Targaryen succession forever and shaped the compassionate future King Aegon V through life among the smallfolk.',
    characters: ['Ser Duncan the Tall', 'Aegon V ("Egg")', 'Baelor Breakspear', 'Brynden Rivers (Bloodraven)'],
    houses: ['House Targaryen', 'House Ashford'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Dunk & Egg Wander Westeros', fromId: 'ashford', toId: 'gods-eye', color: '#e6c56f' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Bloodraven Suppresses Whitewalls', fromId: 'kings-landing', toId: 'gods-eye', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'ashford', state: 'contested', faction: 'targaryen', label: 'Trial of Seven at Ashford (209 AC)' },
      { locationId: 'gods-eye', state: 'captured', faction: 'targaryen', label: 'Whitewalls Razed (212 AC)' },
    ],
    territoryOverrides: {
      reach: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'blackfyre-third-fourth',
    eraId: 'blackfyre-rebellions',
    title: 'Third & Fourth Blackfyre Rebellions & Bloodraven’s Exile',
    date: '219–236 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Bittersteel and the Golden Company launched two more invasions across the Narrow Sea—both shattered by Targaryen steel, culminating in Ser Duncan slaying Daemon III at Wendwater Bridge. Earlier, Aegon V sent Bloodraven to the Wall for executing a Blackfyre claimant under safe conduct.',
    significance:
      'Sent Brynden Rivers north to Castle Black—and eventually beyond the Wall to become the Three-Eyed Crow.',
    characters: ['Brynden Rivers (Bloodraven)', 'Aegon V Targaryen', 'Ser Duncan the Tall', 'Aegor Bittersteel'],
    houses: ['House Targaryen', 'Golden Company', "Night's Watch"],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Golden Company Landings', fromId: 'tyrosh', toId: 'kings-landing', color: '#4b5563' },
      { kind: 'migration', label: 'Bloodraven Sent to the Wall (233 AC)', fromId: 'kings-landing', toId: 'castle-black', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'blackfyre', label: 'Golden Company Invasion', fromId: 'tyrosh', toId: 'storms-end', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'castle-black', state: 'founded', faction: 'stark', label: 'Bloodraven Takes the Black' },
      { locationId: 'kings-landing', state: 'capital', faction: 'targaryen', label: 'Crown Defeats Pretenders' },
    ],
    battleMarkers: [{ locationId: 'kings-landing', intensity: 0.7 }],
    territoryOverrides: {
      reach: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'blackfyre-ninepenny-kings',
    eraId: 'blackfyre-rebellions',
    title: 'War of the Ninepenny Kings in the Stepstones',
    date: '260 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'tyrosh',
    summary:
      'Maelys the Monstrous—last male Blackfyre—forged the Band of Nine in Essos to invade Westeros. King Jaehaerys II carried the war preemptively to the Stepstones, where young Ser Barristan Selmy slew Maelys in single combat alongside young Tywin Lannister, Steffon Baratheon, and Brynden Tully.',
    significance:
      'Ended the male Blackfyre line and forged the friendships and rivalries of the generation that later fought Robert’s Rebellion.',
    characters: ['Barristan Selmy', 'Maelys the Monstrous', 'Tywin Lannister', 'Brynden Tully', 'Aerys Targaryen'],
    houses: ['House Targaryen', 'House Lannister', 'House Baratheon', 'House Tully', 'Golden Company'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Westerosi Expedition to the Stepstones', fromId: 'kings-landing', toId: 'tyrosh', color: '#dc2626' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Royal Expeditionary Fleet', fromId: 'storms-end', toId: 'tyrosh', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'tyrosh', state: 'burning', faction: 'targaryen', label: 'Maelys Slain · Stepstones Won' },
    ],
    battleMarkers: [{ locationId: 'tyrosh', intensity: 0.9 }],
    territoryOverrides: {
      reach: { faction: 'targaryen' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 10 — ROBERT'S REBELLION (5 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'rebellion-spark-arryn',
    eraId: 'roberts-rebellion',
    title: 'Execution of the Starks & Jon Arryn Raises His Banners',
    date: '282 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'the-eyrie',
    summary:
      'After Prince Rhaegar vanished with Lyanna Stark, King Aerys II murdered Lord Rickard Stark by wildfire and strangled Brandon Stark in the Red Keep—then demanded the heads of Eddard Stark and Robert Baratheon. Jon Arryn refused and called his banners in the Vale.',
    significance:
      'Shattered the feudal compact of the Iron Throne and united Stark, Arryn, Baratheon, and Tully in open rebellion.',
    characters: ['Jon Arryn', 'Eddard Stark', 'Robert Baratheon', 'Aerys II Targaryen', 'Rickard Stark'],
    houses: ['House Arryn', 'House Stark', 'House Baratheon', 'House Tully'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Rebel Alliance Rallies', fromId: 'winterfell', toId: 'riverrun', color: '#eab308' },
      { kind: 'army', label: 'Robert Marches from Storm’s End', fromId: 'storms-end', toId: 'ashford', color: '#eab308' },
    ],
    armies: [
      { faction: 'rebels', label: 'Northern & Vale Banners', fromId: 'winterfell', toId: 'riverrun', kind: 'infantry' },
      { faction: 'rebels', label: 'Robert’s Stormlands Host', fromId: 'storms-end', toId: 'ashford', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'the-eyrie', state: 'capital', faction: 'rebels', label: 'Jon Arryn Calls the Banners' },
      { locationId: 'kings-landing', state: 'burning', faction: 'targaryen', label: 'Execution of Rickard & Brandon Stark' },
      { locationId: 'storms-end', state: 'contested', faction: 'rebels', label: 'Stannis Holds Under Tyrell Siege' },
    ],
    environmentEffect: { frost: 0, darkness: 0.08 },
  },
  {
    id: 'rebellion-battle-of-bells',
    eraId: 'roberts-rebellion',
    title: 'Battle of the Bells & Riverrun Marriages',
    date: '283 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'riverrun',
    summary:
      'Wounded after Ashford, Robert hid in Stoney Sept while Lord Jon Connington hunted house-to-house—only for Eddard Stark and Hoster Tully’s armies to burst into the town and rout the royalists. At Riverrun, Ned wed Catelyn and Jon Arryn wed Lysa Tully.',
    significance:
      'Locked the Riverlands firmly into the rebel coalition and forced Aerys II to recall Rhaegar Targaryen to command the royalist host.',
    characters: ['Robert Baratheon', 'Eddard Stark', 'Hoster Tully', 'Jon Connington'],
    houses: ['House Baratheon', 'House Stark', 'House Tully', 'House Targaryen'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Rebel Forces Converge in Riverlands', fromId: 'the-eyrie', toId: 'riverrun', color: '#eab308' },
    ],
    armies: [
      { faction: 'rebels', label: 'United Rebel Coalition', fromId: 'riverrun', toId: 'the-trident', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'riverrun', state: 'capital', faction: 'rebels', label: 'Tully–Stark–Arryn Alliance' },
    ],
    battleMarkers: [{ locationId: 'riverrun', intensity: 0.85 }],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'rebellion-trident',
    eraId: 'roberts-rebellion',
    title: 'The Battle of the Trident',
    date: '283 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'the-trident',
    summary:
      'At the Ruby Ford where the Green and Red Forks meet, 40,000 royalists under Prince Rhaegar clashed with 35,000 rebels. In the churning river shallows, Robert Baratheon shattered Rhaegar’s ruby-encrusted breastplate with a single blow of his warhammer.',
    significance:
      'Decisive military turning point of Robert’s Rebellion; shattered the royalist army and sealed the doom of House Targaryen.',
    characters: ['Robert Baratheon', 'Rhaegar Targaryen', 'Eddard Stark', 'Barristan Selmy', 'Lewyn Martell'],
    houses: ['House Baratheon', 'House Stark', 'House Targaryen', 'House Martell'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Rhaegar’s Royalist Army', fromId: 'kings-landing', toId: 'the-trident', color: '#dc2626' },
      { kind: 'army', label: 'Rebel Charge at the Ruby Ford', fromId: 'riverrun', toId: 'the-trident', color: '#eab308' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Rhaegar’s Royalists (40,000)', fromId: 'kings-landing', toId: 'the-trident', kind: 'cavalry' },
      { faction: 'rebels', label: 'Robert’s Rebel Army (35,000)', fromId: 'riverrun', toId: 'the-trident', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'the-trident', state: 'burning', faction: 'rebels', label: 'Ruby Ford · Death of Rhaegar' },
    ],
    battleMarkers: [{ locationId: 'the-trident', intensity: 1.0 }],
    territoryOverrides: {
      riverlands: { faction: 'rebels' },
    },
    environmentEffect: { frost: 0, darkness: 0.12 },
  },
  {
    id: 'rebellion-sack-kings-landing',
    eraId: 'roberts-rebellion',
    title: 'The Sack of King’s Landing & Death of Aerys II',
    date: '283 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Arriving first at the capital’s gates with 12,000 Westermen, Tywin Lannister was admitted as a supposed ally—then unleashed a brutal sack. As Aerys II ordered pyromancers to burn the city with wildfire, Ser Jaime Lannister slew his king beneath the Iron Throne.',
    significance:
      'Ended 283 years of Targaryen rule while leaving deep moral scars (the murder of Elia Martell and her children) that haunted Westeros for decades.',
    characters: ['Tywin Lannister', 'Jaime Lannister', 'Aerys II Targaryen', 'Eddard Stark', 'Elia Martell'],
    houses: ['House Lannister', 'House Targaryen', 'House Stark', 'House Martell'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Tywin Lannister Races to the Capital', fromId: 'casterly-rock', toId: 'kings-landing', color: '#b91c1c' },
      { kind: 'army', label: 'Eddard Stark’s Vanguard Arrives', fromId: 'the-trident', toId: 'kings-landing', color: '#eab308' },
    ],
    armies: [
      { faction: 'lannister', label: 'Westerlands Host (12,000)', fromId: 'casterly-rock', toId: 'kings-landing', kind: 'cavalry' },
      { faction: 'rebels', label: 'Eddard Stark’s Column', fromId: 'the-trident', toId: 'kings-landing', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'burning', faction: 'baratheon', label: 'Sack of King’s Landing · Kingslayer' },
    ],
    battleMarkers: [{ locationId: 'kings-landing', intensity: 1.0 }],
    territoryOverrides: {
      crownlands: { faction: 'baratheon' },
      westerlands: { faction: 'baratheon' },
    },
    environmentEffect: { frost: 0, darkness: 0.15 },
  },
  {
    id: 'rebellion-tower-of-joy-coronation',
    eraId: 'roberts-rebellion',
    title: 'Tower of Joy, Exile of Viserys & Robert I Crowned',
    date: '283 AC',
    canonStatus: CANON_STATUS.DIVERGENCE,
    locationId: 'tower-of-joy',
    summary:
      'Eddard Stark lifted the siege of Storm’s End and rode into the Red Mountains, battling three legendary Kingsguard at the Tower of Joy to find dying Lyanna Stark ("Promise me, Ned"). Meanwhile infant Daenerys and Viserys fled Dragonstone to Braavos as Robert I wed Cersei Lannister.',
    significance:
      'Established the Baratheon dynasty over the Seven Kingdoms and set Jon Snow’s hidden parentage in motion.',
    characters: ['Eddard Stark', 'Howland Reed', 'Arthur Dayne', 'Lyanna Stark', 'Robert Baratheon', 'Daenerys Targaryen'],
    houses: ['House Baratheon', 'House Stark', 'House Targaryen'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Ned Rides to Storm’s End & Dorne', fromId: 'kings-landing', toId: 'tower-of-joy', color: '#94a3b8' },
      { kind: 'naval', label: 'Viserys & Infant Daenerys Flee to Braavos', fromId: 'dragonstone', toId: 'braavos', color: '#dc2626' },
    ],
    armies: [
      { faction: 'targaryen', label: 'Exile Ship to Braavos', fromId: 'dragonstone', toId: 'braavos', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'tower-of-joy', state: 'destroyed', faction: 'stark', label: 'Skirmish at the Tower of Joy' },
      { locationId: 'kings-landing', state: 'capital', faction: 'baratheon', label: 'King Robert I Baratheon' },
    ],
    territoryOverrides: {
      north: { faction: 'baratheon' },
      riverlands: { faction: 'baratheon' },
      vale: { faction: 'baratheon' },
      westerlands: { faction: 'baratheon' },
      crownlands: { faction: 'baratheon' },
      reach: { faction: 'baratheon' },
      stormlands: { faction: 'baratheon' },
      dorne: { faction: 'baratheon' },
      ironIslands: { faction: 'baratheon' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 11 — THE GREYJOY REBELLION (3 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'greyjoy-burning-lannisport',
    eraId: 'greyjoy-rebellion',
    title: 'Balon Crowns Himself & Burning of Lannisport',
    date: '289 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'lannisport',
    summary:
      'Assuming Robert’s new throne lacked support, Lord Balon Greyjoy declared Ironborn independence. Euron and Victarion Greyjoy led a surprise dusk strike into Lannisport harbor, burning the entire Lannister fleet at anchor.',
    significance:
      'Gave the Ironborn initial command of the Sunset Sea and galvanized every Great House behind King Robert I.',
    characters: ['Balon Greyjoy', 'Victarion Greyjoy', 'Euron Greyjoy', 'Tywin Lannister'],
    houses: ['House Greyjoy', 'House Lannister'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Iron Fleet Surprise Raid on Lannisport', fromId: 'pyke', toId: 'lannisport', color: '#ca8a04' },
      { kind: 'naval', label: 'Rodrik Greyjoy Strikes Seagard', fromId: 'pyke', toId: 'seagard', color: '#ca8a04' },
    ],
    armies: [
      { faction: 'ironborn', label: 'Iron Fleet (Lannisport Raid)', fromId: 'pyke', toId: 'lannisport', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'lannisport', state: 'burning', faction: 'ironborn', label: 'Lannister Fleet Burned' },
      { locationId: 'pyke', state: 'capital', faction: 'ironborn', label: 'Balon’s Driftwood Crown' },
    ],
    battleMarkers: [{ locationId: 'lannisport', intensity: 0.9 }],
    environmentEffect: { frost: 0, darkness: 0.08 },
  },
  {
    id: 'greyjoy-fair-isle',
    eraId: 'greyjoy-rebellion',
    title: 'Stannis Shatters the Iron Fleet off Fair Isle',
    date: '289 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'pyke',
    summary:
      'Sailing the Royal Fleet around Dorne to link with Redwyne warships from the Arbor, Stannis Baratheon trapped Victarion Greyjoy’s Iron Fleet in the narrow strait off Fair Isle—destroying the Ironborn at sea for the first time in living memory.',
    significance:
      'Broke Ironborn naval supremacy and opened the Iron Islands to royal invasion.',
    characters: ['Stannis Baratheon', 'Victarion Greyjoy', 'Paxter Redwyne'],
    houses: ['House Baratheon', 'House Redwyne', 'House Greyjoy'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Royal & Redwyne Fleet Sails North', fromId: 'the-arbor', toId: 'pyke', color: '#d4a84b' },
    ],
    armies: [
      { faction: 'baratheon', label: 'Stannis’s Royal Armada', fromId: 'the-arbor', toId: 'pyke', kind: 'fleet' },
      { faction: 'ironborn', label: 'Victarion’s Iron Fleet', fromId: 'lannisport', toId: 'pyke', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'great-wyk', state: 'captured', faction: 'baratheon', label: 'Stannis Takes Great Wyk' },
    ],
    battleMarkers: [{ locationId: 'great-wyk', intensity: 0.95 }],
    environmentEffect: { frost: 0, darkness: 0.06 },
  },
  {
    id: 'greyjoy-siege-pyke',
    eraId: 'greyjoy-rebellion',
    title: 'Storming of Pyke & Balon’s Surrender',
    date: '289 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'pyke',
    summary:
      'Robert Baratheon and Eddard Stark landed on Pyke, battered down its curtain wall with siege engines, and stormed the breach behind Thoros of Myr’s flaming sword and young Jorah Mormont. Defeated, Balon knelt and surrendered his surviving son Theon as Eddard Stark’s ward.',
    significance:
      'United the Seven Kingdoms behind Robert I and placed Theon Greyjoy at Winterfell for the next decade.',
    characters: ['Robert Baratheon', 'Eddard Stark', 'Thoros of Myr', 'Jorah Mormont', 'Balon Greyjoy', 'Theon Greyjoy'],
    houses: ['House Baratheon', 'House Stark', 'House Greyjoy'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Theon Taken North to Winterfell', fromId: 'pyke', toId: 'winterfell', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'baratheon', label: 'Robert & Ned’s Assault Force', fromId: 'seagard', toId: 'pyke', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'pyke', state: 'captured', faction: 'baratheon', label: 'Walls Breached · Balon Kneels' },
    ],
    battleMarkers: [{ locationId: 'pyke', intensity: 1.0 }],
    territoryOverrides: {
      ironIslands: { faction: 'baratheon' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 12 — THE WAR OF THE FIVE KINGS (6 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'wot5k-five-claims',
    eraId: 'war-five-kings',
    title: 'Death of Robert & Five Rival Kings Rise',
    date: '298–299 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'Following Robert Baratheon’s death and Eddard Stark’s execution at the Great Sept of Baelor, Westeros splintered among five crowns: Joffrey Lannister-Baratheon in King’s Landing, Robb Stark ("King in the North"), Stannis on Dragonstone, Renly backed by Highgarden, and Balon Greyjoy on Pyke.',
    significance:
      'Plunged every region from the Neck to Storm’s End into simultaneous civil war.',
    characters: ['Joffrey Baratheon', 'Robb Stark', 'Stannis Baratheon', 'Renly Baratheon', 'Balon Greyjoy'],
    houses: ['House Stark', 'House Lannister', 'House Baratheon', 'House Tyrell', 'House Greyjoy'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Robb Stark Marches South', fromId: 'winterfell', toId: 'riverrun', color: '#94a3b8' },
      { kind: 'army', label: 'Tywin Invades the Riverlands', fromId: 'casterly-rock', toId: 'harrenhal', color: '#b91c1c' },
      { kind: 'army', label: 'Renly’s 100,000 Reach–Stormlands Host', fromId: 'highgarden', toId: 'storms-end', color: '#4ade80' },
    ],
    armies: [
      { faction: 'stark', label: 'Robb Stark’s Northern Host', fromId: 'winterfell', toId: 'riverrun', kind: 'cavalry' },
      { faction: 'lannister', label: 'Tywin Lannister’s Army', fromId: 'casterly-rock', toId: 'harrenhal', kind: 'infantry' },
      { faction: 'renly', label: 'Renly & Tyrell Host', fromId: 'highgarden', toId: 'storms-end', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'capital', faction: 'lannister', label: 'Joffrey I (Iron Throne)' },
      { locationId: 'riverrun', state: 'capital', faction: 'stark', label: 'Robb Proclaimed King in the North' },
      { locationId: 'dragonstone', state: 'capital', faction: 'stannis', label: 'Stannis Claims the Throne' },
      { locationId: 'storms-end', state: 'contested', faction: 'renly', label: 'Renly Assassinated by Shadow' },
    ],
    environmentEffect: { frost: 0, darkness: 0.06 },
  },
  {
    id: 'wot5k-whispering-wood-oxcross',
    eraId: 'war-five-kings',
    title: 'Whispering Wood & Robb’s Westerlands Campaign',
    date: '298–299 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'riverrun',
    summary:
      'Outmaneuvering Tywin Lannister at the Green Fork, Robb Stark crushed the siege of Riverrun and captured Jaime Lannister in the Whispering Wood—then slipped past the Golden Tooth via a goat track to smash Stafford Lannister’s host at Oxcross.',
    significance:
      'Established the Young Wolf as an unbeaten field commander while Tywin scrambled to protect the Westerlands.',
    characters: ['Robb Stark', 'Brynden Tully', 'Jaime Lannister', 'Tywin Lannister'],
    houses: ['House Stark', 'House Tully', 'House Lannister'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Robb’s Flanking Raid into Westerlands', fromId: 'riverrun', toId: 'lannisport', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'stark', label: 'Young Wolf Cavalry', fromId: 'riverrun', toId: 'ashemark', kind: 'cavalry' },
      { faction: 'lannister', label: 'Tywin at Harrenhal', fromId: 'harrenhal', toId: 'riverrun', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'riverrun', state: 'captured', faction: 'stark', label: 'Jaime Captured · Siege Broken' },
      { locationId: 'ashemark', state: 'captured', faction: 'stark', label: 'Westerlands Raided' },
    ],
    battleMarkers: [
      { locationId: 'riverrun', intensity: 0.9 },
      { locationId: 'golden-tooth', intensity: 0.85 },
    ],
    territoryOverrides: {
      westerlands: { faction: 'lannister', disputed: true },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'wot5k-ironborn-north',
    eraId: 'war-five-kings',
    title: 'Ironborn Invasion & Fall of Winterfell',
    date: '299 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'winterfell',
    summary:
      'Spurning Robb’s offer of alliance, Balon Greyjoy invaded the undefended North: Victarion seized Moat Cailin, Asha took Deepwood Motte, and Theon Greyjoy stunned the realm by capturing Winterfell—soon burned by Ramsay Snow’s treacherous Boltons.',
    significance:
      'Cut off Robb Stark from his homeland and triggered the chain of decisions that broke his northern war effort.',
    characters: ['Theon Greyjoy', 'Asha Greyjoy', 'Victarion Greyjoy', 'Ramsay Bolton', 'Bran Stark'],
    houses: ['House Greyjoy', 'House Stark', 'House Bolton'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Ironborn Strike Moat Cailin & Deepwood', fromId: 'pyke', toId: 'deepwood-motte', color: '#ca8a04' },
      { kind: 'army', label: 'Theon & Ramsay at Winterfell', fromId: 'deepwood-motte', toId: 'winterfell', color: '#e11d48' },
    ],
    armies: [
      { faction: 'ironborn', label: 'Ironborn Longships', fromId: 'pyke', toId: 'moat-cailin', kind: 'fleet' },
      { faction: 'bolton', label: 'Ramsay’s Dreadfort Riders', fromId: 'dreadfort', toId: 'winterfell', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'winterfell', state: 'burning', faction: 'bolton', label: 'Sack & Burning of Winterfell' },
      { locationId: 'moat-cailin', state: 'captured', faction: 'ironborn', label: 'Victarion Seals the Neck' },
      { locationId: 'deepwood-motte', state: 'captured', faction: 'ironborn', label: 'Asha Takes Deepwood Motte' },
    ],
    battleMarkers: [{ locationId: 'winterfell', intensity: 0.9 }],
    territoryOverrides: {
      north: { faction: 'stark', disputed: true },
    },
    environmentEffect: { frost: 0.08, darkness: 0.1 },
  },
  {
    id: 'wot5k-blackwater',
    eraId: 'war-five-kings',
    title: 'Battle of the Blackwater',
    date: '299 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'kings-landing',
    summary:
      'With 200 warships and 20,000 men, Stannis Baratheon stormed Blackwater Bay. Acting Hand Tyrion Lannister unleashed an inferno of green wildfire and a massive harbor boom chain (Books), holding the Mud Gate until Tywin Lannister and House Tyrell thundered into Stannis’s rear.',
    significance:
      'Saved the Lannister throne, cemented the Lannister–Tyrell alliance, and forced Stannis to retreat to Dragonstone.',
    characters: ['Tyrion Lannister', 'Stannis Baratheon', 'Davos Seaworth', 'Tywin Lannister', 'Loras Tyrell'],
    houses: ['House Lannister', 'House Tyrell', 'House Baratheon of Dragonstone'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Stannis’s Assault Fleet', fromId: 'storms-end', toId: 'kings-landing', color: '#f59e0b' },
      { kind: 'army', label: 'Tywin & Tyrell Relief Charge', fromId: 'bitterbridge', toId: 'kings-landing', color: '#b91c1c' },
    ],
    armies: [
      { faction: 'stannis', label: 'Stannis’s Armada (200 Ships)', fromId: 'storms-end', toId: 'kings-landing', kind: 'fleet' },
      { faction: 'lannister', label: 'Lannister–Tyrell Relief Army', fromId: 'bitterbridge', toId: 'kings-landing', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'wildfire', faction: 'lannister', label: 'Wildfire on Blackwater Bay' },
    ],
    battleMarkers: [{ locationId: 'kings-landing', intensity: 1.0, color: '#22c55e' }],
    territoryOverrides: {
      reach: { faction: 'lannister' },
      crownlands: { faction: 'lannister' },
      stormlands: { faction: 'lannister', disputed: true },
    },
    environmentEffect: { frost: 0, darkness: 0.22 },
  },
  {
    id: 'wot5k-red-wedding',
    eraId: 'war-five-kings',
    title: 'The Red Wedding at The Twins',
    date: '299 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'the-twins',
    summary:
      'Seeking passage north to reclaim Winterfell, Robb Stark attended Edmure Tully’s wedding at the Twins. In utter violation of guest right, Walder Frey and Roose Bolton—backed secretly by Tywin Lannister—slaughtered Robb, Catelyn, and thousands of northern bannermen.',
    significance:
      'Destroyed the Kingdom of the North and Riverlands, installed Roose Bolton as Warden of the North, and left deep blood feuds.',
    characters: ['Robb Stark', 'Catelyn Stark', 'Walder Frey', 'Roose Bolton', 'Tywin Lannister'],
    houses: ['House Stark', 'House Tully', 'House Frey', 'House Bolton', 'House Lannister'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Robb’s Final March to the Twins', fromId: 'riverrun', toId: 'the-twins', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'bolton', label: 'Bolton–Frey Betrayal', fromId: 'harrenhal', toId: 'the-twins', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'the-twins', state: 'burning', faction: 'lannister', label: 'The Red Wedding' },
      { locationId: 'riverrun', state: 'contested', faction: 'lannister', label: 'Riverlands Besieged' },
    ],
    battleMarkers: [{ locationId: 'the-twins', intensity: 1.0 }],
    territoryOverrides: {
      north: { faction: 'bolton', disputed: true },
      riverlands: { faction: 'lannister', disputed: true },
      reach: { faction: 'lannister' },
    },
    environmentEffect: { frost: 0, darkness: 0.16 },
  },
  {
    id: 'wot5k-castle-black-stannis',
    eraId: 'war-five-kings',
    title: 'Battle Beneath the Wall & Purple Wedding',
    date: '300 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'castle-black',
    summary:
      'As Joffrey Baratheon was poisoned at his wedding in King’s Landing and Tywin Lannister died at Tyrion’s hand, Mance Rayder hurled 100,000 Free Folk against Castle Black—only for Stannis Baratheon to sail unexpectedly to Eastwatch and rout the wildling host to save the realm.',
    significance:
      'Closed the main War of the Five Kings while pivoting Westeros’s true struggle northward to the Wall and Winterfell.',
    characters: ['Jon Snow', 'Mance Rayder', 'Stannis Baratheon', 'Tyrion Lannister', 'Olenna Tyrell'],
    houses: ["Night's Watch", 'House Baratheon of Dragonstone', 'House Lannister'],
    dragons: [],
    routes: [
      { kind: 'naval', label: 'Stannis Sails North to the Wall', fromId: 'dragonstone', toId: 'eastwatch', color: '#f59e0b' },
      { kind: 'army', label: 'Free Folk March on Castle Black', fromId: 'haunted-forest', toId: 'castle-black', color: '#94a3b8' },
    ],
    armies: [
      { faction: 'stannis', label: 'Stannis’s Relief Cavalry', fromId: 'eastwatch', toId: 'castle-black', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'castle-black', state: 'captured', faction: 'stannis', label: 'Stannis Breaks Wildling Siege' },
      { locationId: 'kings-landing', state: 'contested', faction: 'lannister', label: 'Tommen I · Death of Tywin' },
    ],
    battleMarkers: [{ locationId: 'castle-black', intensity: 0.95 }],
    territoryOverrides: {
      north: { faction: 'bolton', disputed: true },
      riverlands: { faction: 'lannister' },
      reach: { faction: 'lannister' },
    },
    environmentEffect: { frost: 0.2, darkness: 0.08 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 13 — NORTHERN CONFLICT & DAENERYS'S RETURN (4 scenes)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'return-slavers-bay',
    eraId: 'daenerys-return',
    title: 'Liberation of Slaver’s Bay & Rise of Daenerys',
    date: '299–300 AC',
    canonStatus: CANON_STATUS.BOOK,
    locationId: 'meereen',
    summary:
      'Across Essos, Daenerys Targaryen won the Unsullied in Astapor’s flames, freed Yunkai, and toppled the Great Masters of Meereen with her growing dragons Drogon, Rhaegal, and Viserion—forging a vast liberation army.',
    significance:
      'Transformed the exiled princess into a continental conqueror poised to reclaim the Seven Kingdoms.',
    characters: ['Daenerys Targaryen', 'Barristan Selmy', 'Grey Worm', 'Missandei', 'Jorah Mormont', 'Tyrion Lannister'],
    houses: ['House Targaryen', 'Unsullied', 'Second Sons'],
    dragons: [
      { name: 'Drogon', fromId: 'astapor', toId: 'meereen', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.2, breathColor: '#ff6a00' },
      { name: 'Rhaegal', fromId: 'yunkai', toId: 'meereen', bodyColor: '#1d3b27', wingColor: '#634f23', scale: 1.05 },
      { name: 'Viserion', fromId: 'yunkai', toId: 'meereen', bodyColor: '#cfc2a5', wingColor: '#b38b42', scale: 1.0 },
    ],
    routes: [
      { kind: 'army', label: 'March of Liberation across Slaver’s Bay', fromId: 'astapor', toId: 'meereen', color: '#f97316' },
    ],
    armies: [
      { faction: 'daenerys', label: 'Unsullied & Freedmen Host', fromId: 'astapor', toId: 'meereen', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'astapor', state: 'burning', faction: 'daenerys', label: 'Unsullied Freed' },
      { locationId: 'yunkai', state: 'captured', faction: 'daenerys', label: 'Mhysa · Yunkai Yields' },
      { locationId: 'meereen', state: 'capital', faction: 'daenerys', label: 'Queen of Meereen' },
    ],
    battleMarkers: [{ locationId: 'meereen', intensity: 0.85 }],
    environmentEffect: { frost: 0, darkness: 0 },
  },
  {
    id: 'return-battle-bastards',
    eraId: 'daenerys-return',
    title: 'Battle of the Bastards & Starks Retake Winterfell',
    date: '303 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'winterfell',
    summary:
      'In the television series (as the novels remain paused before Stannis’s battle outside Winterfell), Jon Snow, Sansa Stark, Tormund, and northern loyalists clashed with Ramsay Bolton’s army—snatching victory when the Knights of the Vale smashed the Bolton encirclement.',
    significance:
      'Restored House Stark to Winterfell and saw the northern lords proclaim Jon Snow King in the North (TV).',
    characters: ['Jon Snow', 'Sansa Stark', 'Ramsay Bolton', 'Tormund Giantsbane', 'Petyr Baelish'],
    houses: ['House Stark', 'House Bolton', 'House Arryn', 'Free Folk'],
    dragons: [],
    routes: [
      { kind: 'army', label: 'Jon Snow & Free Folk March South', fromId: 'castle-black', toId: 'winterfell', color: '#94a3b8' },
      { kind: 'army', label: 'Knights of the Vale Charge North', fromId: 'moat-cailin', toId: 'winterfell', color: '#60a5fa' },
    ],
    armies: [
      { faction: 'stark', label: 'Stark–Free Folk Army', fromId: 'castle-black', toId: 'winterfell', kind: 'infantry' },
      { faction: 'andal', label: 'Knights of the Vale', fromId: 'moat-cailin', toId: 'winterfell', kind: 'cavalry' },
    ],
    castleStates: [
      { locationId: 'winterfell', state: 'captured', faction: 'stark', label: 'Direwolf Banners Restored (TV)' },
      { locationId: 'dreadfort', state: 'captured', faction: 'stark', label: 'House Bolton Extinguished (TV)' },
    ],
    battleMarkers: [{ locationId: 'winterfell', intensity: 1.0 }],
    territoryOverrides: {
      north: { faction: 'stark' },
      vale: { faction: 'stark' },
    },
    environmentEffect: { frost: 0.25, darkness: 0.08 },
  },
  {
    id: 'return-cersei-sept-daenerys-sails',
    eraId: 'daenerys-return',
    title: 'Destruction of Baelor’s Sept & Daenerys Sails West',
    date: '303–304 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'dragonstone',
    summary:
      'After Cersei Lannister destroyed the Great Sept of Baelor with wildfire and claimed the Iron Throne as Cersei I, Daenerys sailed an armada of Unsullied, Dothraki, Ironborn, Tyrells, and three adult dragons across the Narrow Sea to Dragonstone.',
    significance:
      'Brought dragons back to Westeros after 150 years and set up the collision between Cersei, Daenerys, and the approaching dead.',
    characters: ['Daenerys Targaryen', 'Tyrion Lannister', 'Cersei Lannister', 'Olenna Tyrell', 'Varys'],
    houses: ['House Targaryen', 'House Lannister', 'House Tyrell', 'House Martell'],
    dragons: [
      { name: 'Drogon', fromId: 'meereen', toId: 'dragonstone', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.35 },
      { name: 'Rhaegal', fromId: 'meereen', toId: 'dragonstone', bodyColor: '#1d3b27', wingColor: '#634f23', scale: 1.15 },
      { name: 'Viserion', fromId: 'meereen', toId: 'dragonstone', bodyColor: '#cfc2a5', wingColor: '#b38b42', scale: 1.15 },
    ],
    routes: [
      { kind: 'naval', label: 'Daenerys’s Armada Crosses to Dragonstone', fromId: 'meereen', toId: 'dragonstone', color: '#f97316' },
    ],
    armies: [
      { faction: 'daenerys', label: 'Targaryen Invasion Armada', fromId: 'volantis', toId: 'dragonstone', kind: 'fleet' },
    ],
    castleStates: [
      { locationId: 'dragonstone', state: 'capital', faction: 'daenerys', label: 'Daenerys Returns to Westeros (TV)' },
      { locationId: 'kings-landing', state: 'wildfire', faction: 'lannister', label: 'Great Sept Destroyed · Cersei I (TV)' },
    ],
    territoryOverrides: {
      north: { faction: 'stark' },
      crownlands: { faction: 'lannister', disputed: true },
    },
    environmentEffect: { frost: 0.12, darkness: 0.08 },
  },
  {
    id: 'return-goldroad-loot-train',
    eraId: 'daenerys-return',
    title: 'Spoils of War — Battle of the Goldroad',
    date: '304 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'highgarden',
    summary:
      'After Jaime Lannister seized Highgarden to pay the Iron Bank, Daenerys ambushed the returning Lannister baggage train along the Blackwater Rush with Dothraki screamers and Drogon—introducing Westeros once again to dragonfire on an open field.',
    significance:
      'Crippled Cersei’s field army while forcing Jon Snow and Daenerys to seek a truce against the threat beyond the Wall.',
    characters: ['Daenerys Targaryen', 'Jaime Lannister', 'Bronn', 'Randyll Tarly'],
    houses: ['House Targaryen', 'House Lannister'],
    dragons: [
      { name: 'Drogon', fromId: 'dragonstone', toId: 'bitterbridge', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.38, breathColor: '#ff5500' },
    ],
    routes: [
      { kind: 'army', label: 'Lannister Gold Train', fromId: 'highgarden', toId: 'kings-landing', color: '#b91c1c' },
      { kind: 'dragon', label: 'Drogon & Dothraki Ambush', fromId: 'dragonstone', toId: 'bitterbridge', color: '#f97316' },
    ],
    armies: [
      { faction: 'daenerys', label: 'Dothraki Cavalry Charge', fromId: 'dragonstone', toId: 'bitterbridge', kind: 'cavalry' },
      { faction: 'lannister', label: 'Lannister Baggage Column', fromId: 'highgarden', toId: 'bitterbridge', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'highgarden', state: 'captured', faction: 'lannister', label: 'Fall of House Tyrell (TV)' },
      { locationId: 'bitterbridge', state: 'burning', faction: 'daenerys', label: 'Battle of the Goldroad (TV)' },
    ],
    battleMarkers: [{ locationId: 'bitterbridge', intensity: 1.0 }],
    territoryOverrides: {
      north: { faction: 'stark' },
    },
    environmentEffect: { frost: 0.14, darkness: 0.06 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 14 — THE LONG NIGHT & THE GREAT WAR (4 scenes · TV Canon)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'great-war-fall-of-wall',
    eraId: 'great-war',
    title: 'The Night King Breaches the Wall at Eastwatch',
    date: '304 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'eastwatch',
    summary:
      'Having slain and resurrected Viserion beyond the Wall, the Night King rode the blue-flamed undead dragon to Eastwatch-by-the-Sea, shattering the eastern end of the 8,000-year-old Wall so the Army of the Dead could pour south into the North.',
    significance:
      'Broke Westeros’s ancient frozen barrier and launched the Great War for survival (HBO Seasons 7–8).',
    characters: ['The Night King', 'Tormund Giantsbane', 'Beric Dondarrion'],
    houses: ['Army of the Dead', "Night's Watch"],
    dragons: [
      { name: 'Undead Viserion', fromId: 'haunted-forest', toId: 'eastwatch', bodyColor: '#64748b', wingColor: '#38bdf8', scale: 1.25, breathColor: '#38bdf8' },
    ],
    routes: [
      { kind: 'army', label: 'Army of the Dead Breaches Eastwatch', fromId: 'haunted-forest', toId: 'eastwatch', color: '#38bdf8' },
    ],
    armies: [
      { faction: 'others', label: 'Army of the Dead', fromId: 'haunted-forest', toId: 'eastwatch', kind: 'undead' },
    ],
    castleStates: [
      { locationId: 'eastwatch', state: 'breached', faction: 'others', label: 'The Wall Breached (TV)' },
      { locationId: 'the-wall', state: 'frozen', faction: 'others', label: 'Eastern Span Collapsed' },
    ],
    battleMarkers: [{ locationId: 'eastwatch', intensity: 1.0, color: '#38bdf8' }],
    environmentEffect: { frost: 0.72, darkness: 0.45 },
  },
  {
    id: 'great-war-march-south',
    eraId: 'great-war',
    title: 'March of the Dead & Fall of Last Hearth',
    date: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'last-hearth',
    summary:
      'A blizzard enveloped the northern plains as the dead overran Last Hearth. Across the North, Jon Snow, Daenerys, Unsullied, Dothraki, Free Folk, and Northern houses fortified Winterfell with dragonglass weapons and fire trenches.',
    significance:
      'Drew the last united stand of the living to House Stark’s ancestral seat.',
    characters: ['Jon Snow', 'Daenerys Targaryen', 'Sansa Stark', 'Jaime Lannister', 'Brienne of Tarth'],
    houses: ['House Stark', 'House Targaryen', 'Army of the Dead'],
    dragons: [
      { name: 'Drogon', fromId: 'dragonstone', toId: 'winterfell', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.3 },
      { name: 'Rhaegal', fromId: 'dragonstone', toId: 'winterfell', bodyColor: '#1d3b27', wingColor: '#634f23', scale: 1.15 },
    ],
    routes: [
      { kind: 'army', label: 'Army of the Dead Advances on Winterfell', fromId: 'eastwatch', toId: 'winterfell', color: '#38bdf8' },
      { kind: 'army', label: 'Allied Armies Rally to Winterfell', fromId: 'white-harbor', toId: 'winterfell', color: '#f97316' },
    ],
    armies: [
      { faction: 'others', label: 'Wight Tide (100,000+)', fromId: 'last-hearth', toId: 'winterfell', kind: 'undead' },
      { faction: 'daenerys', label: 'Unsullied & Dothraki', fromId: 'white-harbor', toId: 'winterfell', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'last-hearth', state: 'frozen', faction: 'others', label: 'Overrun by the Dead' },
      { locationId: 'winterfell', state: 'contested', faction: 'stark', label: 'Defenses Fortified' },
    ],
    territoryOverrides: {
      beyondWall: { faction: 'others' },
      north: { faction: 'others', disputed: true },
    },
    environmentEffect: { frost: 0.85, darkness: 0.55 },
  },
  {
    id: 'great-war-battle-winterfell',
    eraId: 'great-war',
    title: 'The Battle of Winterfell (The Long Night)',
    date: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'winterfell',
    summary:
      'Through howling blizzard and dragon duels above the clouds, the dead overwhelmed Winterfell’s outer trenches and ramparts before the Night King entered the Godswood to kill Bran Stark—where Arya Stark struck him down with the Valyrian steel catspaw dagger.',
    significance:
      'Shattered the Night King, undead Viserion, and the entire Army of the Dead in a single instant, saving the living at catastrophic cost.',
    characters: ['Arya Stark', 'Jon Snow', 'Daenerys Targaryen', 'Bran Stark', 'The Night King', 'Jorah Mormont', 'Theon Greyjoy'],
    houses: ['House Stark', 'House Targaryen', 'Army of the Dead'],
    dragons: [
      { name: 'Drogon', fromId: 'winterfell', toId: 'winterfell', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.32, breathColor: '#ff5500' },
      { name: 'Rhaegal', fromId: 'winterfell', toId: 'winterfell', bodyColor: '#1d3b27', wingColor: '#634f23', scale: 1.15, breathColor: '#ff7b1c' },
      { name: 'Undead Viserion', fromId: 'last-hearth', toId: 'winterfell', bodyColor: '#64748b', wingColor: '#38bdf8', scale: 1.25, breathColor: '#38bdf8' },
    ],
    routes: [
      { kind: 'army', label: 'Final Assault on Winterfell', fromId: 'last-hearth', toId: 'winterfell', color: '#38bdf8' },
    ],
    armies: [
      { faction: 'others', label: 'Army of the Dead Assault', fromId: 'last-hearth', toId: 'winterfell', kind: 'undead' },
      { faction: 'stark', label: 'Defenders of the Living', fromId: 'wolfswood', toId: 'winterfell', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'winterfell', state: 'burning', faction: 'stark', label: 'Battle of Winterfell (TV)' },
    ],
    battleMarkers: [{ locationId: 'winterfell', intensity: 1.0, color: '#38bdf8' }],
    territoryOverrides: {
      beyondWall: { faction: 'others' },
      north: { faction: 'others', disputed: true },
    },
    environmentEffect: { frost: 1.0, darkness: 0.68 },
  },
  {
    id: 'great-war-dawn-restored',
    eraId: 'great-war',
    title: 'Winter Recedes — Aftermath of the Great War',
    date: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'winterfell',
    summary:
      'With the Night King shattered, the unnatural tempest lifted over Winterfell’s smoking walls. After burning the fallen on towering funeral pyres, Daenerys and Jon turned their battered armies south to confront Cersei Lannister.',
    significance:
      'Restored the northern climate and shifted the endgame back to the Iron Throne (TV Canon Only).',
    characters: ['Jon Snow', 'Daenerys Targaryen', 'Sansa Stark', 'Arya Stark'],
    houses: ['House Stark', 'House Targaryen'],
    dragons: [
      { name: 'Drogon', fromId: 'winterfell', toId: 'dragonstone', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.32 },
      { name: 'Rhaegal', fromId: 'winterfell', toId: 'dragonstone', bodyColor: '#1d3b27', wingColor: '#634f23', scale: 1.15 },
    ],
    routes: [
      { kind: 'army', label: 'Allied Host Marches South Along Kingsroad', fromId: 'winterfell', toId: 'kings-landing', color: '#f97316' },
      { kind: 'dragon', label: 'Fleet & Dragons Return to Dragonstone', fromId: 'white-harbor', toId: 'dragonstone', color: '#f97316' },
    ],
    armies: [
      { faction: 'daenerys', label: 'Northern & Targaryen March South', fromId: 'winterfell', toId: 'moat-cailin', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'winterfell', state: 'restored', faction: 'stark', label: 'Dawn Restored Over Winterfell' },
    ],
    territoryOverrides: {
      beyondWall: { faction: 'independent' },
      north: { faction: 'stark' },
    },
    environmentEffect: { frost: 0.15, darkness: 0 },
  },

  // ═══════════════════════════════════════════════════════════
  // ERA 15 — THE FINAL WAR & END OF GAME OF THRONES (4 scenes · TV Canon)
  // ═══════════════════════════════════════════════════════════
  {
    id: 'final-war-ambush-dragonstone',
    eraId: 'final-war',
    title: 'Ambush at Dragonstone & Advance on the Capital',
    date: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'dragonstone',
    summary:
      'Returning to Dragonstone, Euron Greyjoy’s Iron Fleet ambushed Daenerys’s ships with scorpions—killing Rhaegal and capturing Missandei, whose execution atop King’s Landing’s walls pushed Daenerys past the brink of mercy.',
    significance:
      'Left Drogon as the sole surviving dragon and hardened Daenerys for the fiery assault on King’s Landing.',
    characters: ['Daenerys Targaryen', 'Euron Greyjoy', 'Cersei Lannister', 'Missandei', 'Grey Worm'],
    houses: ['House Targaryen', 'House Lannister', 'House Greyjoy'],
    dragons: [
      { name: 'Drogon', fromId: 'dragonstone', toId: 'kings-landing', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.38 },
    ],
    routes: [
      { kind: 'naval', label: 'Iron Fleet Ambush', fromId: 'kings-landing', toId: 'dragonstone', color: '#ca8a04' },
      { kind: 'army', label: 'Allied Armies Gather Outside King’s Landing', fromId: 'the-trident', toId: 'kings-landing', color: '#f97316' },
    ],
    armies: [
      { faction: 'daenerys', label: 'Unsullied & Northern Vanguard', fromId: 'the-trident', toId: 'kings-landing', kind: 'infantry' },
      { faction: 'lannister', label: 'Golden Company & Lannister Garrison', fromId: 'kings-landing', toId: 'kings-landing', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'dragonstone', state: 'contested', faction: 'daenerys', label: 'Rhaegal Slain Off Dragonstone' },
      { locationId: 'kings-landing', state: 'capital', faction: 'lannister', label: 'Cersei’s Final Stand' },
    ],
    environmentEffect: { frost: 0, darkness: 0.1 },
  },
  {
    id: 'final-war-battle-kings-landing',
    eraId: 'final-war',
    title: 'The Bells — Destruction of King’s Landing',
    date: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'kings-landing',
    summary:
      'Drogon incinerated the Iron Fleet, shattered the city gates, and broke the Golden Company. Even after the city bells rang in surrender, Daenerys unleashed fire across every street and the Red Keep itself—igniting buried wildfire caches and killing Cersei and Jaime beneath the collapsing vaults.',
    significance:
      'Reduced the ancient Targaryen capital to ash and forced Jon Snow and Tyrion to confront Daenerys’s vision of endless liberation by fire.',
    characters: ['Daenerys Targaryen', 'Jon Snow', 'Cersei Lannister', 'Jaime Lannister', 'Tyrion Lannister', 'Sandor Clegane'],
    houses: ['House Targaryen', 'House Lannister', 'House Stark'],
    dragons: [
      { name: 'Drogon', fromId: 'dragonstone', toId: 'kings-landing', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.45, breathColor: '#ff4500' },
    ],
    routes: [
      { kind: 'dragon', label: 'Drogon Burns the Red Keep & Capital', fromId: 'dragonstone', toId: 'kings-landing', color: '#ef4444' },
    ],
    armies: [
      { faction: 'daenerys', label: 'Storming of King’s Landing', fromId: 'rosby', toId: 'kings-landing', kind: 'infantry' },
    ],
    castleStates: [
      { locationId: 'kings-landing', state: 'destroyed', faction: 'daenerys', label: 'King’s Landing Destroyed (TV)' },
    ],
    battleMarkers: [{ locationId: 'kings-landing', intensity: 1.0, color: '#ff4500' }],
    territoryOverrides: {
      crownlands: { faction: 'daenerys' },
      westerlands: { faction: 'daenerys' },
    },
    environmentEffect: { frost: 0, darkness: 0.24 },
  },
  {
    id: 'final-war-throne-melted',
    eraId: 'final-war',
    title: 'Fall of Daenerys & Melting of the Iron Throne',
    date: '305 AC (TV Canon)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'kings-landing',
    summary:
      'Standing amid drifting ash in the ruined throne room, Jon Snow slew Daenerys Targaryen to prevent endless war across the world. Mourning his mother, Drogon melted the Iron Throne down into molten slag before carrying her body east across the Narrow Sea.',
    significance:
      'Ended the Iron Throne forged 305 years earlier by Aegon I and closed House Targaryen’s final claim in the TV timeline.',
    characters: ['Jon Snow', 'Daenerys Targaryen', 'Drogon'],
    houses: ['House Targaryen', 'House Stark'],
    dragons: [
      { name: 'Drogon Departs East', fromId: 'kings-landing', toId: 'volantis', bodyColor: '#19171a', wingColor: '#991b1b', scale: 1.4 },
    ],
    routes: [
      { kind: 'dragon', label: 'Drogon Bears Daenerys Eastward', fromId: 'kings-landing', toId: 'volantis', color: '#f97316' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'kings-landing', state: 'destroyed', faction: 'independent', label: 'Iron Throne Melted by Drogon' },
    ],
    environmentEffect: { frost: 0.06, darkness: 0.14 },
  },
  {
    id: 'final-war-six-kingdoms-independent-north',
    eraId: 'final-war',
    title: 'Bran the Broken & Independence of the North',
    date: '305 AC (TV Canon · Novels Unfinished)',
    canonStatus: CANON_STATUS.TV,
    locationId: 'kings-landing',
    summary:
      'Convening inside the ruined Dragonpit, the great lords adopted elective monarchy and chose Bran I Stark ("Bran the Broken") to rule the Six Kingdoms with Tyrion as Hand, while Sansa Stark secured an independent North, Arya sailed west of Westeros, and Jon rode beyond the Wall with the Free Folk. (Note: George R. R. Martin’s novels remain unpublished beyond A Dance with Dragons.)',
    significance:
      'Establishes the final political map of HBO’s Game of Thrones—distinct from the still-ongoing literary chronicle.',
    characters: ['Bran Stark', 'Sansa Stark', 'Tyrion Lannister', 'Jon Snow', 'Arya Stark', 'Brienne of Tarth'],
    houses: ['Six Kingdoms (Bran I)', 'Independent Kingdom of the North'],
    dragons: [],
    routes: [
      { kind: 'migration', label: 'Jon Snow Rides Beyond the Wall', fromId: 'castle-black', toId: 'haunted-forest', color: '#94a3b8' },
      { kind: 'naval', label: 'Arya Sails West of Westeros', fromId: 'kings-landing', toId: 'the-arbor', color: '#a855f7' },
    ],
    armies: [],
    castleStates: [
      { locationId: 'kings-landing', state: 'restored', faction: 'sixKingdoms', label: 'Capital of the Six Kingdoms (TV)' },
      { locationId: 'winterfell', state: 'capital', faction: 'stark', label: 'Independent Kingdom of the North (TV)' },
    ],
    territoryOverrides: {
      beyondWall: { faction: 'independent' },
      north: { faction: 'stark' },
      riverlands: { faction: 'sixKingdoms' },
      ironIslands: { faction: 'sixKingdoms' },
      vale: { faction: 'sixKingdoms' },
      westerlands: { faction: 'sixKingdoms' },
      crownlands: { faction: 'sixKingdoms' },
      reach: { faction: 'sixKingdoms' },
      stormlands: { faction: 'sixKingdoms' },
      dorne: { faction: 'sixKingdoms' },
    },
    environmentEffect: { frost: 0, darkness: 0 },
  },
]
