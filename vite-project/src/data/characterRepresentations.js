// Structured Dual Visual Identity Data (TV Series vs. A Song of Ice and Fire Novels)
// Covers all 157 characters in the archive with verified local assets under public/images/characters/
// (resolved cleanly via assetUrl() for GitHub Pages /GOT/ deployment).

import { NORTH_WESTERLANDS_REPS } from './characters/northAndWesterlands.js'
import { TARGARYENS_BARATHEONS_TYRELLS_REPS } from './characters/historicalTargaryensAndBaratheons.js'
import { DORNE_ISLANDS_VALE_RIVERLANDS_REPS } from './characters/dorneIslandsValeRiverlands.js'
import { WATCH_COURT_ESSOS_REPS } from './characters/watchFreeFolkCourtEssos.js'
import { HOUSE_OF_THE_DRAGON_REPRESENTATIONS } from './characters/houseOfTheDragon.js'

export const REPRESENTATION_FILTERS = [
  { id: 'all', label: 'All Characters' },
  { id: 'both', label: 'Both TV & Books' },
  { id: 'tv', label: 'TV Series' },
  { id: 'book', label: 'Book Canon' },
  { id: 'book-only', label: 'Book Exclusive' },
  { id: 'tv-only', label: 'TV Exclusive' },
]

export const ADAPTATION_FILTERS = [
  { id: 'all', label: 'All Adaptations & Eras' },
  { id: 'got', label: 'Game of Thrones' },
  { id: 'hotd', label: 'House of the Dragon' },
  { id: 'novels-only', label: 'Novels Only' },
]

