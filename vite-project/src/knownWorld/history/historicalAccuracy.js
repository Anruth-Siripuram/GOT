// Historical Source Discipline & Canon Classification System
// Strictly distinguishes established novel canon, television adaptation canon,
// legendary/mythic Citadel accounts, and book-vs-TV divergences.

export const CANON_STATUS = {
  BOOK: 'BOOK CANON',
  TV: 'TELEVISION CANON',
  LEGENDARY: 'LEGENDARY / UNCERTAIN',
  DIVERGENCE: 'ADAPTATION DIFFERENCE',
}

export const CANON_META = {
  [CANON_STATUS.BOOK]: {
    id: 'book',
    label: 'BOOK CANON',
    shortLabel: 'Book Canon',
    color: '#e6c56f',
    bg: 'rgba(201, 168, 76, 0.16)',
    border: 'rgba(201, 168, 76, 0.5)',
    description: 'Established in A Song of Ice and Fire, Fire & Blood, Dunk & Egg, or The World of Ice & Fire.',
  },
  [CANON_STATUS.TV]: {
    id: 'tv',
    label: 'TELEVISION CANON',
    shortLabel: 'TV Canon',
    color: '#93c5fd',
    bg: 'rgba(59, 130, 246, 0.16)',
    border: 'rgba(96, 165, 250, 0.5)',
    description: 'Events depicted in HBO’s Game of Thrones or House of the Dragon that have not occurred in the published novels.',
  },
  [CANON_STATUS.LEGENDARY]: {
    id: 'legendary',
    label: 'LEGENDARY / UNCERTAIN',
    shortLabel: 'Legendary',
    color: '#d8b4fe',
    bg: 'rgba(147, 51, 234, 0.16)',
    border: 'rgba(192, 132, 252, 0.48)',
    description: 'Mythic pre-written history preserved in oral song and disputed Citadel chronicles; exact dates and borders are uncertain.',
  },
  [CANON_STATUS.DIVERGENCE]: {
    id: 'divergence',
    label: 'ADAPTATION DIFFERENCE',
    shortLabel: 'Book / TV Differs',
    color: '#fdba74',
    bg: 'rgba(234, 88, 12, 0.16)',
    border: 'rgba(251, 146, 60, 0.5)',
    description: 'Occurs in both literary and television continuities with meaningful differences in chronology, participants, or outcome.',
  },
}

export function getCanonMeta(status) {
  return CANON_META[status] || CANON_META[CANON_STATUS.BOOK]
}
