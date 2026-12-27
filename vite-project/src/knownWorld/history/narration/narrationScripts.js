// Voice-Over Narration Scripts for all 81 Historical Time Machine Scenes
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

export const NARRATION_SCRIPTS = {
  "dawn-arm-of-dorne": {
    "id": "dawn-arm-of-dorne",
    "lines": [
      {
        "text": "Before there were kings, there was only the land, and those who walked it.",
        "emotion": "awe",
        "pauseAfterMs": 650
      },
      {
        "text": "According to the chronicles, the First Men crossed the Arm of Dorne with bronze and horses.",
        "emotion": "grave",
        "pauseAfterMs": 500
      },
      {
        "text": "They entered a continent held by the Children of the Forest, and the ancient woods began to fall.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dawn-hammer-of-waters": {
    "id": "dawn-hammer-of-waters",
    "lines": [
      {
        "text": "According to the ancient chronicles, desperate to halt the First Men’s relentless advance, greenseers of the Children of the Forest allegedly called down the Hammer of the Waters—shattering the Arm of Dorne into the.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Permanently severed Westeros from Essos and turned the Neck into a natural choke point guarding the North.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dawn-the-pact": {
    "id": "dawn-the-pact",
    "lines": [
      {
        "text": "According to the ancient chronicles, exhausted by millennia of war, wise leaders of the First Men and Children of the Forest met on the Isle of Faces in the Gods Eye, granting open lands.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Established four thousand years of peace, the Order of the Green Men, and the worship of the Old Gods across Westeros.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dawn-first-men-kingdoms": {
    "id": "dawn-first-men-kingdoms",
    "lines": [
      {
        "text": "According to the ancient chronicles, across hills, river valleys, and northern barrows, hundreds of bronze-clad First Men kings—Barrow Kings, Red Kings, Marsh Kings, and First Men lords of the Reach and Rock—built early ringforts.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Laid the ancient cultural bedrock of northern honor, guest right, and runes carved into stone.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "long-night-descent": {
    "id": "long-night-descent",
    "lines": [
      {
        "text": "It is said in the oldest annals that a winter fell which lasted a generation.",
        "emotion": "cold",
        "pauseAfterMs": 600
      },
      {
        "text": "Out of the Lands of Always Winter came the Others, riding pale ice and silence.",
        "emotion": "foreboding",
        "pauseAfterMs": 550
      },
      {
        "text": "Kings froze in their castles, and the sun was remembered only as a rumor.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "long-night-battle-dawn": {
    "id": "long-night-battle-dawn",
    "lines": [
      {
        "text": "Legend tells of the Last Hero seeking the Children of the Forest, discovering obsidian dragon-glass’s power, and rallying the first black-cloaked sworn brothers of the Night’s Watch to drive the Others back into the.",
        "emotion": "cold",
        "pauseAfterMs": 520
      },
      {
        "text": "Broke the Long Night, restored the sun, and birthed the oldest sworn brotherhood in Westeros—the Night’s Watch.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "long-night-raising-wall": {
    "id": "long-night-raising-wall",
    "lines": [
      {
        "text": "When the darkness receded, legend speaks of Bran the Builder raising a barrier of ice three hundred miles wide.",
        "emotion": "awe",
        "pauseAfterMs": 600
      },
      {
        "text": "Watchmen in black swore to guard the realms of men atop seven hundred feet of frozen stone and spell.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "long-night-northern-consolidation": {
    "id": "long-night-northern-consolidation",
    "lines": [
      {
        "text": "According to the ancient chronicles, as spring returned beneath the shadow of the Wall, House Stark at Winterfell began a centuries-long struggle against rival northern Kings—the Red Kings of House Bolton, Barrow Kings, and.",
        "emotion": "cold",
        "pauseAfterMs": 520
      },
      {
        "text": "Forged the fierce martial identity of the Kings of Winter and the enduring Stark–Bolton rivalry.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "heroes-bran-builder": {
    "id": "heroes-bran-builder",
    "lines": [
      {
        "text": "According to the ancient chronicles, myth credits Brandon the Builder with raising Winterfell over natural hot springs, advising Durran Godsgrief on Storm’s End, and even inspiring the stone foundations of Oldtown’s Hightower.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Founded House Stark—one of the oldest unbroken dynasties in the Known World. Maesters caution these deeds likely span multiple generations.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "heroes-lann-clever": {
    "id": "heroes-lann-clever",
    "lines": [
      {
        "text": "According to the ancient chronicles, through wit rather than siege engines, the golden-haired trickster Lann the Clever outsmarted House Casterly out of their impenetrable gold-veined mountain stronghold without spilling a drop of blood.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Established House Lannister as Kings of the Rock and masters of Westeros’s richest gold mines.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "heroes-garth-greenhand": {
    "id": "heroes-garth-greenhand",
    "lines": [
      {
        "text": "Songs remember Garth Greenhand as the legendary High King of the First Men who made the Reach bloom; from his son Garth the Gardener sprang the Kings of the Reach at Highgarden, alongside Houses.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Explains the mythical kinship of nearly all noble Reach houses—a lineage House Tyrell later claimed through the female line.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "heroes-grey-king": {
    "id": "heroes-grey-king",
    "lines": [
      {
        "text": "On Old Wyk and Pyke, Ironborn legend hails the Grey King who slew the sea dragon Nagga, carved the first longships, and ruled from the oily black Seastone Chair—siring the ancient Driftwood Kings.",
        "emotion": "awe",
        "pauseAfterMs": 520
      },
      {
        "text": "Shaped the Ironborn Old Way, the Drowned God faith, and centuries of reaving along the Sunset Sea.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "andal-landing-vale": {
    "id": "andal-landing-vale",
    "lines": [
      {
        "text": "Wielding forged iron and seven-pointed stars carved into their chests, Andal warlords sailed from Andalos across the Narrow Sea into the Fingers.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Ser Artys Arryn slew the Griffin King to claim the Vale of Arryn.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "andal-riverlands-faith": {
    "id": "andal-riverlands-faith",
    "lines": [
      {
        "text": "Andal hosts swept through the Trident, breaking House Mudd at Oldstones, cutting down southern weirwoods, and establishing the Starry Sept of Oldtown as the spiritual seat of the Faith of the Seven.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Replaced the Old Gods south of the Neck and fused First Men nobility with Andal knights through marriage.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "andal-moat-cailin-repulse": {
    "id": "andal-moat-cailin-repulse",
    "lines": [
      {
        "text": "Every Andal army that marched up the causeway through the Neck broke against the crannogmen and the ancient towers of Moat Cailin; King Theon Stark even sailed east to burn Andalos in reprisal.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Preserved the North as the sole realm keeping the blood of the First Men and the Old Gods unbroken.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "andal-seven-kingdoms": {
    "id": "andal-seven-kingdoms",
    "lines": [
      {
        "text": "Through conquest and marriage, Westeros crystallized into the Seven Kingdoms: the North (Stark), Mountain & Vale (Arryn), Isles & Rivers (Ironborn Hoares later), the Rock (Lannister), the Reach (Gardener), Stormlands (Durrandon), and Dorne.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Established the enduring regional borders and rival crowns that persisted until Aegon’s Conquest.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rhoynar-exodus-essos": {
    "id": "rhoynar-exodus-essos",
    "lines": [
      {
        "text": "After the Valyrian Freehold’s 300 dragons crushed Prince Garin’s armies along the Rhoyne, Princess Nymeria of Ny Sar gathered the surviving women, children, and elders aboard ten thousand river vessels and sailed into the.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Preserved Rhoynish culture from extinction in one of the greatest maritime migrations in Known World history.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rhoynar-landing-sunspear": {
    "id": "rhoynar-landing-sunspear",
    "lines": [
      {
        "text": "Reaching the mouth of the Greenblood, Nymeria wed Lord Mors Martell of Sunspear and ordered all ten thousand ships put to the torch so her people would never turn back—binding Rhoynar numbers to Martell.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Transformed a minor coastal house into the supreme dynasty of Dorne, adopting the spear piercing the sun as its sigil.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rhoynar-principality-dorne": {
    "id": "rhoynar-principality-dorne",
    "lines": [
      {
        "text": "In a grueling campaign across the Red Mountains and sands, Nymeria and House Martell overcame six rival Dornish kings—including House Yronwood and House Dayne—sending defeated rivals to the Wall in golden fetters.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "United Dorne as a distinct Principality ruled by equal primogeniture, destined to defy even Targaryen dragons.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "exodus-valyria-zenith": {
    "id": "exodus-valyria-zenith",
    "lines": [
      {
        "text": "At the zenith of its five-thousand-year empire, the Valyrian Freehold commanded forty dragonlord families, soaring fused-black-stone spires, seamless Dragon Roads, thriving harbors, and the volcanic mines of the Fourteen Flames.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Establishes the splendor and unrivaled power of Old Valyria while House Targaryen remained a lesser dragonlord house prior to their departure.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "exodus-daenys-dreamer": {
    "id": "exodus-daenys-dreamer",
    "lines": [
      {
        "text": "Twelve years before the end, young Daenys Targaryen dreamed of fire devouring Valyria.",
        "emotion": "foreboding",
        "pauseAfterMs": 600
      },
      {
        "text": "Where rival dragonlords laughed at cowardice, Lord Aenar listened to his daughter.",
        "emotion": "grave",
        "pauseAfterMs": 500
      },
      {
        "text": "He gathered his kin, his wealth, and five dragons, and sailed west into exile.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "exodus-aenar-departure": {
    "id": "exodus-aenar-departure",
    "lines": [
      {
        "text": "Twelve full years before any catastrophe struck, Lord Aenar Targaryen sold his holdings in the Freehold and assembled his wives, children, kinsmen, slaves, wealth, and five dragons—including the young Balerion—for a deliberate migration west.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "House Targaryen left Valyria methodically during peacetime, not in panic during the Doom itself.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "exodus-voyage-dragonstone": {
    "id": "exodus-voyage-dragonstone",
    "lines": [
      {
        "text": "Leaving the Valyrian Peninsula behind, Lord Aenar’s ships sailed west past Volantis, Lys, and the Stepstones into the Narrow Sea—escorted overhead by their five dragons—until the smoking volcanic citadel of Dragonstone rose from the.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Transplanted the last surviving lineage of Valyrian dragonlords to the very doorstep of Westeros.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "exodus-dragonstone-settled": {
    "id": "exodus-dragonstone-settled",
    "lines": [
      {
        "text": "On a smoking volcanic isle in Blackwater Bay, House Targaryen claimed Dragonstone.",
        "emotion": "solemn",
        "pauseAfterMs": 550
      },
      {
        "text": "Far from the pride of the Freehold, the last dragonlords watched the Narrow Sea and waited.",
        "emotion": "warm",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "doom-freehold-final-days": {
    "id": "doom-freehold-final-days",
    "lines": [
      {
        "text": "Twelve years after Lord Aenar’s departure, the Valyrian Freehold still appeared invincible—its cities, Dragon Roads, ports, and towers teeming with wealth beneath the towering volcanic peaks of the Fourteen Flames.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Frames the immense scale and pride of the Valyrian civilization moments before the greatest cataclysm in Known World history.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "doom-signs-of-catastrophe": {
    "id": "doom-signs-of-catastrophe",
    "lines": [
      {
        "text": "Skies darkened over the Valyrian Peninsula as violent earth tremors shook the mines beneath the Fourteen Flames; sulfurous smoke surged from the calderas, ash drifted over the marble plazas, and glowing magma fissures split.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Visual reconstruction grounded in maester accounts of the sudden seismic onset preceding the Doom.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "doom-fourteen-flames-erupt": {
    "id": "doom-fourteen-flames-erupt",
    "lines": [
      {
        "text": "In one catastrophic day, every hill for five hundred miles tore open at once.",
        "emotion": "urgent",
        "pauseAfterMs": 550
      },
      {
        "text": "The Fourteen Flames hurled fire into the clouds and split the Valyrian Peninsula into smoking ruin.",
        "emotion": "foreboding",
        "pauseAfterMs": 500
      },
      {
        "text": "In a single hour, the greatest empire the Known World had ever seen ceased to be.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "doom-destruction-valyria": {
    "id": "doom-destruction-valyria",
    "lines": [
      {
        "text": "Soaring fused-stone towers collapsed into chasms of fire, ancient bridges and aqueducts shattered, molten lava swallowed the grand plazas, and boiling tidal waves surged inward as even dragons in the sky were consumed by.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Extinguished the Valyrian Freehold, the secrets of Valyrian steel forging, and thirty-nine of the forty dragonlord families. Exact casualty counts remain unknown.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "doom-smoking-sea-aftermath": {
    "id": "doom-smoking-sea-aftermath",
    "lines": [
      {
        "text": "Where the proud peninsula once stood remained only a shattered archipelago of blackened volcanic rock, fractured towers, cooled lava fields, and the boiling, ash-shrouded waters of the Smoking Sea—plunging Essos into the Century of.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Left Old Valyria as the most haunted ruin in the Known World and freed the nine Free Cities from Valyrian rule.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "doom-dragonstone-survival": {
    "id": "doom-dragonstone-survival",
    "lines": [
      {
        "text": "Far across the sea from the smoking ruins of Valyria, House Targaryen stood unbroken atop Dragonstone—vindicating Daenys the Dreamer’s vision from 114 BC and preserving the last dragons in the Known World for a.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Because House Targaryen departed twelve years before the Doom, they became the sole surviving dragonlords—shaping the entire future history of Westeros.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-harrenhal-construction": {
    "id": "conquest-harrenhal-construction",
    "lines": [
      {
        "text": "For forty years King Harren Hoare of the Isles and the Rivers drained his realm of timber, stone, and labor to raise the largest castle Westeros had ever seen beside the God’s Eye—five colossal.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Completed on the very day Aegon Targaryen landed at the Blackwater, Harrenhal stood intact for barely months before Balerion reduced it to melted ruins.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-aegon-landing": {
    "id": "conquest-aegon-landing",
    "lines": [
      {
        "text": "From Dragonstone came Aegon Targaryen and his sisters, with fewer than sixteen hundred men and three colossal dragons.",
        "emotion": "grave",
        "pauseAfterMs": 550
      },
      {
        "text": "Atop the highest hill at the Blackwater mouth, Aegon raised a palisade of earth and timber—the seed of King’s Landing.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-burning-harrenhal": {
    "id": "conquest-burning-harrenhal",
    "lines": [
      {
        "text": "King Harren boasted that stone does not burn inside his towering fortress of Harrenhal.",
        "emotion": "wry",
        "pauseAfterMs": 550
      },
      {
        "text": "At dusk, Balerion descended from the sun, and the black towers ran like candle wax.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-field-of-fire": {
    "id": "conquest-field-of-fire",
    "lines": [
      {
        "text": "Kings Mern IX Gardener and Loren I Lannister united 55,000 men—the largest army ever assembled in Westeros—against Aegon’s 11,000.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "For the only time in history, Balerion, Vhagar, and Meraxes took the field together, incinerating the Reach host.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-king-who-knelt": {
    "id": "conquest-king-who-knelt",
    "lines": [
      {
        "text": "Marching 30,000 northmen south to the Red Fork, King Torrhen Stark beheld Aegon’s 45,000 men and three dragons and chose to lay down his ancient crown to spare his people; in the Vale, Visenya.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Secured the North and Vale without slaughter, preserving House Stark as Wardens of the North.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-iron-throne-founded": {
    "id": "conquest-iron-throne-founded",
    "lines": [
      {
        "text": "Anointed by the High Septon in Oldtown’s Starry Sept, Aegon I chose his Blackwater landing site as his capital—King’s Landing—and commanded Balerion’s breath to weld a thousand surrendered swords into the Iron Throne.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Inaugurated the Targaryen dynasty, the unified crown of Westeros, and Year 1 AC.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "conquest-dornish-resistance": {
    "id": "conquest-dornish-resistance",
    "lines": [
      {
        "text": "Refusing pitched battle, Princess Meria Martell emptied castles and bled invading hosts in the desert.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "In 10 AC, a scorpion bolt felled Meraxes and Queen Rhaenys at Hellholt—forcing Aegon I to accept Dornish independence in 13 AC.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-aenys-maegor": {
    "id": "dynasty-aenys-maegor",
    "lines": [
      {
        "text": "Gentle Aenys I buckled under the Faith Militant Uprising; his fierce half-brother Maegor I seized Balerion, burned the Sept of Remembrance, completed the Red Keep and Maegor’s Holdfast, and slew all its builders before.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "Left behind the Red Keep’s secret tunnels and proved that brute terror alone could not rule Westeros.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-jaehaerys-golden-reign": {
    "id": "dynasty-jaehaerys-golden-reign",
    "lines": [
      {
        "text": "Reigning 55 years alongside Good Queen Alysanne, Jaehaerys I reconciled the Faith, codified one unified law across Westeros, constructed the Kingsroad from Storm’s End to Castle Black, and convened the Great Council of 101.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "The undisputed Golden Age of the Targaryen dynasty—though the Great Council of 101 AC planted the succession precedent behind the Dance.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-viserys-aegon-ii": {
    "id": "dynasty-viserys-aegon-ii",
    "lines": [
      {
        "text": "Accounts differ in detail, yet it is told that viserys I inherited peace, full coffers, and more living dragons than at any time since Valyria.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "Naming his daughter Rhaenyra heir while wedding Alicent Hightower fractured court into Blacks and Greens, exploding into civil war under Aegon II.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-aegon-iii-last-dragon": {
    "id": "dynasty-aegon-iii-last-dragon",
    "lines": [
      {
        "text": "Haunted forever by watching Sunfyre devour his mother Rhaenyra, boy-king Aegon III endured a turbulent regency and a bitter winter before ruling somberly to restore peace.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "In 153 AC the last stunted Targaryen dragon perished.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-daeron-baelor-viserys-ii": {
    "id": "dynasty-daeron-baelor-viserys-ii",
    "lines": [
      {
        "text": "Fourteen-year-old Daeron I (\"the Young Dragon\") briefly conquered Dorne without dragons before dying in a Dornish uprising; his pious brother Baelor I walked barefoot to Sunspear for peace and built the Great Sept, before.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "Shifted the Faith’s center from Oldtown to King’s Landing’s Great Sept of Baelor and paved the road toward Dornish union.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-aegon-iv-daeron-ii": {
    "id": "dynasty-aegon-iv-daeron-ii",
    "lines": [
      {
        "text": "Corrupt King Aegon IV legitimized all his noble bastards on his deathbed—sowing five Blackfyre wars.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "His wise son Daeron II (\"the Good\") countered with diplomacy, marrying Mariah Martell and uniting Dorne peacefully with the Iron Throne in 187 AC.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-aerys-i-maekar-aegon-v": {
    "id": "dynasty-aerys-i-maekar-aegon-v",
    "lines": [
      {
        "text": "Bookish Aerys I left governance to Bloodraven through drought and plague; stern Maekar I died storming Starpike; his fourth son Aegon V (\"Egg\") championed the smallfolk against resistant lords before perishing in the mysterious.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "Decimated the senior Targaryen line at Summerhall on the very night Rhaegar Targaryen was born.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dynasty-jaehaerys-ii-aerys-ii": {
    "id": "dynasty-jaehaerys-ii-aerys-ii",
    "lines": [
      {
        "text": "Sickly Jaehaerys II crushed the last Blackfyre pretender in the Stepstones before leaving the throne to his charming son Aerys II.",
        "emotion": "solemn",
        "pauseAfterMs": 520
      },
      {
        "text": "After six months of captivity in the Defiance of Duskendale (277 AC), Aerys spiraled into wildfire paranoia—estranging his brilliant Hand, Tywin Lannister.",
        "emotion": "grave",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dance-green-council-coronation": {
    "id": "dance-green-council-coronation",
    "lines": [
      {
        "text": "Chroniclers differ on every whisper spoken when King Viserys died, yet none dispute the rift that followed.",
        "emotion": "grave",
        "pauseAfterMs": 550
      },
      {
        "text": "Aegon the Second was crowned in the Dragonpit, while Rhaenyra took her father’s crown on Dragonstone.",
        "emotion": "urgent",
        "pauseAfterMs": 450
      },
      {
        "text": "The realm split between Greens and Blacks, and dragons turned upon their own blood.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dance-rooks-rest": {
    "id": "dance-rooks-rest",
    "lines": [
      {
        "text": "Accounts differ in detail, yet it is told that ser Criston Cole sprang a deadly Crownlands trap near Rook’s Rest.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Princess Rhaenys (\"the Queen Who Never Was\") answered alone atop Meleys, fighting both Aegon II on Sunfyre and Aemond on Vhagar—perishing heroically while leaving Aegon II grievously burned.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dance-sowing-gullet": {
    "id": "dance-sowing-gullet",
    "lines": [
      {
        "text": "Prince Jacaerys opened Dragonstone’s unclaimed dragons to Valyrian-blooded dragonseeds—producing Addam Velaryon (Seasmoke), Hugh Hammer (Vermithor), Ulf White (Silverwing), and Nettles (Sheepstealer in Books).",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Days later, ninety Triarchy warships struck Driftmark, killing Jacaerys and Vermax.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dance-fall-kings-landing": {
    "id": "dance-fall-kings-landing",
    "lines": [
      {
        "text": "While Aemond marched north to empty Harrenhal, Daemon and Rhaenyra descended on King’s Landing with six dragons, capturing the capital and executing Otto Hightower as Larys Strong smuggled Aegon II away.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Meanwhile Lord Ormund Hightower and Daeron the Daring advanced through the Reach.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dance-gods-eye": {
    "id": "dance-gods-eye",
    "lines": [
      {
        "text": "Above the still waters of the Gods Eye, Prince Daemon on Caraxes met Aemond One-Eye atop ancient Vhagar.",
        "emotion": "urgent",
        "pauseAfterMs": 550
      },
      {
        "text": "Locked in fire and blood, both dragons plunged into the lake, ending the fiercest duel of the Dance.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "dance-aftermath-hour-of-wolf": {
    "id": "dance-aftermath-hour-of-wolf",
    "lines": [
      {
        "text": "Rioters slaughtered five dragons in the Dragonpit, driving Rhaenyra back to Dragonstone where Aegon II fed her to Sunfyre.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Soon Aegon II was poisoned as Cregan Stark’s massive northern army marched into King’s Landing, delivering stern justice during the Hour of the Wolf and crowning Rhaenyra’s son Aegon III.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "blackfyre-redgrass-field": {
    "id": "blackfyre-redgrass-field",
    "lines": [
      {
        "text": "Bearing the Conqueror’s Valyrian blade Blackfyre, Daemon Blackfyre rallied half the Reach and ambitious marcher lords against King Daeron II.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "At the Redgrass Field, Bloodraven’s Raven’s Teeth archers slew Daemon and his twin sons while Baelor Breakspear and Maekar crushed Bittersteel’s flank.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "blackfyre-dunk-and-egg": {
    "id": "blackfyre-dunk-and-egg",
    "lines": [
      {
        "text": "Hedge knight Ser Duncan the Tall and his secret royal squire Egg (young Aegon V) defended a puppeteer in a Trial of Seven at Ashford Meadow—tragically costing Crown Prince Baelor Breakspear’s life—before later thwarting.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Altered the Targaryen succession forever and shaped the compassionate future King Aegon V through life among the smallfolk.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "blackfyre-third-fourth": {
    "id": "blackfyre-third-fourth",
    "lines": [
      {
        "text": "Bittersteel and the Golden Company launched two more invasions across the Narrow Sea—both shattered by Targaryen steel, culminating in Ser Duncan slaying Daemon III at Wendwater Bridge.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Earlier, Aegon V sent Bloodraven to the Wall for executing a Blackfyre claimant under safe conduct.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "blackfyre-ninepenny-kings": {
    "id": "blackfyre-ninepenny-kings",
    "lines": [
      {
        "text": "Maelys the Monstrous—last male Blackfyre—forged the Band of Nine in Essos to invade Westeros.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "King Jaehaerys II carried the war preemptively to the Stepstones, where young Ser Barristan Selmy slew Maelys in single combat alongside young Tywin Lannister, Steffon Baratheon, and Brynden Tully.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rebellion-spark-arryn": {
    "id": "rebellion-spark-arryn",
    "lines": [
      {
        "text": "After Prince Rhaegar vanished with Lyanna Stark, King Aerys II murdered Lord Rickard Stark by wildfire and strangled Brandon Stark in the Red Keep—then demanded the heads of Eddard Stark and Robert Baratheon.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Jon Arryn refused and called his banners in the Vale.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rebellion-battle-of-bells": {
    "id": "rebellion-battle-of-bells",
    "lines": [
      {
        "text": "Wounded after Ashford, Robert hid in Stoney Sept while Lord Jon Connington hunted house-to-house—only for Eddard Stark and Hoster Tully’s armies to burst into the town and rout the royalists.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "At Riverrun, Ned wed Catelyn and Jon Arryn wed Lysa Tully.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rebellion-trident": {
    "id": "rebellion-trident",
    "lines": [
      {
        "text": "In the rushing shallows of the Ruby Ford, Robert Baratheon and Prince Rhaegar met beneath crossing banners.",
        "emotion": "urgent",
        "pauseAfterMs": 550
      },
      {
        "text": "One strike of Robert’s warhammer shattered Rhaegar’s rubies into the river, breaking three centuries of Targaryen rule.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rebellion-sack-kings-landing": {
    "id": "rebellion-sack-kings-landing",
    "lines": [
      {
        "text": "Arriving first at the capital’s gates with 12,000 Westermen, Tywin Lannister was admitted as a supposed ally—then unleashed a brutal sack.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "As Aerys II ordered pyromancers to burn the city with wildfire, Ser Jaime Lannister slew his king beneath the Iron Throne.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "rebellion-tower-of-joy-coronation": {
    "id": "rebellion-tower-of-joy-coronation",
    "lines": [
      {
        "text": "Accounts differ in detail, yet it is told that eddard Stark lifted the siege of Storm’s End and rode into the Red Mountains, battling three legendary Kingsguard at the Tower of Joy to find.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Meanwhile infant Daenerys and Viserys fled Dragonstone to Braavos as Robert I wed Cersei Lannister.",
        "emotion": "triumphant",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "greyjoy-burning-lannisport": {
    "id": "greyjoy-burning-lannisport",
    "lines": [
      {
        "text": "Assuming Robert’s new throne lacked support, Lord Balon Greyjoy declared Ironborn independence.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Euron and Victarion Greyjoy led a surprise dusk strike into Lannisport harbor, burning the entire Lannister fleet at anchor.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "greyjoy-fair-isle": {
    "id": "greyjoy-fair-isle",
    "lines": [
      {
        "text": "Sailing the Royal Fleet around Dorne to link with Redwyne warships from the Arbor, Stannis Baratheon trapped Victarion Greyjoy’s Iron Fleet in the narrow strait off Fair Isle—destroying the Ironborn at sea for the.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Broke Ironborn naval supremacy and opened the Iron Islands to royal invasion.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "greyjoy-siege-pyke": {
    "id": "greyjoy-siege-pyke",
    "lines": [
      {
        "text": "Robert Baratheon and Eddard Stark landed on Pyke, battered down its curtain wall with siege engines, and stormed the breach behind Thoros of Myr’s flaming sword and young Jorah Mormont.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Defeated, Balon knelt and surrendered his surviving son Theon as Eddard Stark’s ward.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "wot5k-five-claims": {
    "id": "wot5k-five-claims",
    "lines": [
      {
        "text": "Following Robert Baratheon’s death and Eddard Stark’s execution at the Great Sept of Baelor, Westeros splintered among five crowns: Joffrey Lannister-Baratheon in King’s Landing, Robb Stark (\"King in the North\"), Stannis on Dragonstone, Renly.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Plunged every region from the Neck to Storm’s End into simultaneous civil war.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "wot5k-whispering-wood-oxcross": {
    "id": "wot5k-whispering-wood-oxcross",
    "lines": [
      {
        "text": "Outmaneuvering Tywin Lannister at the Green Fork, Robb Stark crushed the siege of Riverrun and captured Jaime Lannister in the Whispering Wood—then slipped past the Golden Tooth via a goat track to smash Stafford.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Established the Young Wolf as an unbeaten field commander while Tywin scrambled to protect the Westerlands.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "wot5k-ironborn-north": {
    "id": "wot5k-ironborn-north",
    "lines": [
      {
        "text": "Spurning Robb’s offer of alliance, Balon Greyjoy invaded the undefended North: Victarion seized Moat Cailin, Asha took Deepwood Motte, and Theon Greyjoy stunned the realm by capturing Winterfell—soon burned by Ramsay Snow’s treacherous Boltons.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Cut off Robb Stark from his homeland and triggered the chain of decisions that broke his northern war effort.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "wot5k-blackwater": {
    "id": "wot5k-blackwater",
    "lines": [
      {
        "text": "Stannis Baratheon drove his war fleet into Blackwater Bay under the shadow of the Red Keep.",
        "emotion": "urgent",
        "pauseAfterMs": 550
      },
      {
        "text": "Green wildfire turned the harbor into an emerald inferno before Tywin Lannister’s vanguard struck the shore.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "wot5k-red-wedding": {
    "id": "wot5k-red-wedding",
    "lines": [
      {
        "text": "Beneath the banners of guest right at the Twins, music shifted and the hall doors barred shut.",
        "emotion": "foreboding",
        "pauseAfterMs": 600
      },
      {
        "text": "Robb Stark, his mother Catelyn, and the northern host were cut down—a wound the North would never forget.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "wot5k-castle-black-stannis": {
    "id": "wot5k-castle-black-stannis",
    "lines": [
      {
        "text": "As Joffrey Baratheon was poisoned at his wedding in King’s Landing and Tywin Lannister died at Tyrion’s hand, Mance Rayder hurled 100,000 Free Folk against Castle Black—only for Stannis Baratheon to sail unexpectedly to.",
        "emotion": "urgent",
        "pauseAfterMs": 520
      },
      {
        "text": "Closed the main War of the Five Kings while pivoting Westeros’s true struggle northward to the Wall and Winterfell.",
        "emotion": "mournful",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "return-slavers-bay": {
    "id": "return-slavers-bay",
    "lines": [
      {
        "text": "Across Essos, Daenerys Targaryen won the Unsullied in Astapor’s flames, freed Yunkai, and toppled the Great Masters of Meereen with her growing dragons Drogon, Rhaegal, and Viserion—forging a vast liberation army.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Transformed the exiled princess into a continental conqueror poised to reclaim the Seven Kingdoms.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "return-battle-bastards": {
    "id": "return-battle-bastards",
    "lines": [
      {
        "text": "In the television series (as the novels remain paused before Stannis’s battle outside Winterfell), Jon Snow, Sansa Stark, Tormund, and northern loyalists clashed with Ramsay Bolton’s army—snatching victory when the Knights of the Vale.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Restored House Stark to Winterfell and saw the northern lords proclaim Jon Snow King in the North (TV).",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "return-cersei-sept-daenerys-sails": {
    "id": "return-cersei-sept-daenerys-sails",
    "lines": [
      {
        "text": "In the television chronicle, after Cersei Lannister destroyed the Great Sept of Baelor with wildfire and claimed the Iron Throne as Cersei I, Daenerys sailed an armada of Unsullied, Dothraki, Ironborn, Tyrells, and three.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Brought dragons back to Westeros after 150 years and set up the collision between Cersei, Daenerys, and the approaching dead.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "return-goldroad-loot-train": {
    "id": "return-goldroad-loot-train",
    "lines": [
      {
        "text": "In the television chronicle, after Jaime Lannister seized Highgarden to pay the Iron Bank, Daenerys ambushed the returning Lannister baggage train along the Blackwater Rush with Dothraki screamers and Drogon—introducing Westeros once again to.",
        "emotion": "grave",
        "pauseAfterMs": 520
      },
      {
        "text": "Crippled Cersei’s field army while forcing Jon Snow and Daenerys to seek a truce against the threat beyond the Wall.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "great-war-fall-of-wall": {
    "id": "great-war-fall-of-wall",
    "lines": [
      {
        "text": "In the television chronicle, the Night King returned to Eastwatch atop an undead dragon.",
        "emotion": "cold",
        "pauseAfterMs": 550
      },
      {
        "text": "Blue flame tore through eight thousand years of ice, opening the road south for the Army of the Dead.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "great-war-march-south": {
    "id": "great-war-march-south",
    "lines": [
      {
        "text": "In the television chronicle, a blizzard enveloped the northern plains as the dead overran Last Hearth.",
        "emotion": "cold",
        "pauseAfterMs": 520
      },
      {
        "text": "Across the North, Jon Snow, Daenerys, Unsullied, Dothraki, Free Folk, and Northern houses fortified Winterfell with dragonglass weapons and fire trenches.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "great-war-battle-winterfell": {
    "id": "great-war-battle-winterfell",
    "lines": [
      {
        "text": "In the television chronicle, through howling blizzard and dragon duels above the clouds, the dead overwhelmed Winterfell’s outer trenches and ramparts before the Night King entered the Godswood to kill Bran Stark—where Arya Stark.",
        "emotion": "cold",
        "pauseAfterMs": 520
      },
      {
        "text": "Shattered the Night King, undead Viserion, and the entire Army of the Dead in a single instant, saving the living at catastrophic cost.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "great-war-dawn-restored": {
    "id": "great-war-dawn-restored",
    "lines": [
      {
        "text": "In the television chronicle, with the Night King shattered, the unnatural tempest lifted over Winterfell’s smoking walls.",
        "emotion": "cold",
        "pauseAfterMs": 520
      },
      {
        "text": "After burning the fallen on towering funeral pyres, Daenerys and Jon turned their battered armies south to confront Cersei Lannister.",
        "emotion": "foreboding",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "final-war-ambush-dragonstone": {
    "id": "final-war-ambush-dragonstone",
    "lines": [
      {
        "text": "In the television chronicle, returning to Dragonstone, Euron Greyjoy’s Iron Fleet ambushed Daenerys’s ships with scorpions—killing Rhaegal and capturing Missandei, whose execution atop King’s Landing’s walls pushed Daenerys past the brink of mercy.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Left Drogon as the sole surviving dragon and hardened Daenerys for the fiery assault on King’s Landing.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "final-war-battle-kings-landing": {
    "id": "final-war-battle-kings-landing",
    "lines": [
      {
        "text": "In the television chronicle, drogon incinerated the Iron Fleet, shattered the city gates, and broke the Golden Company.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "Even after the city bells rang in surrender, Daenerys unleashed fire across every street and the Red Keep itself—igniting buried wildfire caches and killing Cersei and Jaime beneath the collapsing vaults.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "final-war-throne-melted": {
    "id": "final-war-throne-melted",
    "lines": [
      {
        "text": "In the television ending, amid the ashes of the Red Keep, Drogon unleashed his grief upon the Iron Throne.",
        "emotion": "mournful",
        "pauseAfterMs": 600
      },
      {
        "text": "A thousand forged blades melted into glowing slag, closing the age of the dragon seat.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  },
  "final-war-six-kingdoms-independent-north": {
    "id": "final-war-six-kingdoms-independent-north",
    "lines": [
      {
        "text": "In the television chronicle, convening inside the ruined Dragonpit, the great lords adopted elective monarchy and chose Bran I Stark (\"Bran the Broken\") to rule the Six Kingdoms with Tyrion as Hand, while Sansa.",
        "emotion": "foreboding",
        "pauseAfterMs": 520
      },
      {
        "text": "(Note: George R.",
        "emotion": "solemn",
        "pauseAfterMs": 0
      }
    ],
    "captionsOnly": false,
    "maxSeconds": 45
  }
}

export function getNarrationScript(eventId) {
  return NARRATION_SCRIPTS[eventId] || null
}
