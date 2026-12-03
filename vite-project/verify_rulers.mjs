import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = __dirname

const {
  RULERS,
  CANON_CLASSIFICATIONS,
  ROYAL_ARCHIVE_COUNTS,
  getRulerById,
} = await import(pathToFileURL(path.join(root, 'src/data/rulers.js')).href)

const { DRAGONS } = await import(pathToFileURL(path.join(root, 'src/data/dragons.js')).href)

// Extract valid House IDs from src/data/houses.js without triggering browser asset imports
const housesSource = fs.readFileSync(path.join(root, 'src/data/houses.js'), 'utf8')
const validHouseIds = new Set(
  Array.from(housesSource.matchAll(/id:\s*'([^']+)'/g), (m) => m[1])
)
const validDragonNames = new Set(DRAGONS.map((d) => d.name.toLowerCase()))

const expectedIds = [
  'aegon-i', 'aenys-i', 'maegor-i', 'jaehaerys-i', 'viserys-i', 'rhaenyra-i',
  'aegon-ii', 'aegon-iii', 'daeron-i', 'baelor-i', 'viserys-ii', 'aegon-iv',
  'daeron-ii', 'aerys-i', 'maekar-i', 'aegon-v', 'jaehaerys-ii', 'aerys-ii',
  'robert-i', 'joffrey-i', 'tommen-i', 'cersei-i', 'daenerys-i', 'bran-i',
]

const errors = []
const counters = {
  duplicateIds: 0,
  duplicateNames: 0,
  brokenPredecessor: 0,
  brokenSuccessor: 0,
  circularSuccession: 0,
  orphanedRulers: 0,
  brokenFamilyLinks: 0,
  brokenHouseIds: 0,
  brokenDragonLinks: 0,
  brokenRoutes: 0,
  missingRequiredFields: 0,
  invalidCanonClassifications: 0,
  failedSearchQueries: 0,
  deploymentIssues: 0,
}

// 1. Canonical counts & uniqueness
const seenIds = new Set()
const seenNames = new Set()
for (const r of RULERS) {
  if (seenIds.has(r.id)) {
    counters.duplicateIds++
    errors.push(`Duplicate ruler ID: ${r.id}`)
  }
  seenIds.add(r.id)

  const normName = r.name.toLowerCase()
  if (seenNames.has(normName)) {
    counters.duplicateNames++
    errors.push(`Duplicate monarch name: ${r.name}`)
  }
  seenNames.add(normName)
}

if (RULERS.length !== 24) errors.push(`Expected 24 total dossiers, found ${RULERS.length}`)
if (ROYAL_ARCHIVE_COUNTS.officialMonarchs !== 23) {
  errors.push(`Expected 23 official monarchs, found ${ROYAL_ARCHIVE_COUNTS.officialMonarchs}`)
}
if (ROYAL_ARCHIVE_COUNTS.contestedClaimants !== 1) {
  errors.push(`Expected 1 contested claimant (Rhaenyra), found ${ROYAL_ARCHIVE_COUNTS.contestedClaimants}`)
}

// 2. Route resolution + unknown ID safety
for (const eid of expectedIds) {
  if (!seenIds.has(eid) || !getRulerById(eid)) {
    counters.brokenRoutes++
    errors.push(`Missing or unresolvable canonical ruler route: /rulers/${eid}`)
  }
}
if (getRulerById('aegon-ii-rhaenyra')?.id !== 'aegon-ii') {
  counters.brokenRoutes++
  errors.push('Legacy alias aegon-ii-rhaenyra failed to resolve to aegon-ii')
}
if (getRulerById('non-existent-sovereign-999') !== null) {
  counters.brokenRoutes++
  errors.push('Unknown ruler ID did not return null for Not Found handling')
}

