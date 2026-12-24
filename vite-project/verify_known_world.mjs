// Automated Geographical Hierarchy, City Cluster, River, Road & Tour Integrity Audit
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const locMod = await import(pathToFileURL(path.join(__dirname, 'src/knownWorld/data/knownWorldLocations.js')).href)
const geoMod = await import(pathToFileURL(path.join(__dirname, 'src/knownWorld/data/knownWorldGeography.js')).href)
const tourMod = await import(pathToFileURL(path.join(__dirname, 'src/knownWorld/data/tourManifest.js')).href)

const allLocs = locMod.KNOWN_WORLD_LOCATIONS
const topLocs = locMod.TOP_LEVEL_LOCATIONS
const errors = []

// 1. Unique IDs & valid coordinates
const ids = new Set()
for (const loc of allLocs) {
  if (ids.has(loc.id)) errors.push(`Duplicate location ID: ${loc.id}`)
  ids.add(loc.id)
  if (!Number.isFinite(loc.lat) || !Number.isFinite(loc.lon)) {
    errors.push(`Invalid lat/lon on ${loc.id}`)
  }
  if (!loc.worldPosition || !Number.isFinite(loc.worldPosition.x) || !Number.isFinite(loc.worldPosition.z)) {
    errors.push(`Invalid worldPosition on ${loc.id}`)
  }
}

// 2. Parent-Child Geographical Hierarchy Verification
const children = allLocs.filter((l) => Boolean(l.parentId))
let maxChildDrift = 0
for (const child of children) {
  const parent = locMod.getLocationById(child.parentId)
  if (!parent) {
    errors.push(`Child ${child.id} references missing parentId: ${child.parentId}`)
    continue
  }
  if (parent.parentId) {
    errors.push(`Child ${child.id} points to non-top-level parent: ${parent.id}`)
  }
  if (!parent.children.includes(child.id)) {
    errors.push(`Parent ${parent.id} missing child ${child.id} in children[]`)
  }
  const dist = Math.hypot(
    child.worldPosition.x - parent.worldPosition.x,
    child.worldPosition.z - parent.worldPosition.z
  )
  maxChildDrift = Math.max(maxChildDrift, dist)
  const maxAllowed = 2.6 * (parent.cityScale || 1)
  if (dist > maxAllowed) {
    errors.push(`Child ${child.id} drifts ${dist.toFixed(2)} units from parent ${parent.id} (max ${maxAllowed.toFixed(2)})`)
  }
}

// Ensure no child leaked into TOP_LEVEL_LOCATIONS
for (const top of topLocs) {
  if (top.parentId) errors.push(`Top-level array contains child: ${top.id}`)
}

// 3. Required Oldtown & King's Landing Cluster Membership
const requiredOldtownChildren = ['the-hightower', 'the-citadel', 'starry-sept', 'oldtown-harbor']
const oldtown = locMod.getLocationById('oldtown')
for (const cid of requiredOldtownChildren) {
  const c = locMod.getLocationById(cid)
  if (!c || c.parentId !== 'oldtown' || !oldtown?.children.includes(cid)) {
    errors.push(`Oldtown cluster missing required child: ${cid}`)
  }
}

const requiredKLChildren = ['red-keep', 'great-sept-of-baelor', 'dragonpit', 'flea-bottom', 'kings-landing-harbor']
const kl = locMod.getLocationById('kings-landing')
for (const cid of requiredKLChildren) {
  const c = locMod.getLocationById(cid)
  if (!c || c.parentId !== 'kings-landing' || !kl?.children.includes(cid)) {
    errors.push(`King's Landing cluster missing required child: ${cid}`)
  }
}

// 4. Archetype Coverage for all Top-Level Cities & Castles
const westSrc = fs.readFileSync(path.join(__dirname, 'src/knownWorld/engine/architecture/westerosLandmarks.js'), 'utf8')
const essosSrc = fs.readFileSync(path.join(__dirname, 'src/knownWorld/engine/architecture/essosLandmarks.js'), 'utf8')
const archSrc = westSrc + '\n' + essosSrc
const topArchetypes = new Set(topLocs.map((l) => l.archetype))
const unhandledArchetypes = [...topArchetypes].filter((a) => !archSrc.includes(`case '${a}':`))
if (unhandledArchetypes.length) {
  errors.push(`Unhandled top-level archetypes: ${unhandledArchetypes.join(', ')}`)
}

// 5. River & Road Connectivity Checks
const honeywine = geoMod.WORLD_RIVERS.find((r) => r.id === 'honeywine')
const blackwater = geoMod.WORLD_RIVERS.find((r) => r.id === 'blackwater-rush')
const honeywineHitsOldtown = honeywine?.path.some(([lon, lat]) => Math.hypot(lon - oldtown.lon, lat - oldtown.lat) < 0.5)
const blackwaterHitsKL = blackwater?.path.some(([lon, lat]) => Math.hypot(lon - kl.lon, lat - kl.lat) < 0.6)
if (!honeywineHitsOldtown) errors.push('Honeywine river path does not connect through Oldtown')
if (!blackwaterHitsKL) errors.push("Blackwater Rush river path does not connect to King's Landing")

// 6. Hierarchical Tour Manifest Verification (100% coverage & parent visited before children)
const manifest = tourMod.buildCompleteTourManifest()
const tourIndexById = new Map(manifest.stops.map((s) => [s.location.id, s.index]))
for (const loc of allLocs) {
  if (loc.tourEligible !== false && !tourIndexById.has(loc.id)) {
    errors.push(`Tour manifest missing location: ${loc.id}`)
  }
}
for (const child of children) {
  const pIdx = tourIndexById.get(child.parentId)
  const cIdx = tourIndexById.get(child.id)
  if (typeof pIdx === 'number' && typeof cIdx === 'number' && cIdx < pIdx) {
    errors.push(`Tour visits child ${child.id} (#${cIdx}) before parent ${child.parentId} (#${pIdx})`)
  }
}

const parentClusters = topLocs.filter((l) => l.children.length > 0)

console.log('\nKnown World Hierarchical Geography Integrity Audit')
console.log('────────────────────────────────────────────────────────')
console.log(`Total Locations:         ${allLocs.length} (${topLocs.length} top-level + ${children.length} nested city landmarks)`)
console.log(`Parent City Clusters:    ${parentClusters.length} (${parentClusters.map((p) => `${p.name}:${p.children.length}`).join(', ')})`)
console.log(`Oldtown Cluster:         ${oldtown.children.join(', ')}`)
console.log(`King's Landing Cluster:  ${kl.children.join(', ')}`)
console.log(`Max Child Local Drift:   ${maxChildDrift.toFixed(2)} world units`)
console.log(`Top-Level Archetypes:    ${topArchetypes.size} (unhandled: ${unhandledArchetypes.length})`)
console.log(`Honeywine -> Oldtown:    ${honeywineHitsOldtown ? 'PASS' : 'FAIL'}`)
console.log(`Blackwater -> KL:        ${blackwaterHitsKL ? 'PASS' : 'FAIL'}`)
console.log(`Hierarchical Tour Stops: ${manifest.totalStops}/${allLocs.length} (${manifest.chapters.length} chapters)`)
console.log(`Rivers / Waterfalls:     ${geoMod.WORLD_RIVERS.length} / ${geoMod.WORLD_WATERFALLS.length}`)
console.log(`Roads / Mountains:       ${geoMod.WORLD_ROADS.length} / ${geoMod.MOUNTAIN_RANGES.length}`)
console.log(`Errors:                  ${errors.length}`)
if (errors.length) {
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}
console.log('Result:                  PASS\n')
