// Personality Quiz ("Who Are You in Westeros?") & Battle Trivia Bank

export const PERSONALITY_RESULTS = {
  stark: {
    id: 'stark',
    title: 'Lord / Lady of House Stark',
    houseId: 'stark',
    region: 'The North',
    role: 'Warden & Protector',
    combatStyle: 'Northern Greatsword & Shield Wall',
    allegiance: 'The Independent North',
    motto: 'Winter Is Coming',
    description:
      'Your compass is honor, endurance, and quiet loyalty. You do not seek power for vanity — you step forward when duty demands it, and you never forget a debt of blood or kindness.',
  },
  lannister: {
    id: 'lannister',
    title: 'Scion of House Lannister',
    houseId: 'lannister',
    region: 'The Westerlands',
    role: 'Grand Strategist & Financier',
    combatStyle: 'Gilded Plate & Ruthless Precision',
    allegiance: 'The Golden Lion',
    motto: 'Hear Me Roar!',
    description:
      'Sharp, proud, and relentlessly strategic. You understand that wars are won with coin, leverage, and reputation long before steel ever leaves its scabbard.',
  },
  targaryen: {
    id: 'targaryen',
    title: 'Blood of House Targaryen',
    houseId: 'targaryen',
    region: 'Dragonstone / Crownlands',
    role: 'Dragonrider & Visionary',
    combatStyle: 'Valyrian Steel & Aerial Fire',
    allegiance: 'Fire and Blood',
    motto: 'Fire and Blood',
    description:
      'Driven by destiny, passion, and an unquenchable will to remake a broken world. You inspire fierce devotion — and you refuse to accept cages built by lesser minds.',
  },
  baratheon: {
    id: 'baratheon',
    title: 'Champion of House Baratheon',
    houseId: 'baratheon',
    region: 'The Stormlands',
    role: 'Vanguard Warlord',
    combatStyle: 'Warhammer & Relentless Charge',
    allegiance: 'The Crowned Stag',
    motto: 'Ours Is The Fury',
    description:
      'Unflinching in tempest and battle alike. You hate courtly lies and whisperers, preferring direct truth, iron resolve, and meeting every threat head-on.',
  },
  greyjoy: {
    id: 'greyjoy',
    title: 'Captain of House Greyjoy',
    houseId: 'greyjoy',
    region: 'The Iron Islands',
    role: 'Longship Reaver & Navigator',
    combatStyle: 'Boarding Axe & Sea Raids',
    allegiance: 'The Salt Throne',
    motto: 'We Do Not Sow',
    description:
      'Untamed, self-reliant, and fierce as the Ironman’s Bay. You take nothing on charity and bow to no distant throne — what you claim, you earn by grit and salt.',
  },
  tyrell: {
    id: 'tyrell',
    title: 'Diplomat of House Tyrell',
    houseId: 'tyrell',
    region: 'The Reach',
    role: 'Courtly Statesperson',
    combatStyle: 'Tournament Lance & Velvet Diplomacy',
    allegiance: 'Highgarden & Abundance',
    motto: 'Growing Strong',
    description:
      'Gracious on the surface and razor-sharp beneath. You win hearts with generosity and charm while quietly positioning your house at the very center of power.',
  },
  martell: {
    id: 'martell',
    title: 'Prince / Princess of House Martell',
    houseId: 'martell',
    region: 'Dorne',
    role: 'Spear-Duelist & Schemer',
    combatStyle: 'Agile Spear & Desert Guerrilla Tactics',
    allegiance: 'Unconquered Dorne',
    motto: 'Unbowed, Unbent, Unbroken',
    description:
      'Patient as the desert and venomous when provoked. You cherish freedom, passion, and equality — and you never submit to foreign crowns.',
  },
  nights_watch: {
    id: 'nights_watch',
    title: "Ranger of the Night's Watch",
    houseId: 'stark',
    region: 'The Wall',
    role: 'First Ranger',
    combatStyle: 'Dragonglass & Wilderness Scouting',
    allegiance: 'The Realms of Men',
    motto: 'I am the watcher on the walls.',
    description:
      'While southern lords squabble over golden chairs, you watch the dark horizon where real peril gathers. Selfless, hardy, and vigilant against the long night.',
  },
  maester: {
    id: 'maester',
    title: 'Archmaester of the Citadel',
    houseId: 'hightower',
    region: 'Oldtown (The Reach)',
    role: 'Grand Scholar & Chronicler',
    combatStyle: 'Knowledge, Ravens & Alchemy',
    allegiance: 'Truth & Recorded History',
    motto: 'A mind needs books as a sword needs a whetstone.',
    description:
      'Curiosity is your crown. You prize wisdom, medicine, astronomy, and history above brute conquest — believing memory alone keeps civilization from crumbling.',
  },
  kingsguard: {
    id: 'kingsguard',
    title: 'Sworn Shield of the Kingsguard',
    houseId: 'baratheon',
    region: "King's Landing",
    role: 'White Cloak Knight',
    combatStyle: 'Master Longsword & Duelist',
    allegiance: 'The Sacred Oath of Chivalry',
    motto: 'As High as Honor — In White Steel',
    description:
      'Your word is forged in unbreakable steel. You measure your worth not by gold or lineage, but by whom you protect when blades are drawn.',
  },
  whisperer: {
    id: 'whisperer',
    title: 'Master of Whisperers',
    houseId: 'targaryen',
    region: "King's Landing & Essos",
    role: 'Spymaster of the Small Council',
    combatStyle: 'Secrets, Leverage & Little Birds',
    allegiance: 'The Shadows Behind the Throne',
    motto: 'Power resides where men believe it resides.',
    description:
      'You read rooms before anyone speaks. Armies march and kings fall on the whispers you choose to share — or conceal.',
  },
}

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    prompt: 'A rival lord insults your family before the royal court. How do you answer?',
    options: [
      { text: 'Meet his gaze calmly; honor needs no theatrics, and winter remembers all.', weights: { stark: 3, nights_watch: 1 } },
      { text: 'Smile warmly, then quietly buy out every debt his house owes by dawn.', weights: { lannister: 3, tyrell: 1 } },
      { text: 'Challenge him to face you with spear or steel in the yard at sunrise.', weights: { martell: 2, baratheon: 2, kingsguard: 1 } },
      { text: 'Say nothing — and let a well-placed rumor ruin his reputation within a week.', weights: { whisperer: 3, tyrell: 2 } },
    ],
  },
  {
    id: 2,
    prompt: 'Which stronghold feels most like home to your spirit?',
    options: [
      { text: 'Winterfell’s ancient stone walls and quiet snowy Godswood.', weights: { stark: 3, nights_watch: 1 } },
      { text: 'Dragonstone’s obsidian cliffs overlooking dark volcanic seas.', weights: { targaryen: 3 } },
      { text: 'Highgarden’s sunlit courtyards or Oldtown’s towering library.', weights: { tyrell: 2, maester: 3 } },
      { text: 'Storm-lashed Pyke or the fortress of Storm’s End facing the gale.', weights: { greyjoy: 3, baratheon: 2 } },
    ],
  },
  {
    id: 3,
    prompt: 'Winter arrives early and grain stores run dangerously low. What is your first decree?',
    options: [
      { text: 'Open the lord’s granaries and share rations equally with the smallfolk.', weights: { stark: 2, tyrell: 2, nights_watch: 1 } },
      { text: 'Borrow from the Iron Bank to import Essosi grain and bind the realm to our purse.', weights: { lannister: 3, whisperer: 1 } },
      { text: 'Launch longships to raid rival ports and seize supplies by iron.', weights: { greyjoy: 3, baratheon: 1 } },
      { text: 'Consult Citadel almanacs, ration by math, and negotiate southern trade pacts.', weights: { maester: 3, martell: 1 } },
    ],
  },
  {
    id: 4,
    prompt: 'What is the truest foundation of lasting power in Westeros?',
    options: [
      { text: 'Overwhelming strength — fire, dragons, or an unbreakable army.', weights: { targaryen: 3, baratheon: 2 } },
      { text: 'Gold, alliances, and control of the institutions people depend on.', weights: { lannister: 2, tyrell: 3 } },
      { text: 'Information — knowing every secret before a single banner is raised.', weights: { whisperer: 3, maester: 2 } },
      { text: 'Oaths kept in dark times; men follow those they trust with their lives.', weights: { stark: 2, kingsguard: 3, nights_watch: 2 } },
    ],
  },
  {
    id: 5,
    prompt: 'You discover the King is planning an unjust act against an innocent realm. What do you do?',
    options: [
      { text: 'Speak the truth openly to his face, regardless of the personal cost.', weights: { stark: 2, baratheon: 2, kingsguard: 2 } },
      { text: 'Secretly warn the target through trusted agents so catastrophe is averted.', weights: { whisperer: 3, maester: 1 } },
      { text: 'Rally banners or dragons to break a tyrant’s wheel altogether.', weights: { targaryen: 3, martell: 2 } },
      { text: 'Stand apart from southern crowns — your watch lies on the far frontier.', weights: { nights_watch: 3, greyjoy: 1 } },
    ],
  },
  {
    id: 6,
    prompt: 'Choose your weapon in the War of the Five Kings:',
    options: [
      { text: 'A ancestral Valyrian steel blade passed down through generations.', weights: { stark: 2, targaryen: 2, kingsguard: 2 } },
      { text: 'A warhammer or heavy battleaxe built to shatter plate armor.', weights: { baratheon: 3, greyjoy: 2 } },
      { text: 'A fast, balanced Dornish spear — reach and precision beat brute force.', weights: { martell: 3 } },
      { text: 'A sealed raven scroll, a pouch of gold dragons, or a quill.', weights: { maester: 2, whisperer: 2, lannister: 2, tyrell: 1 } },
    ],
  },
  {
    id: 7,
    prompt: 'Which ancient oath or creed resonates deepest with you?',
    options: [
      { text: '"I am the shield that guards the realms of men."', weights: { nights_watch: 3, kingsguard: 2 } },
      { text: '"Unbowed, Unbent, Unbroken."', weights: { martell: 3, greyjoy: 1 } },
      { text: '"Fire and Blood."', weights: { targaryen: 3 } },
      { text: '"A mind needs books as a sword needs a whetstone."', weights: { maester: 3, lannister: 1 } },
    ],
  },
  {
    id: 8,
    prompt: 'At a grand royal feast, where are you most likely to be found?',
    options: [
      { text: 'At the high table charming allies, reading rivalries, and sealing betrothals.', weights: { tyrell: 3, lannister: 2 } },
      { text: 'Quietly watching from a shadowed pillar, listening to who speaks to whom.', weights: { whisperer: 3, martell: 1 } },
      { text: 'Drinking deep and trading war stories with seasoned knights.', weights: { baratheon: 3, greyjoy: 2 } },
      { text: 'Outside on the battlements watching the stars or inspecting the watch.', weights: { nights_watch: 2, stark: 2, kingsguard: 2 } },
    ],
  },
  {
    id: 9,
    prompt: 'A dragon appears above your keep. What is your immediate instinct?',
    options: [
      { text: 'Step forward without fear — fire recognizes its own.', weights: { targaryen: 3 } },
      { text: 'Study its flight pattern and search ancient scrolls for its weakness.', weights: { maester: 3, martell: 2 } },
      { text: 'Stand before those I swore to protect, shield raised even against fire.', weights: { kingsguard: 3, stark: 2, baratheon: 1 } },
      { text: 'Negotiate terms immediately — better an alliance than ashes.', weights: { tyrell: 2, lannister: 2, whisperer: 1 } },
    ],
  },
  {
    id: 10,
    prompt: 'What legacy do you wish the Maesters to record beside your name?',
    options: [
      { text: 'That I kept my honor unbroken even when the world went dark.', weights: { stark: 3, kingsguard: 2, nights_watch: 1 } },
      { text: 'That I rebuilt a broken realm through sheer audacity and vision.', weights: { targaryen: 3, lannister: 1 } },
      { text: 'That my people prospered, thrived, and never bent the knee to tyrants.', weights: { tyrell: 2, martell: 3, greyjoy: 1 } },
      { text: 'That my quiet hand steered kingdoms away from ruin unseen.', weights: { whisperer: 3, maester: 3 } },
    ],
  },
]