const appSource = fs.readFileSync(path.join(root, 'src/App.jsx'), 'utf8')
if (!appSource.includes('path="/rulers"') || !appSource.includes('path="/rulers/:id"')) {
  counters.brokenRoutes++
  errors.push('src/App.jsx missing /rulers or /rulers/:id route')
}
if (!appSource.includes('basename={ROUTER_BASENAME}')) {
  counters.deploymentIssues++
  errors.push('src/App.jsx missing BrowserRouter basename={ROUTER_BASENAME}')
}

// 3. Field completeness, canon classification, house, dragon, family & succession links
const canonSet = new Set(CANON_CLASSIFICATIONS)
const requiredStrings = [
  'name', 'shortName', 'epithet', 'house', 'houseId', 'dynasty', 'dynastyKey',
  'statusType', 'reign', 'reignLength', 'seat', 'birth', 'death', 'ageAtDeath',
  'placeOfDeath', 'deathDetails', 'claimToThrone', 'successionStory',
  'personality', 'appearance', 'summary', 'historicalImpact', 'legacy',
  'fate', 'canon', 'canonNote',
]
const requiredArrays = [
  'titles', 'categories', 'parents', 'siblings', 'consort', 'children',
  'reignTimeline', 'handsOfTheKing', 'majorWars', 'majorBattles',
  'achievements', 'failures', 'politicalActions', 'allies', 'enemies',
  'majorHouses', 'smallCouncil',
]

let archiveMatchedDragons = 0

for (const r of RULERS) {
  if (!canonSet.has(r.canon)) {
    counters.invalidCanonClassifications++
    errors.push(`${r.id}: non-standard canon classification "${r.canon}"`)
  }

  if (!validHouseIds.has(r.houseId)) {
    counters.brokenHouseIds++
    errors.push(`${r.id}: invalid houseId "${r.houseId}"`)
  }

  if (r.predecessor && !seenIds.has(r.predecessor.id)) {
    counters.brokenPredecessor++
    errors.push(`${r.id}: broken predecessor.id "${r.predecessor.id}"`)
  }
  if (r.successor && !seenIds.has(r.successor.id)) {
    counters.brokenSuccessor++
    errors.push(`${r.id}: broken successor.id "${r.successor.id}"`)
  }
  for (const cp of r.contestedPredecessors || []) {
    if (!seenIds.has(cp.id)) {
      counters.brokenPredecessor++
      errors.push(`${r.id}: broken contestedPredecessor.id "${cp.id}"`)
    }
  }
  for (const cs of r.contestedSuccessors || []) {
    if (!seenIds.has(cs.id)) {
      counters.brokenSuccessor++
      errors.push(`${r.id}: broken contestedSuccessor.id "${cs.id}"`)
    }
  }
  if (r.rivalClaimantId && !seenIds.has(r.rivalClaimantId)) {
    counters.brokenSuccessor++
    errors.push(`${r.id}: broken rivalClaimantId "${r.rivalClaimantId}"`)
  }

  for (const ch of r.children || []) {
    if (ch && typeof ch === 'object' && ch.rulerId && !seenIds.has(ch.rulerId)) {
      counters.brokenFamilyLinks++
      errors.push(`${r.id}: broken child rulerId "${ch.rulerId}"`)
    }
  }

  if (!Array.isArray(r.dragons)) {
    counters.brokenDragonLinks++
    errors.push(`${r.id}: dragons must be an array`)
  } else {
    for (const dr of r.dragons) {
      if (!dr?.name || !dr?.rider || !dr?.significance || !dr?.fate) {
        counters.brokenDragonLinks++
        errors.push(`${r.id}: incomplete dragon entry`)
      } else {
        const firstWord = dr.name.toLowerCase().split(/\s+/)[0]
        if (validDragonNames.has(dr.name.toLowerCase()) || validDragonNames.has(firstWord)) {
          archiveMatchedDragons++
        }
      }
    }
  }

  for (const field of requiredStrings) {
    if (!r[field] || typeof r[field] !== 'string' || !r[field].trim()) {
      counters.missingRequiredFields++
      errors.push(`${r.id}: missing required string field "${field}"`)
    }
  }
  for (const field of requiredArrays) {
    if (!Array.isArray(r[field]) || r[field].length === 0) {
      counters.missingRequiredFields++
      errors.push(`${r.id}: missing required array field "${field}"`)
    }
  }
}