export const CHARACTER_REPRESENTATIONS = {
  'eddard-stark': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/eddard-stark.webp',
      actor: 'Sean Bean',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 1 (flashbacks in S6)',
      appearance: 'Weathered northern lord in his early fifties with shoulder-length light-brown hair, a close-trimmed sandy beard, heavy fur-trimmed cloak, and solemn grey-blue eyes.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/eddard-stark.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'In his mid-thirties rather than fifties, Ned has the classic long, solemn Stark face, dark brown hair, dark grey eyes, and a closely trimmed beard just beginning to fleck with grey at the chin.',
      traits: [
        'Mid-30s (35 at the start of A Game of Thrones)',
        'Long, austere Stark face',
        'Dark brown hair and closely trimmed beard flecked with grey',
        'Dark, reflective grey eyes',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'Aged up roughly fifteen years on television to match Sean Bean, giving him a grizzled veteran look rather than a young lord still in his prime.',
      'In the books his hair and beard are dark brown rather than the lighter sandy-brown hair seen on HBO.',
    ],
  },

  'jon-snow': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/jon-snow.webp',
      actor: 'Kit Harington',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Compact, broad-shouldered northern commander with dark curly hair, full dark beard, brooding brown eyes, and layered black leather armor with heavy fur mantle.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/jon-snow.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Only fourteen at the opening of the saga, Jon is slender and graceful with a long narrow Stark face, dark brown hair, clean-shaven jaw, and dark grey eyes so deep they appear nearly black.',
      traits: [
        '14–17 years old across the published novels',
        'Slender, lean Northern build',
        'Long Stark face and straight dark brown hair',
        'Dark grey eyes almost black in shadow',
        'Burn-scarred right sword hand from saving Jeor Mormont',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'Significantly younger, leaner, and clean-shaven in the novels compared to Kit Harington’s bearded adult portrayal.',
      'Has classic Stark grey eyes and a long narrow face—strongly resembling Arya and Ned—rather than dark brown eyes and tight curls.',
    ],
  },

  'robb-stark': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/robb-stark.webp',
      actor: 'Richard Madden',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–3',
      appearance: 'Handsome young adult warrior with wavy dark-brown hair, trimmed beard, pale blue eyes, and boiled-leather Stark battle brigandine with fur cloak.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/robb-stark.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A stocky, muscular youth of fourteen to sixteen who strongly favors his Tully mother—thick reddish-brown auburn hair, bright deep blue eyes, fair skin, and the bronze-and-iron crown of Winter.',
      traits: [
        '14–16 years old during the War of the Five Kings',
        'Thick reddish-brown Tully auburn hair',
        'Bright blue eyes and fair complexion',
        'Stocky, fast-growing warrior build',
        'Wears the ancient bronze-and-iron crown ringed with nine iron swords',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'In the books Robb has unmistakably auburn Tully hair and wears a bronze-and-iron crown of swords; the TV series omitted the crown and gave him dark brown hair and a beard.',
      'Younger in the novels, making his unbeaten military record against Tywin Lannister even more astonishing to southern lords.',
    ],
  },

  'sansa-stark': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/sansa-stark.webp',
      actor: 'Sophie Turner',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Tall, commanding auburn-haired noblewoman transitioning from southern pastel silks to structured dark northern gowns, wolf-embroidered armor accents, and silver direwolf crown.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/sansa-stark.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A slender young highborn girl (11–13 across the novels) with thick flowing auburn Tully hair, bright blue eyes, high cheekbones, and poise beyond her years—later dyeing her hair dark brown in the Vale as "Alayne Stone."',
      traits: [
        '11–13 years old across the novels',
        'Thick auburn Tully hair (dyed dark brown in the Vale)',
        'Bright blue eyes and high Tully cheekbones',
        'Tall and graceful for her age',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Several years younger in the books and currently disguised as dark-haired Alayne Stone in the Vale rather than crowned Queen in the North.',
      'Her core physical hallmarks—auburn hair, blue eyes, and tall poised stature—align very closely with Sophie Turner’s casting.',
    ],
  },

  'arya-stark': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/arya-stark.webp',
      actor: 'Maisie Williams',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Petite, wiry young woman with dark brown hair (cropped short during her Riverlands years, pulled back in later seasons), expressive dark eyes, and asymmetrical northern leather jerkin.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/arya-stark.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'A scrawny, fierce girl of nine to eleven with a long, narrow Stark face (teased as "Arya Horseface"), tangled brown hair, sharp grey eyes, and a lean tomboyish frame often mistaken for a boy.',
      traits: [
        '9–11 years old across the published books',
        'Long narrow Stark face mirroring Jon Snow and Lyanna Stark',
        'Messy dark brown hair and sharp grey eyes',
        'Left-handed swordswoman wielding slender Needle',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'In the books Arya has a long, narrow Stark face rather than Maisie Williams’s rounder features, and is strongly noted to resemble young Lyanna Stark.',
      'Retains grey Stark eyes in the novels and remains much younger throughout her Braavos apprenticeship.',
    ],
  },

  'bran-stark': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/bran-stark.webp',
      actor: 'Isaac Hempstead Wright',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–4, 6–8',
      appearance: 'Thin, stoic young man with straight dark-brown hair, detached distant gaze, dressed in dark fur-lined northern robes seated in his wheeled wooden chair.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/bran-stark.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Only seven at the start of A Game of Thrones (nine to ten by A Dance with Dragons), Bran inherits his mother’s thick auburn Tully hair and bright deep blue eyes.',
      traits: [
        '7–10 years old across the published novels',
        'Thick reddish-brown Tully auburn hair',
        'Deep blue Tully eyes',
        'Small, paralyzed lower limbs wrapped in heavy northern furs',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Has bright auburn hair and blue Tully eyes in the novels, whereas the TV series gave him dark brown hair and dark eyes.',
      'Remains a young child inside Bloodraven’s cavern north of the Wall in the published books.',
    ],
  },

  'daenerys-targaryen': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/daenerys-targaryen.webp',
      actor: 'Emilia Clarke',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Regal young woman with intricately braided platinum-silver hair, dark eyebrows, green-blue eyes, and dramatic structured dragon-scale wool, velvet, and silver-chained cloaks.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/daenerys-targaryen.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Petite, lithe teenage queen (13–16 in the books) of striking Valyrian beauty, with luminous pale silver-gold hair and unmistakable vivid violet eyes, often wearing Qartheen or Ghiscari silks and a three-headed dragon crown.',
      traits: [
        '13–16 years old across the published books',
        'Pale silver-gold Valyrian hair (burned off in Drogo’s pyre and regrowing)',
        'Vivid violet Targaryen eyes',
        'Slender, delicate frame with commanding royal bearing',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Possesses unmistakable vivid violet eyes in the novels (Emilia Clarke wore contact lenses briefly in testing before HBO opted for natural eyes).',
      'Her hair completely burns away in Khal Drogo’s funeral pyre in the books and grows back gradually over the next two novels, whereas on TV her hair emerges unburnt.',
    ],
  },

  'aerys-ii': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/aerys-ii.webp',
      actor: 'David Rintoul',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 6 (Vision Flashback)',
      appearance: 'Frail, wild-eyed older king with wispy white-silver hair, trimmed white beard, dark regal tunic, and frantic expression crying "Burn them all!" before the Iron Throne.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/aerys-ii.jpg',
      source: 'A Song of Ice and Fire / The World of Ice & Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Though only thirty-nine when slain, Aerys looked sixty—emaciated, scabbed from Iron Throne cuts, refusing blades near his skin so his silver-gold hair hung matted to his waist, his beard grew wild and tangled, and his yellowing fingernails grew nine inches long.',
      traits: [
        'Died at 39 yet appeared skeletal and ancient',
        'Waist-length matted silver-gold hair and scraggly beard',
        'Nine-inch yellowing fingernails from refusing blades',
        'Manic violet Targaryen eyes and Iron Throne scars',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'The novels emphasize his grotesque physical neglect—waist-length unwashed hair, tangled beard, and nine-inch claw-like fingernails—far more severely than the brief TV flashback.',
    ],
  },

  'rhaegar-targaryen': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/rhaegar-targaryen.webp',
      actor: 'Wilf Scolding',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 7 (Flashback)',
      appearance: 'Clean-shaven young prince with long parted pale-blond hair, warm eyes, and black quilted velvet doublet adorned with crimson stitching during his secret wedding in Dorne.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/rhaegar-targaryen.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Universally described as hauntingly handsome, tall, and melancholic, with long lustrous silver-gold hair, deep dark indigo-violet eyes, and night-black plate armor inlaid with a three-headed dragon of rubies.',
      traits: [
        'Tall, lean, exceptionally handsome Valyrian prince',
        'Long flowing silver-gold hair',
        'Deep indigo-violet eyes filled with quiet melancholy',
        'Black plate armor with a ruby three-headed dragon across the breastplate',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'The TV flashback styled Wilf Scolding in a wig very similar to Viserys’s, whereas book descriptions emphasize tall, haunting, almost otherworldly Valyrian beauty and deep indigo eyes.',
    ],
  },

  'viserys-targaryen': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/viserys-targaryen.webp',
      actor: 'Harry Lloyd',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 1',
      appearance: 'Lean, angular young exile with shoulder-length pale platinum-blond hair, sharp sneering features, pale eyes, and black doublet lined with crimson dragon-scale collar.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/viserys-targaryen.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Gaunt, nervous, and sharp-featured with pale lilac eyes, silver-gold hair, restless hands constantly fingering his borrowed sword hilt, and worn Targaryen silks.',
      traits: [
        'Gaunt, wiry, sharp-faced frame',
        'Pale silver-gold hair and pale lilac-violet eyes',
        'Nervous, brittle, arrogant demeanor',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Harry Lloyd’s costume, build, and volatile demeanor closely match the novels, differing mainly in eye color (pale lilac in the books) and slightly older age.',
    ],
  },

  'rhaenyra-targaryen': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/rhaenyra-targaryen.webp',
      actor: "Emma D'Arcy (Adult) / Milly Alcock (Young)",
      adaptation: 'House of the Dragon (HBO)',
      seasons: 'Seasons 1–3',
      appearance: 'Sharp-featured, slender Targaryen queen with silver-white braided hair, light grey-blue eyes, crimson-and-black mail or velvet gowns, and Viserys I’s golden heraldic crown.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/rhaenyra-targaryen.webp',
      source: 'Fire & Blood',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Called "the Realm’s Delight" in youth, Fire & Blood notes that after six pregnancies Rhaenyra grew stout and thick-waisted yet stayed fiercely proud, wearing long braided silver-gold hair, violet eyes, lavish rings, and richly jeweled black-and-red velvet.',
      traits: [
        'Silver-gold hair braided in the fashion of Visenya Targaryen',
        'Proud purple-violet eyes',
        'Fuller, stout regal figure after bearing six children',
        'Habitually turns lavish jeweled rings on her fingers and wears Viserys’s band crown',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Fire & Blood explicitly notes that six childbirths left Rhaenyra fuller-figured and stout—a trait she resented compared to Alicent Hightower—whereas House of the Dragon keeps her slender.',
      'Has vivid purple eyes and an extravagant love of velvet and gemstones in Fire & Blood.',
    ],
  },

  'daemon-targaryen': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/daemon-targaryen.webp',
      actor: 'Matt Smith',
      adaptation: 'House of the Dragon (HBO)',
      seasons: 'Seasons 1–3',
      appearance: 'Lean, sharp-jawed Targaryen warrior-prince with silver-blond hair shifting between short and shoulder-length, intense pale eyes, dark embossed leather, and red-black dragon-wing plate.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/daemon-targaryen.webp',
      source: 'Fire & Blood / The Rogue Prince',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Dashing, dangerously handsome Valyrian rogue with long silver-gold hair, piercing violet eyes, mocking half-smile, black-and-crimson dragon armor, and the slender Valyrian steel blade Dark Sister.',
      traits: [
        'Lean, agile, conventionally dashing Valyrian features',
        'Long flowing silver-gold hair',
        'Piercing violet Targaryen eyes',
        'Wields Dark Sister and wears crimson-and-black plate armor',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Fire & Blood depicts Daemon as classically dashing with violet eyes and consistently longer hair, while Matt Smith brings a starker, more predatory angular silhouette.',
    ],
  },

  'aegon-i-targaryen': {
    presence: 'book-only',
    tv: null,
    book: {
      image: 'images/characters/book/aegon-i-targaryen.webp',
      source: 'The World of Ice & Fire / Fire & Blood',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Tall, broad-shouldered, and charismatic warrior-king with short-cropped silver-gold hair, fierce purple eyes, black scale armor, crimson cloak, Blackfyre at his hip, and a simple Valyrian steel circlet set with square-cut rubies.',
      traits: [
        'Tall, broad-shouldered, commanding warrior stature',
        'Short-cropped silver-gold Valyrian hair',
        'Intense purple Targaryen eyes',
        'Valyrian steel circlet crown set with large square-cut rubies',
        'Wields Blackfyre and rides Balerion the Black Dread',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Aegon the Conqueror has not yet appeared in any live-action television adaptation; he exists exclusively in George R. R. Martin’s novels and historical chronicles (and animated lore extras).',
    ],
  },

  'young-griff': {
    presence: 'book-only',
    tv: null,
    book: {
      image: 'images/characters/book/young-griff.webp',
      source: 'A Dance with Dragons',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A lithe, strikingly handsome youth of sixteen to eighteen who dyes his silver-gold Targaryen hair bright Tyroshi blue to conceal his identity—making his deep purple-indigo eyes appear dark blue beneath long eyelashes.',
      traits: [
        'Lithe, graceful, handsome teenage build',
        'Hair dyed bright blue (hiding pale silver-gold Targaryen roots)',
        'Deep dark purple eyes that look blue beneath the dye',
        'Long dark eyelashes and clean-shaven aristocratic features',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Completely omitted from HBO’s Game of Thrones, which merged fragments of his Golden Company invasion arc into Cersei Lannister and Jon Snow.',
    ],
  },

  'tywin-lannister': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/tywin-lannister.webp',
      actor: 'Charles Dance',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–4',
      appearance: 'Tall, regal, ice-cold patriarch with neatly swept thinning blonde-white hair, close-trimmed full beard, piercing pale blue-grey eyes, dark quilted doublets, and golden Hand of the King brooch.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/tywin-lannister.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Extremely tall, broad-shouldered, and terrifyingly imposing—completely bald after shaving off his thinning hair, framed by thick bushy golden side-whiskers on his cheeks with a clean-shaven chin and upper lip, and pale green eyes flecked with gold.',
      traits: [
        'Completely bald shaved head (refusing to keep thinning hair)',
        'Thick golden side-whiskers framing a clean-shaven chin and upper lip',
        'Pale cold green eyes flecked with gold',
        'Tall, broad-shouldered, powerful build',
        'Wears crimson-and-gold Lannister plate and a golden chain of linked hands',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'In the books Tywin shaves his head completely bald and sports dramatic bushy golden mutton-chop whiskers with a bare chin; Charles Dance kept thinning swept hair and a neat full beard.',
      'Has cold green eyes flecked with gold in the novels rather than pale blue-grey eyes.',
    ],
  },

  'tyrion-lannister': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/tyrion-lannister.webp',
      actor: 'Peter Dinklage',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Charismatic dwarf nobleman with tousled sandy-brown wavy hair, full beard in later seasons, expressive hazel-green eyes, a clean vertical scar across his cheek and nose, and dark tailored doublets.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/tyrion-lannister.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A dwarf with disproportionately short stunted legs, prominent jutting brow, mismatched eyes (one green, one black), lank straight hair so pale blond it is nearly white, and—after the Battle of the Blackwater—a horrific jagged facial slash removing three-quarters of his nose.',
      traits: [
        'Mismatched eyes: one green and one black',
        'Lank straight pale-blond hair mixed with black strands',
        'Prominent overhanging brow and stunted, painful legs',
        'Severe Blackwater battle scar removing most of his nose (from A Storm of Swords onward)',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Far more physically scarred and conventionally unattractive in the novels—including heterochromia (one black eye, one green eye) and losing most of his nose at the Blackwater.',
      'HBO gave Peter Dinklage a much neater scar, matching eyes, and handsome wavy brown hair and beard.',
    ],
  },

  'cersei-lannister': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/cersei-lannister.webp',
      actor: 'Lena Headey',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Regal, fierce Lannister queen with cascading golden hair in earlier seasons and a severe close-cropped pixie cut after her Walk of Atonement, wearing black-and-silver armored gowns in her reign.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/cersei-lannister.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Celebrated as the most beautiful woman in the Seven Kingdoms—cascading golden curls, vivid emerald-green Lannister eyes, pale flawless skin, and lavish crimson-and-gold silk gowns embroidered with roaring lions.',
      traits: [
        'Bright cascading golden Lannister hair (shorn brutally by the Faith in ADWD)',
        'Vivid emerald-green eyes',
        'Striking aristocratic twin likeness to Jaime Lannister',
        'Lavish crimson, emerald, and cloth-of-gold court gowns',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Both TV and Book versions share golden hair and regal poise, though Cersei’s emerald-green eyes and exact mirror-twin resemblance to Jaime are emphasized even more strongly in the books.',
      'In later novels Cersei begins drinking heavily and noticing her gowns tightening—a subtle vanity arc not mirrored on HBO.',
    ],
  },

  'jaime-lannister': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/jaime-lannister.webp',
      actor: 'Nikolaj Coster-Waldau',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Tall, handsome knight progressing from long golden locks and white Kingsguard plate to shorter darkened hair, salt-and-pepper beard, gilded prosthetic hand, and Lannister crimson armor.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/jaime-lannister.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'The archetypal storybook golden knight—tall, athletic, thick curled golden hair, flashing emerald-green eyes, arrogant smile, clad in gleaming white enameled plate and snowy cloak before captivity leaves him leaner and scarred with a golden hand.',
      traits: [
        'Thick shining golden curls and vivid emerald-green eyes',
        'Tall, lithe swordsman’s build mirroring Cersei’s beauty',
        'White enameled Kingsguard armor and gilded prosthetic right hand',
        'Shaves his head during Riverlands captivity before letting golden stubble grow',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Nikolaj Coster-Waldau’s hair darkens noticeably across later seasons, whereas in the books Jaime remains unmistakably golden-haired with bright Lannister green eyes.',
    ],
  },

  'robert-baratheon': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/robert-baratheon.webp',
      actor: 'Mark Addy',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 1',
      appearance: 'Stout, boisterous bearded king of medium height with salt-and-pepper brown hair and beard, red-flushed cheeks, heavy fur cloak, and antlered golden crown.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/robert-baratheon.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A colossal six-foot-six giant of a man gone hugely to fat in his mid-thirties—thick coarse coal-black hair, a massive wild black beard hiding his double chin, fierce blue eyes bloodshot from wine, and booming presence.',
      traits: [
        'Towering 6′6″ Baratheon frame gone heavily to fat',
        'Thick coarse coal-black hair ("the seed is strong")',
        'Massive wild black beard and fierce blue eyes',
        'Antlered golden crown and black-and-gold velvet doublets',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'In the books Robert is a towering 6′6″ black-haired giant whose massive stature still intimidates everyone in the room; Mark Addy was noticeably shorter with lighter brown-grey hair.',
      'Robert’s coal-black hair and blue eyes are a crucial genetic plot clue ("black of hair") throughout A Game of Thrones.',
    ],
  },

  'stannis-baratheon': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/stannis-baratheon.webp',
      actor: 'Stephen Dillane',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 2–5',
      appearance: 'Stern, trim middle-aged commander with short salt-and-pepper hair, close-cropped grey stubble, piercing cold eyes, and dark iron-plated gambeson.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/stannis-baratheon.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Tall, broad-shouldered, and iron-hard in his mid-thirties—completely balding on top with only a tight dark fringe around the sides, hollow gaunt cheeks shadowed by a close-cropped dark beard, deep-set dark blue eyes, and a red-gold crown shaped like flames.',
      traits: [
        'Mid-30s yet gaunt and iron-hardened',
        'Balding crown with a tight fringe of coal-black hair',
        'Hollow cheeks, clenched jaw, and deep dark blue eyes',
        'Wears a crown of red gold wrought like flickering flames',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Stannis is significantly younger (34–35) and noticeably balding with jet-black hair and dark blue eyes in the books, whereas Stephen Dillane played him older with fuller greying hair.',
      'Wears a striking flame-shaped crown of red gold in the novels, omitted on television.',
    ],
  },

  'renly-baratheon': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/renly-baratheon.webp',
      actor: 'Gethin Anthony',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–2',
      appearance: 'Slender, poised young lord with neat dark-brown hair, trimmed beard, warm smile, and dark green-and-gold quilted doublets and antlered golden circlet.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/renly-baratheon.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'The spitting image of young Robert Baratheon—over six feet tall, powerfully muscled and broad-shouldered at twenty-one, clean-shaven jaw, long glossy jet-black hair falling to his shoulders, laughing deep blue eyes, and gleaming emerald-green enameled plate armor.',
      traits: [
        'Over 6 feet tall and broad-shouldered like young Robert',
        'Long glossy coal-black hair brushed to his shoulders',
        'Clean-shaven with bright laughing blue eyes',
        'Wears enameled emerald-green armor and golden antlers',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'In the books Renly is a towering, muscular, clean-shaven mirror of Robert in his prime with long black hair—very different from Gethin Anthony’s slimmer, shorter-haired bearded styling.',
    ],
  },

  'joffrey-baratheon': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/joffrey-baratheon.webp',
      actor: 'Jack Gleeson',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–4',
      appearance: 'Slight, sneering teenage king with short cropped golden-blond hair, pale cold eyes, and opulent crimson-and-gold brocade doublets topped with a slender antler-vine crown.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/joffrey-baratheon.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Tall for his age (12–13 in the novels) with thick golden curls, bright emerald-green Lannister eyes, and full pouting lips that twist easily into petulant cruelty.',
      traits: [
        '12–13 years old across the novels',
        'Tall and slender for his age',
        'Thick golden curls and vivid Lannister green eyes',
        'Full, pouting lips and haughty princely posture',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Younger, taller for his age, and sporting thick golden curls in the novels rather than Jack Gleeson’s closely cropped hair.',
    ],
  },

  'olenna-tyrell': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/olenna-tyrell.webp',
      actor: 'Diana Rigg',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 3–7',
      appearance: 'Dignified, sharp-witted elderly matriarch wearing a signature white linen wimple and veil over pale blue-and-gold Highgarden gowns, projecting effortless dry authority.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/olenna-tyrell.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'A tiny, shrunken, wizened old woman with silvery-white hair, deeply lined skin, sparkling shrewd eyes, and rich green-and-gold Tyrell brocades embroidered with golden roses.',
      traits: [
        'Tiny, wizened stature belying fierce political command',
        'Silvery-white hair beneath a Highgarden wimple',
        'Sharp, observant, amused eyes',
        'Deep emerald velvet embroidered with golden roses',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Diana Rigg’s iconic wimple and biting aristocratic presence match the novels remarkably well, though book Olenna is even tinier and more overtly frail-looking.',
    ],
  },

  'margaery-tyrell': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/margaery-tyrell.webp',
      actor: 'Natalie Dormer',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 2–6',
      appearance: 'Poised, alluring young woman in her twenties with long chestnut-brown hair, knowing asymmetrical smirk, and avant-garde tailored royal silks in ice-blue, cream, and gold.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/margaery-tyrell.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'A lovely, slender sixteen-year-old maiden with soft tumbling curls of brown hair, wide doe-like brown eyes, shy sweet smile, and lush emerald-and-gold Reach gowns.',
      traits: [
        '16 years old during her royal marriages',
        'Soft curly brown hair and wide doe-like brown eyes',
        'Sweet, disarming smile hiding sharp Tyrell ambition',
        'Highgarden emerald and gold-rose silks',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Significantly younger (sixteen) and styled with sweeter, doe-eyed brown-eyed innocence in the novels compared to Natalie Dormer’s older, overtly knowing courtly glamour.',
    ],
  },

  'theon-greyjoy': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/theon-greyjoy.webp',
      actor: 'Alfie Allen',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Lean, haunted Ironborn warrior with shaggy light-brown hair, hollow weary eyes, and weathered salt-stained leather-and-iron Greyjoy armor.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/theon-greyjoy.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Initially a lean, dark-haired, cockily handsome youth of nineteen with black hair and a ready smirk; after Ramsay Bolton’s captivity, reduced to a skeletal shadow with brittle white hair, missing teeth, and missing fingers who looks forty years older.',
      traits: [
        '19–20 years old with black hair and sharp smirk in AGOT',
        'Black-and-gold Greyjoy sea cloak and recurve bow',
        'In ADWD: emaciated, hair turned brittle white, missing teeth and fingers',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'The novels transform Theon’s physical appearance far more drastically under Ramsay—turning his black hair completely white, shattering his teeth, and aging him decades visually.',
      'Has black hair in the novels rather than Alfie Allen’s lighter brown hair.',
    ],
  },

  'euron-greyjoy': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/euron-greyjoy.webp',
      actor: 'Pilou Asbæk',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 6–8',
      appearance: 'Swaggering, weathered sea-raider with short tousled dark hair, trimmed beard, both eyes intact, and dark studded leather pirate coat.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/euron-greyjoy.webp',
      source: 'A Feast for Crows / A Dance with Dragons / TWOW Sample',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Pale, eerily handsome sorcerer-pirate with black hair, neat dark beard, a black leather eyepatch concealing his terrifying "blood eye," a single bright blue "smiling eye," blue-stained shade-of-the-evening lips, and a full suit of smoky Valyrian steel armor.',
      traits: [
        'Black leather eyepatch over his left "blood eye"',
        'Bright blue right "smiling eye"',
        'Lips stained faint blue from drinking shade of the evening',
        'Possesses a full suit of priceless Valyrian steel armor and Dragonbinder',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'One of the sharpest visual divergences in the series: book Euron is an eldritch, eyepatched sorcerer-king with blue-stained lips and Valyrian steel armor, whereas TV Euron dropped the eyepatch, sorcery, and Valyrian armor for a brash raider look.',
    ],
  },

  'victarion-greyjoy': {
    presence: 'book-only',
    tv: null,
    book: {
      image: 'images/characters/book/victarion-greyjoy.webp',
      source: 'A Feast for Crows / A Dance with Dragons',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A massive, bull-chested Ironborn admiral with grey-streaked dark hair, hard square jaw, heavy full-plate armor worn even on deck, an iron kraken-tentacled helm, and a left arm charred smoking black by Moqorro’s fire magic.',
      traits: [
        'Massive, bull-chested, square-jawed warrior build',
        'Wears full plate armor and an iron kraken helm aboard ship',
        'Left hand and forearm charred black and smoking with fire magic (ADWD)',
        'Wields a heavy bearded battleaxe',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Completely omitted from HBO’s Game of Thrones; his naval journey to Meereen was partially folded into Yara and Theon Greyjoy.',
    ],
  },

  'oberyn-martell': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/oberyn-martell.webp',
      actor: 'Pedro Pascal',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 4',
      appearance: 'Charismatic, sun-bronzed Dornish prince with wavy dark hair, light beard and mustache, warm intense eyes, and flowing ochre-and-gold embroidered silk robes.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/oberyn-martell.webp',
      source: 'A Storm of Swords',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Lithe, dangerous, olive-skinned prince in his early forties with lustrous black hair streaked with silver at the temples, a pronounced widow’s peak, fierce black viper eyes, and copper-scaled Dornish battle silk.',
      traits: [
        'Lustrous black hair with silver streaks and sharp widow’s peak',
        'Fierce black viper-like eyes and arched eyebrows',
        'Lithe, lethal spear-fighter in crimson-and-ochre Dornish silks',
        'Rides in polished copper-scale armor with a gleaming eight-foot spear',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Pedro Pascal captured Oberyn’s magnetism and golden-ochre Dornish style brilliantly, while the books accentuate his widow’s peak, black viper eyes, and silver-streaked hair.',
    ],
  },

  'arianne-martell': {
    presence: 'book-only',
    tv: null,
    book: {
      image: 'images/characters/book/arianne-martell.webp',
      source: 'A Feast for Crows / TWOW Sample',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A striking, petite, voluptuous olive-skinned Dornish princess in her early twenties with glossy tumbling black ringlet curls, large dark liquid eyes, full lips, and flowing golden-orange and crimson Sunspear silks.',
      traits: [
        'Olive-skinned Dornish beauty in her early 20s',
        'Thick glossy ringlets of black hair to her shoulders',
        'Large dark expressive eyes and gold sun-and-spear jewelry',
        'Flowing, airy Dornish silks of saffron, crimson, and gold',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Entirely omitted from HBO’s Game of Thrones, where Dorne’s succession and political plots were condensed onto Ellaria Sand and the Sand Snakes.',
    ],
  },

  'jon-arryn': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/jon-arryn.webp',
      actor: 'John Standing',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 1 Episode 1 (Funeral Bier)',
      appearance: 'Elderly grey-haired lord laid to rest in solemn blue-and-cream robes with painted eye stones upon his funeral bier inside the Great Sept of Baelor.',
      objectPosition: 'center 30%',
    },
    book: {
      image: 'images/characters/book/jon-arryn.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Described in memory as a dignified, broad-shouldered elderly nobleman in his seventies with thinning silver-white hair, hawkish aristocratic features, solemn eyes, Arryn sky-blue mantle, and the golden Hand’s chain.',
      traits: [
        'Elderly Vale patriarch in his 70s',
        'Hawkish noble profile and thinning silver-white hair',
        'Sky-blue and cream House Arryn attire with falcon-and-moon clasp',
        'Wore the golden chain of the Hand of the King for fourteen years',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Only seen posthumously on his funeral bier in the HBO pilot, whereas the books develop his noble bearing through Ned Stark’s and Robert Baratheon’s memories.',
    ],
  },

  'catelyn-stark': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/catelyn-stark.webp',
      actor: 'Michelle Fairley',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–3',
      appearance: 'Dignified, resolute northern matriarch in her late forties with muted auburn-brown hair pinned half-back, heavy woven grey-and-blue wool gowns, and protective intensity.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/catelyn-stark.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A fair, striking noblewoman in her mid-thirties with long thick auburn-red Tully hair, bright blue eyes, high cheekbones, and scars across her fingers from stopping Bran’s assassin.',
      traits: [
        'Mid-30s (33–35 across the first three novels)',
        'Long thick auburn-red Tully hair and bright blue eyes',
        'High cheekbones and dignified Riverlands poise',
        'Deeply scarred hands from fighting the catspaw assassin',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Roughly a decade younger with brighter auburn hair and vivid blue eyes in the novels.',
      'In the books her story continues past the Red Wedding through her terrifying resurrection as Lady Stoneheart—omitted from HBO.',
    ],
  },

  'lady-stoneheart': {
    presence: 'book-only',
    tv: null,
    book: {
      image: 'images/characters/book/lady-stoneheart.jpg',
      source: 'A Storm of Swords / A Feast for Crows',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'The horrifying resurrected husk of Catelyn Stark: flesh gone dead-white and soft like curdled milk, hair thinned and brittle white, hollow burning eyes full of silent hate, a deep unhealed throat wound forcing her to press her neck to rasp words, cradling Robb Stark’s bronze-and-iron crown.',
      traits: [
        'Deathly pale grey-white skin scarred from the river and Red Wedding',
        'Thinning brittle white hair beneath a dark tattered hood',
        'Deep slashed throat wound preventing normal speech',
        'Hollow eyes burning with merciless vengeance; carries Robb’s crown',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'One of the most famous book-exclusive characters; omitted entirely from HBO’s Game of Thrones, with parts of her vengeance against House Frey reassigned to Arya Stark.',
    ],
  },

  'jeor-mormont': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/jeor-mormont.webp',
      actor: 'James Cosmo',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–3',
      appearance: 'Stout, gruff older commander with thick shaggy white hair, full grey-white beard, weathered blue eyes, and heavy fur-collared black Night’s Watch cloak.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/jeor-mormont.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Huge, barrel-chested, and balding on top with a massive shaggy grey beard, fierce weathered gaze, heavy black bearskin-trimmed Night’s Watch wool, and his talkative black raven perched constantly upon his shoulder.',
      traits: [
        'Massive barrel-chested "Old Bear" stature',
        'Bald crown paired with a thick shaggy grey-white beard',
        'Accompanied everywhere by his talking black raven ("Corn!")',
        'Gifted the Valyrian steel bastard sword Longclaw to Jon Snow',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'In the books Jeor is bald on top and rarely seen without his loud talking raven perched on his shoulder; James Cosmo kept a full mane of white hair and the raven was omitted.',
    ],
  },

  'samwell-tarly': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/samwell-tarly.webp',
      actor: 'John Bradley',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Warm, stout young scholar with curly dark-brown hair, trimmed dark beard, kind dark eyes, transitioning from black Night’s Watch furs to grey Grand Maester robes and forged chain.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/samwell-tarly.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A very heavy, round-faced fifteen-year-old boy with pale moon-like cheeks, dark hair, nervous gentle eyes, bundled in oversized layers of black Night’s Watch wool tending the Castle Black rookery.',
      traits: [
        '15–17 years old across the novels',
        'Very stout frame with a pale, round moon-shaped face',
        'Dark hair and gentle, bookish expression',
        'Layered black Night’s Watch robes and Citadel novice chains',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Younger and clean-shaven in the novels compared to John Bradley’s bearded adult portrayal, though both share the exact gentle warmth and scholarly build.',
    ],
  },

  'maester-aemon': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/maester-aemon.webp',
      actor: 'Peter Vaughan',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1, 3–5',
      appearance: 'Frail, gentle blind elder with wispy white hair, serene milky eyes, heavy steel-linked maester’s chain, and layered dark wool robes at Castle Black.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/maester-aemon.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A tiny, shrunken, blind centenarian (102 years old) with a completely bald wrinkled head, frail translucent hands, milky sightless eyes, grey maester robes, and a heavy multi-metal chain hanging loose around his thin neck.',
      traits: [
        '102 years old—oldest known man in Westeros',
        'Shrunken, frail stature and bald wrinkled skull',
        'Milky blind eyes and gentle prophetic clarity',
        'Multi-metal Citadel maester’s chain over grey wool',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Peter Vaughan’s portrayal is remarkably faithful to the books; the chief difference is Aemon’s fate—dying peacefully at Castle Black on TV versus aboard the Cinnamon Wind at sea in A Feast for Crows.',
    ],
  },

  'tormund-giantsbane': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/tormund-giantsbane.webp',
      actor: 'Kristofer Hivju',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 3–8',
      appearance: 'Tall, fierce wildling warrior in his late thirties with a blazing fiery-red mane and thick ginger beard, intense blue eyes, and rugged layered fur-and-leather armor.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/tormund-giantsbane.webp',
      source: 'A Storm of Swords / A Dance with Dragons',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Shorter, immensely broad-chested older Free Folk chieftain in his fifties with a massive bushy white beard, wild white-streaked hair, laughing weathered face, and heavy golden arm-bands carved with First Men runes.',
      traits: [
        'Older war-chief in his 50s with thick bushy white beard',
        'Shorter than Jon Snow yet massively broad-chested and muscular',
        'Wears thick golden armbands engraved with ancient First Men runes',
        'Boisterous, booming laugh and father of five children',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Book Tormund is an older, shorter, white-bearded chieftain wearing ancient rune-carved gold armbands—a vivid contrast to Kristofer Hivju’s towering, fiery-ginger TV look.',
    ],
  },

  'khal-drogo': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/khal-drogo.webp',
      actor: 'Jason Momoa',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Season 1 (Vision in S2)',
      appearance: 'Towering, powerfully muscled warlord with copper-bronze skin, kohl-lined eyes, scar slashing through his left eyebrow, full braided beard and long black hair braid, painted torso, and heavy brass medallion belt.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/khal-drogo.webp',
      source: 'A Game of Thrones',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A colossal, cat-graceful bronze-skinned Dothraki khal with fierce almond eyes, long drooping black mustachios bound with golden rings, a waist-length uncut black braid chiming with tiny silver-and-bronze bells, and painted leather vest.',
      traits: [
        'Copper-bronze skin and immense lean warrior strength',
        'Long drooping black mustachios weighted with gold rings',
        'Uncut hair braid hanging past his thighs woven with tiny bells',
        'Moves with eerie feline grace despite towering size',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'In the books Drogo wears drooping ringed mustachios rather than a full chin beard, and his braid rings with tiny victory bells—both details simplified on HBO.',
    ],
  },

  'night-king': {
    presence: 'tv-only',
    tv: {
      image: 'images/characters/tv/night-king.webp',
      actor: 'Richard Brake (S4–S5) / Vladimir Furdik (S6–S8)',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 4–8',
      appearance: 'Translucent pale-blue humanoid figure crowned with jagged natural ice horns radiating from his skull, glowing sapphire eyes, blackened frost-etched armor, and crystalline ice spear.',
      objectPosition: 'center 16%',
    },
    book: null,
    differences: [
      'The Night King is a television-exclusive creation of HBO’s Game of Thrones. George R. R. Martin has stated that the legendary "Night’s King" mentioned in Old Nan’s tales—a mortal 13th Lord Commander of the Night’s Watch—is a separate historical figure, and the Others in the books have no single crowned leader shown.',
    ],
  },

  'petyr-baelish': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/petyr-baelish.webp',
      actor: 'Aidan Gillen',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–7',
      appearance: 'Sleek, calculating courtier in his forties with neatly brushed grey-flecked dark hair, close goatee-and-stubble, sly narrow eyes, dark brocade cloak, and silver mockingbird lapel pin.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/petyr-baelish.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Small, slender, and boyishly disarming in his late twenties/early thirties with dark hair lightly threaded with grey, a sharp pointed goatee beard on his chin, laughing grey-green eyes, and a silver mockingbird pin.',
      traits: [
        'Small, slight frame ("Littlefinger") in his early 30s',
        'Sharp pointed chin goatee and dark grey-threaded hair',
        'Laughing grey-green eyes hiding ruthless ambition',
        'Finely tailored doublets pinned with a silver mockingbird',
      ],
      objectPosition: 'center 15%',
    },
    differences: [
      'Book Littlefinger appears genuinely friendly, harmless, and disarmingly jovial to everyone around him, whereas Aidan Gillen played him older with a visibly sinister whisper and smirk.',
    ],
  },

  varys: {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/varys.webp',
      actor: 'Conleth Hill',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–8',
      appearance: 'Rotund, completely bald courtier with smooth clean-shaven face, calm observant gaze, hands tucked serenely inside wide patterned silk robes of muted bronze, plum, and charcoal.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/varys.jpg',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Original ASOIAF Oil Illustration',
      appearance: 'Plump, soft, bald eunuch who heavily powders his cheeks, wears extravagant perfumed lavender and plum Lyseni silks with jeweled rings, giggles softly, and masters countless physical disguises (from grim gaoler Rugen to begging friars).',
      traits: [
        'Completely bald, plump, soft-handed eunuch',
        'Heavily powdered face and lilac-perfumed theatrical manners',
        'Lavish lavender, plum, and damask silks with jeweled rings',
        'Master of disguise who frequently alters his build and voice',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'Conleth Hill captured Varys’s silhouette and quiet elegance faithfully, though the books emphasize his theatrical powdered-face persona, sweet perfumes, and frequent undercover disguises.',
    ],
  },

  'brienne-of-tarth': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/brienne-of-tarth.webp',
      actor: 'Gwendoline Christie',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 2–8',
      appearance: 'Towering, athletic warrior-woman with short cropped flaxen-blonde hair, clear noble features, deep earnest eyes, and blackened steel plate armor with Valyrian sword Oathkeeper.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/brienne-of-tarth.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Extraordinarily tall (over six feet) and powerfully muscled at only nineteen, with brittle straw-colored hair, freckled broad plain face, crooked nose broken more than once, wide mouth—yet startlingly beautiful, honest large blue eyes.',
      traits: [
        '19–20 years old and over 6 feet tall with muscular frame',
        'Brittle straw-colored blonde hair and heavily freckled plain face',
        'Crooked broken nose and wide mouth',
        'Startlingly beautiful, clear honest blue eyes',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Book Brienne is significantly younger (19) and explicitly described as plain, freckled, and scarred from Biter’s attack on her cheek, whereas Gwendoline Christie is far more conventionally handsome.',
    ],
  },

  'sandor-clegane': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/sandor-clegane.webp',
      actor: 'Rory McCann',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 1–4, 6–8',
      appearance: 'Massive, gruff older warrior with long greasy dark hair combed over the burned right side of his face, heavy stubble, weary dark eyes, and battered dark steel armor.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/sandor-clegane.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Only twenty-seven to twenty-nine in the novels, towering and leanly powerful, with straight black hair hiding horrific charred scar tissue across the LEFT side of his face—missing his left ear with twisted flesh exposing bone near his jaw—and a snarling steel hound helm.',
      traits: [
        'Late 20s (27–29 across the novels) yet scarred and grim',
        'Horrifying fire scars cover the LEFT side of his face (no left ear)',
        'Long straight black hair and sharp grey eyes',
        'Iconic blackened steel helm forged into a snarling hound’s head',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'In the books his burn scars are on the LEFT side of his face and far more severe (exposing bone and destroying his ear), whereas HBO moved the milder burn to the RIGHT side for camera staging.',
      'Roughly fifteen years younger in the novels than Rory McCann.',
    ],
  },

  melisandre: {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/melisandre.webp',
      actor: 'Carice van Houten',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 2–8',
      appearance: 'Statuesque, enigmatic priestess with flowing auburn-crimson hair, porcelain skin, dark blue-green eyes, structured burgundy velvet gowns, and an ornate brass choker holding a large red ruby.',
      objectPosition: 'center 18%',
    },
    book: {
      image: 'images/characters/book/melisandre.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'Unearthly tall—taller than most knights—with deep burnished copper-red hair, heart-shaped pale face, hypnotic vivid RED eyes, flowing scarlet silks that seem to shimmer like fire, and a pulsing red ruby tight at her throat.',
      traits: [
        'Unearthly tall stature (taller than most men)',
        'Deep burnished copper-red hair and heart-shaped pale face',
        'Hypnotic vivid red eyes',
        'Pulsing red ruby choker and flowing scarlet-and-crimson silks',
      ],
      objectPosition: 'center 18%',
    },
    differences: [
      'Book Melisandre has unnatural, hypnotic red eyes and towers over most men around her, heightening her eerie otherworldly presence compared to Carice van Houten’s more human-scaled elegance.',
    ],
  },

  'davos-seaworth': {
    presence: 'both',
    tv: {
      image: 'images/characters/tv/davos-seaworth.webp',
      actor: 'Liam Cunningham',
      adaptation: 'Game of Thrones (HBO)',
      seasons: 'Seasons 2–8',
      appearance: 'Weathered, kind-eyed older sailor with short grey-peppered hair and beard, plain dark wool cloak, fingerless leather glove over his shortened right hand, and calm honest demeanor.',
      objectPosition: 'center 16%',
    },
    book: {
      image: 'images/characters/book/davos-seaworth.webp',
      source: 'A Song of Ice and Fire',
      illustrationStyle: 'Canonical ASOIAF Book Illustration',
      appearance: 'A lean, humble middle-aged man in his early forties with plain brown eyes, thinning brown hair, close-cropped peppered beard, a leather pouch of his own shortened finger bones hung around his neck for luck, and his LEFT hand missing the top joints of four fingers.',
      traits: [
        'Lean, weathered sailor in his early 40s',
        'Plain honest brown eyes and close-cropped salt-and-pepper beard',
        'LEFT hand missing the top joints of four fingers (shortened by Stannis)',
        'Wore his severed finger bones in a leather pouch until the Blackwater',
      ],
      objectPosition: 'center 16%',
    },
    differences: [
      'In the novels Stannis shortened the fingers of Davos’s LEFT hand (switched to his RIGHT hand on HBO to match Liam Cunningham’s dominant hand).',
      'Roughly a decade younger in the books, though Liam Cunningham’s weathered decency is widely praised as spot-on.',
    ],
  },
  ...NORTH_WESTERLANDS_REPS,
  ...TARGARYENS_BARATHEONS_TYRELLS_REPS,
  ...DORNE_ISLANDS_VALE_RIVERLANDS_REPS,
  ...WATCH_COURT_ESSOS_REPS,
  ...HOUSE_OF_THE_DRAGON_REPRESENTATIONS,
}

export const getCharacterRepresentation = (id) => CHARACTER_REPRESENTATIONS[id] || null