export const BATTLE_TRIVIA = [
  // Maester (Easy)
  {
    difficulty: 'Maester',
    question: 'What are the official words of House Stark of Winterfell?',
    options: ['Winter Is Coming', 'The North Remembers', 'Ours Is The Fury', 'Here We Stand'],
    answer: 0,
    explanation: '"Winter Is Coming" are the ancestral words of House Stark — a warning rather than a boast.',
  },
  {
    difficulty: 'Maester',
    question: 'Which dragon was ridden by Aegon the Conqueror during the Conquest of Westeros?',
    options: ['Vhagar', 'Balerion', 'Meraxes', 'Caraxes'],
    answer: 1,
    explanation: 'Aegon I rode Balerion the Black Dread, largest of all Targaryen dragons.',
  },
  {
    difficulty: 'Maester',
    question: 'What is the ancestral seat of House Lannister?',
    options: ['Highgarden', 'Storm’s End', 'Casterly Rock', 'Lannisport'],
    answer: 2,
    explanation: 'Casterly Rock is the towering carved fortress overlooking the Sunset Sea.',
  },
  {
    difficulty: 'Maester',
    question: 'What is the name of Jon Snow’s Valyrian steel bastard sword?',
    options: ['Ice', 'Oathkeeper', 'Longclaw', 'Heartsbane'],
    answer: 2,
    explanation: 'Lord Commander Jeor Mormont gifted House Mormont’s ancestral blade Longclaw to Jon Snow.',
  },
  // Knight (Medium)
  {
    difficulty: 'Knight',
    question: 'At which river ford did Robert Baratheon slay Prince Rhaegar Targaryen?',
    options: ['The Red Fork', 'The Ruby Ford', 'The Mander', 'The Blackwater Rush'],
    answer: 1,
    explanation: 'The ford of the Trident became known as the Ruby Ford after rubies shattered from Rhaegar’s armor.',
  },
  {
    difficulty: 'Knight',
    question: 'Which kingdom was the ONLY one never conquered by Aegon I and his dragons?',
    options: ['The North', 'The Vale', 'The Iron Islands', 'Dorne'],
    answer: 3,
    explanation: 'Dorne resisted Aegon’s Conquest and later joined the realm peacefully through marriage under Daeron II.',
  },
  {
    difficulty: 'Knight',
    question: 'Who built the colossal fortress of Harrenhal, only to perish inside it on the day it was completed?',
    options: ['Harren the Black', 'Argilac the Arrogant', 'Torrhen Stark', 'Mern IX Gardener'],
    answer: 0,
    explanation: 'King Harren Hoare (Harren the Black) roasted inside Kingspyre Tower under Balerion’s flames.',
  },
  {
    difficulty: 'Knight',
    question: 'Into which two Valyrian steel longswords was House Stark’s greatsword Ice reforged?',
    options: ['Blackfyre & Dark Sister', 'Oathkeeper & Widow’s Wail', 'Dawn & Heartsbane', 'Longclaw & Needle'],
    answer: 1,
    explanation: 'Master armorer Tobho Mott reforged Ice into Oathkeeper and Widow’s Wail on Tywin Lannister’s orders.',
  },
  // Lord (Hard)
  {
    difficulty: 'Lord',
    question: 'Which Targaryen queen rode Meraxes when the dragon was struck down at Hellholt in Dorne?',
    options: ['Visenya Targaryen', 'Rhaenys Targaryen', 'Alyssa Targaryen', 'Rhaenyra Targaryen'],
    answer: 1,
    explanation: 'Queen Rhaenys Targaryen perished along with Meraxes in 10 AC during the First Dornish War.',
  },
  {
    difficulty: 'Lord',
    question: 'Above which lake did Prince Daemon Targaryen and Prince Aemond Targaryen fight their final dragon duel?',
    options: ['Long Lake', 'The Gods Eye', 'Blackwater Bay', 'Shipbreaker Bay'],
    answer: 1,
    explanation: 'Caraxes and Vhagar plunged into the Gods Eye beside Harrenhal in 130 AC.',
  },
  {
    difficulty: 'Lord',
    question: 'Who forged six links of a Maester’s chain at the Citadel before growing bored and departing?',
    options: ['Tyrion Lannister', 'Oberyn Martell', 'Petyr Baelish', 'Rhaegar Targaryen'],
    answer: 1,
    explanation: 'Prince Oberyn Martell forged six links at the Citadel — including study of poisons — before leaving.',
  },
  {
    difficulty: 'Lord',
    question: 'What is the ancestral seat of House Dayne, forged where a meteorite fell?',
    options: ['Sunspear', 'Yronwood', 'Starfall', 'Sandstone'],
    answer: 2,
    explanation: 'Starfall guards the mouth of the Torrentine in Dorne and houses the pale greatsword Dawn.',
  },
  // Hand of the King (Master)
  {
    difficulty: 'Hand of the King',
    question: 'In which year AC was the Great Council held at Harrenhal that chose Viserys I over Rhaenys Targaryen?',
    options: ['88 AC', '101 AC', '129 AC', '233 AC'],
    answer: 1,
    explanation: 'The Great Council of 101 AC established male-line precedent, choosing Viserys over Laenor/Rhaenys.',
  },
  {
    difficulty: 'Hand of the King',
    question: 'Who was the 998th Lord Commander of the Night’s Watch?',
    options: ['Jeor Mormont', 'Jon Snow', 'Qorgyle', 'Eddison Tollett'],
    answer: 1,
    explanation: 'Jon Snow succeeded Jeor Mormont (997th) as the 998th Lord Commander of the Night’s Watch.',
  },
  {
    difficulty: 'Hand of the King',
    question: 'Which ancestral house ruled the Reach from Highgarden before perishing on the Field of Fire?',
    options: ['House Hightower', 'House Florent', 'House Gardener', 'House Tarly'],
    answer: 2,
    explanation: 'King Mern IX Gardener and his heirs burned on the Field of Fire, prompting steward Harlen Tyrell to yield Highgarden.',
  },
  {
    difficulty: 'Hand of the King',
    question: 'In Book Canon, which northern lord delivers the famous "The North Remembers" speech to Davos Seaworth?',
    options: ['Greatjon Umber', 'Wyman Manderly', 'Howland Reed', 'Galbart Glover'],
    answer: 1,
    explanation: 'Lord Wyman Manderly of White Harbor secretly vows vengeance for the Red Wedding in A Dance with Dragons.',
  },
]