// 4. Special Dance of the Dragons contested succession verification
const viserys = getRulerById('viserys-i')
const rhaenyra = getRulerById('rhaenyra-i')
const aegonII = getRulerById('aegon-ii')
const aegonIII = getRulerById('aegon-iii')

const danceChecks = [
  Array.isArray(viserys?.contestedSuccessors) &&
    viserys.contestedSuccessors.some((x) => x.id === 'rhaenyra-i') &&
    viserys.contestedSuccessors.some((x) => x.id === 'aegon-ii'),
  rhaenyra?.isContestedClaimant === true &&
    rhaenyra?.rivalClaimantId === 'aegon-ii' &&
    rhaenyra?.predecessor?.id === 'viserys-i' &&
    rhaenyra?.successor?.id === 'aegon-iii',
  aegonII?.isContestedReign === true &&
    aegonII?.rivalClaimantId === 'rhaenyra-i' &&
    aegonII?.predecessor?.id === 'viserys-i' &&
    aegonII?.successor?.id === 'aegon-iii',
  Array.isArray(aegonIII?.contestedPredecessors) &&
    aegonIII.contestedPredecessors.some((x) => x.id === 'rhaenyra-i') &&
    aegonIII.contestedPredecessors.some((x) => x.id === 'aegon-ii'),
]
if (!danceChecks.every(Boolean)) {
  errors.push('Dance of the Dragons contested succession graph failed integrity check')
}

// 5. Circular succession & reachability (orphan) check via DFS from aegon-i
const visiting = new Set()
const visited = new Set()
function dfsSuccession(id) {
  if (visiting.has(id)) {
    counters.circularSuccession++
    errors.push(`Circular succession detected at: ${id}`)
    return
  }
  if (visited.has(id)) return
  visiting.add(id)
  const node = getRulerById(id)
  const nextIds = new Set()
  if (node?.successor?.id) nextIds.add(node.successor.id)
  for (const cs of node?.contestedSuccessors || []) nextIds.add(cs.id)
  for (const nid of nextIds) dfsSuccession(nid)
  visiting.delete(id)
  visited.add(id)
}
dfsSuccession('aegon-i')

for (const r of RULERS) {
  if (!visited.has(r.id)) {
    counters.orphanedRulers++
    errors.push(`Orphaned ruler unreachable from aegon-i: ${r.id}`)
  }
}

// 6. Benchmark search queries check
const benchmarkQueries = [
  'Aegon', 'Conqueror', 'Mad King', 'Dragonbane', 'Unworthy',
  'Young Dragon', 'Old King', 'Rhaenyra', 'Blackfyre', 'Robert', 'Cersei', 'Bran',
]
for (const q of benchmarkQueries) {
  const ql = q.toLowerCase()
  const hit = RULERS.some((r) =>
    [
      r.name, r.epithet, r.house, r.dynasty, r.dragon, r.summary,
      ...(r.majorWars || []), ...(r.majorBattles || []),
      ...(r.handsOfTheKing || []).map((h) => h.name),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(ql)
  )
  if (!hit) {
    counters.failedSearchQueries++
    errors.push(`Search benchmark query returned 0 rulers: "${q}"`)
  }
}

// 7. GitHub Pages deployment & asset-path safety checks
const viteConfig = fs.readFileSync(path.join(root, 'vite.config.js'), 'utf8')
if (!viteConfig.includes("base: '/GOT/'")) {
  counters.deploymentIssues++
  errors.push("vite.config.js missing base: '/GOT/'")
}

const distDir = path.join(root, 'dist')
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')
  const fallbackExists = fs.existsSync(path.join(distDir, '404.html'))
  const fallbackHtml = fallbackExists ? fs.readFileSync(path.join(distDir, '404.html'), 'utf8') : ''
  const hasNoJekyll = fs.existsSync(path.join(distDir, '.nojekyll'))

  if (!fallbackExists || indexHtml !== fallbackHtml) {
    counters.deploymentIssues++
    errors.push('dist/404.html missing or out of sync with dist/index.html')
  }
  if (!hasNoJekyll) {
    counters.deploymentIssues++
    errors.push('dist/.nojekyll is missing')
  }
  if (!indexHtml.includes('/GOT/assets/')) {
    counters.deploymentIssues++
    errors.push('dist/index.html does not reference /GOT/assets/')
  }
} else {
  counters.deploymentIssues++
  errors.push('dist/index.html not found — run npm --prefix vite-project run build first')
}

const filesToScan = [
  'src/data/rulers.js',
  'src/data/rulers/earlyTargaryens.js',
  'src/data/rulers/lateTargaryens.js',
  'src/data/rulers/postTargaryens.js',
  'src/components/RulerPortrait/RulerPortrait.jsx',
  'src/components/RulerPortrait/RulerPortrait.css',
  'src/pages/Rulers.jsx',
  'src/pages/Rulers.css',
  'src/pages/RulerDetail.jsx',
  'src/pages/RulerDetail.css',
]
for (const rel of filesToScan) {
  const txt = fs.readFileSync(path.join(root, rel), 'utf8')
  if (/['"`]\/(images|assets)\//.test(txt)) {
    counters.deploymentIssues++
    errors.push(`Hardcoded root asset path found in ${rel}`)
  }
}

const canonBreakdown = {}
for (const r of RULERS) {
  canonBreakdown[r.canon] = (canonBreakdown[r.canon] || 0) + 1
}

const passed = errors.length === 0

console.log('')
console.log('Royal Archive Integrity')
console.log('────────────────────────────────────────')
console.log(`Rulers:                  ${RULERS.length}`)
console.log(`Official monarchs:       ${ROYAL_ARCHIVE_COUNTS.officialMonarchs}`)
console.log(`Contested claims:        ${ROYAL_ARCHIVE_COUNTS.contestedClaimants}`)
console.log(`Duplicate IDs:           ${counters.duplicateIds}`)
console.log(`Duplicate names:         ${counters.duplicateNames}`)
console.log(`Broken predecessor:      ${counters.brokenPredecessor}`)
console.log(`Broken successor:        ${counters.brokenSuccessor}`)
console.log(`Circular succession:     ${counters.circularSuccession}`)
console.log(`Orphaned rulers:         ${counters.orphanedRulers}`)
console.log(`Broken family links:     ${counters.brokenFamilyLinks}`)
console.log(`Broken house IDs:        ${counters.brokenHouseIds}`)
console.log(`Broken dragon links:     ${counters.brokenDragonLinks} (${archiveMatchedDragons} matched Dragons Archive)`)
console.log(`Broken routes:           ${counters.brokenRoutes}`)
console.log(`Missing required fields: ${counters.missingRequiredFields}`)
console.log(`Canon classifications:   ${RULERS.length - counters.invalidCanonClassifications}/${RULERS.length}`)
console.log(`Search benchmarks:       ${benchmarkQueries.length - counters.failedSearchQueries}/${benchmarkQueries.length}`)
console.log(`GitHub Pages checks:     ${counters.deploymentIssues === 0 ? 'PASS' : `FAIL (${counters.deploymentIssues})`}`)
console.log(`Dance contested graph:   ${danceChecks.every(Boolean) ? 'PASS' : 'FAIL'}`)
console.log('Canon Breakdown:', JSON.stringify(canonBreakdown))
console.log(`Result:                  ${passed ? 'PASS' : 'FAIL'}`)
console.log('')

if (!passed) {
  for (const err of errors) console.error('ERROR:', err)
  process.exit(1)
}
