// Google Earth-Style Multi-Scale Zoom Hierarchy, Smart Geographic Clustering &
// Collision-Free Multi-Slot Label Placement Engine (Pure & Coordinate-Preserving)
//
// CRITICAL INVARIANT: Never mutates any location's geographical (lat, lon) or 3D worldPosition.
// Visual clarity in dense regions (Crownlands, Reach, Vale, Riverlands, Free Cities, Slaver's Bay, Qarth)
// is achieved purely through:
//   1. 5 distinct zoom levels (Continental -> Regional -> Settlement -> Landmark -> Close Inspection)
//   2. Tiered visual hierarchy (Hero Capitals -> Regional Strongholds -> Minor Settlements -> City Landmarks)
//   3. Zoom-dependent dynamic clustering at L1-L2 that expands cleanly into individual settlements at L3-L5
//   4. Multi-slot screen-space label collision avoidance with subtle leader-stem offsets back to exact 3D anchors

import { WORLD_REGIONS } from '../data/knownWorldGeography.js'

// ─── 1. Five-Level Multi-Scale Zoom Classification ─────────────────────────────────────────
export function resolveMultiScaleZoom(distance) {
  if (distance > 118) {
    return {
      level: 1,
      id: 'continental',
      name: 'CONTINENTAL OVERVIEW',
      shortName: 'Continental',
      label: 'Continents, Seas & Major Capitals',
      clusterPx: 92,
      minScaleTier: 1,
      showChildren: false,
      showContinents: true,
      showRegions: true,
    }
  }
  if (distance > 58) {
    return {
      level: 2,
      id: 'regional',
      name: 'REGIONAL VIEW',
      shortName: 'Regional',
      label: 'Regions, Roads, Rivers & Castles',
      clusterPx: 62,
      minScaleTier: 2,
      showChildren: false,
      showContinents: false,
      showRegions: true,
    }
  }
  if (distance > 28) {
    return {
      level: 3,
      id: 'settlement',
      name: 'SETTLEMENT VIEW',
      shortName: 'Settlement',
      label: 'City Layouts, Walls & Districts',
      clusterPx: 30,
      minScaleTier: 3,
      showChildren: false,
      showContinents: false,
      showRegions: false,
    }
  }
  if (distance > 13.5) {
    return {
      level: 4,
      id: 'landmark',
      name: 'LANDMARK VIEW',
      shortName: 'Landmark',
      label: 'Individual Structures, Gates & Bridges',
      clusterPx: 0,
      minScaleTier: 3,
      showChildren: true,
      showContinents: false,
      showRegions: false,
    }
  }
  return {
    level: 5,
    id: 'close-inspection',
    name: 'CLOSE INSPECTION',
    shortName: 'Close Inspect',
    label: 'High-Detail Architectural Inspection',
    clusterPx: 0,
    minScaleTier: 3,
    showChildren: true,
    showContinents: false,
    showRegions: false,
  }
}

// ─── 2. Geographical Visual Hierarchy Tiers (Preserves Exact Coordinates!) ─────────────────
export const HERO_CAPITAL_IDS = new Set([
  'winterfell',
  'the-wall',
  'white-harbor',
  'kings-landing',
  'dragonstone',
  'oldtown',
  'highgarden',
  'casterly-rock',
  'storms-end',
  'sunspear',
  'the-eyrie',
  'riverrun',
  'harrenhal',
  'pyke',
  'braavos',
  'pentos',
  'volantis',
  'valyria',
  'vaes-dothrak',
  'meereen',
  'yunkai',
  'astapor',
  'qarth',
  'yi-ti',
  'asshai',
])

export const REGIONAL_STRONGHOLD_IDS = new Set([
  'castle-black',
  'eastwatch',
  'shadow-tower',
  'hardhome',
  'dreadfort',
  'moat-cailin',
  'karhold',
  'last-hearth',
  'bear-island',
  'the-twins',
  'seagard',
  'maidenpool',
  'gulltown',
  'runestone',
  'bloody-gate',
  'lannisport',
  'duskendale',
  'driftmark',
  'summerhall',
  'starfall',
  'yronwood',
  'hellholt',
  'myr',
  'lys',
  'tyrosh',
  'norvos',
  'qohor',
  'lorath',
  'chroyane',
  'five-forts',
  'ibben',
  'mantarys',
  'tolos',
  'elyria',
  'dothraki-sea',
  'the-red-waste',
])

export function getLocationScaleTier(loc) {
  if (!loc) return 3
  if (loc.parentId) return 4 // Nested internal city landmark / district
  if (HERO_CAPITAL_IDS.has(loc.id)) return 1
  if (REGIONAL_STRONGHOLD_IDS.has(loc.id) || loc.featured || loc.detailTier === 'hero-detailed') return 2
  return 3
}

// Map a location's region text cleanly to a canonical WORLD_REGIONS entry
export function resolveRegionForLocation(loc) {
  if (!loc) return null
  const text = `${loc.region || ''} ${loc.kingdom || ''}`.toLowerCase()
  if (/beyond the wall|far north|frostfangs|haunted/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'beyond-wall')
  if (/the north|white harbor|neck|skagos|bear island/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'the-north')
  if (/riverlands|trident|gods eye/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'riverlands')
  if (/vale|eyrie|arryn|gulltown/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'the-vale')
  if (/iron islands|pyke/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'iron-islands')
  if (/westerlands|casterly|lannisport/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'westerlands')
  if (/crownlands|king's landing|dragonstone|blackwater/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'crownlands')
  if (/reach|oldtown|highgarden|arbor/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'the-reach')
  if (/stormlands|storm's end|tarth/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'stormlands')
  if (/dorne|sunspear|starfall/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'dorne')
  if (/free cities|braavos|pentos|volantis|rhoyne|myr|lys|tyrosh|norvos|qohor|lorath/.test(text)) {
    return WORLD_REGIONS.find((r) => r.id === 'free-cities')
  }
  if (/slaver|valyria|smoking sea|ghis|lhazar|meereen|yunkai|astapor/.test(text)) {
    return WORLD_REGIONS.find((r) => r.id === 'valyria-slavers')
  }
  if (/dothraki|sarnor|sarne|ibben/.test(text)) return WORLD_REGIONS.find((r) => r.id === 'dothraki-sea')
  if (/qarth|jade|yi ti|asshai|shadow|red waste|moraq|leng/.test(text)) {
    return WORLD_REGIONS.find((r) => r.id === 'jade-shadow')
  }
  // Nearest-coordinate fallback for islands / Sothoryos / Ulthos
  let best = WORLD_REGIONS[0]
  let bestD = Infinity
  for (let i = 0; i < WORLD_REGIONS.length; i++) {
    const r = WORLD_REGIONS[i]
    const d = Math.hypot((r.lat || 0) - (loc.lat || 0), (r.lon || 0) - (loc.lon || 0))
    if (d < bestD) {
      bestD = d
      best = r
    }
  }
  return best
}

// ─── 3. Distance-Aware 3D Landmark Footprint Separation (Zero Coordinate Shift!) ───────────
// Prevents dense neighbors (Crownlands, Riverlands, Vale, Reach, Free Cities, Slaver's Bay)
// from visually colliding at L2/L3 while allowing focused locations to expand crisply at L4/L5.
export function computeMultiScaleLandmarkProfile({
  loc,
  dist,
  camDistance,
  isClusterActive,
  isInFocusedRegion,
  minNeighborDist = 99,
  isIGpu = false,
}) {
  const tier = getLocationScaleTier(loc)
  const zoom = resolveMultiScaleZoom(camDistance)

  // Progressive emergence distances by hierarchy tier so minor castles never crowd capitals at L1/L2!
  let riseStart
  let riseFull
  if (isClusterActive) {
    riseStart = isIGpu ? 78 : 96
    riseFull = 24
  } else if (tier === 1) {
    riseStart = isIGpu ? 54 : 74
    riseFull = 20
  } else if (tier === 2) {
    riseStart = isInFocusedRegion ? 56 : isIGpu ? 38 : 50
    riseFull = 17
  } else {
    // Minor Tier-3 settlements stay cleanly tucked away until Settlement View (L3+) or Regional Focus
    riseStart = isInFocusedRegion ? 44 : isIGpu ? 28 : 36
    riseFull = 14
  }

  // At Continental Overview (L1), keep minor buildings hidden so continents & major capitals read crisply
  if (zoom.level === 1 && !isClusterActive && tier >= 2) {
    riseStart = 0
  }

  // Crowding-aware scale envelope: when adjacent settlements sit within < 7.5 world units (e.g. Meereen/Yunkai,
  // King's Landing/Rosby/Duskendale, Riverrun/Stone Hedge/Pinkmaiden, Eyrie/Bloody Gate), subtly trim
  // non-focused footprints at L2/L3 so walls never intersect, then expand naturally as the user zooms into L4/L5!
  const crowdT = Math.max(0, Math.min(1, (8.0 - minNeighborDist) / 4.8))
  const zoomOpenT = Math.max(0, Math.min(1, (36 - dist) / 22))
  let scaleMul
  if (isClusterActive) {
    scaleMul = 1.0 + zoomOpenT * 0.12 // 1.00 -> 1.12 on active focus
  } else {
    const baseAtZoom = zoom.level <= 2 ? 0.78 : zoom.level === 3 ? 0.88 : 0.98
    const crowdTrim = crowdT * (1 - zoomOpenT * 0.72) * 0.18
    scaleMul = Math.max(0.68, baseAtZoom - crowdTrim + zoomOpenT * 0.06)
  }

  // 3-tier building detail visibility:
  // 'core' (monumental skyline) -> L3+
  // 'mid'  (outer walls, gates, secondary towers) -> L3.5+
  // 'fine' (courtyards, windows, awnings, props, banners) -> L4+
  const fineCutoff = isIGpu ? 24 : 34
  const showFineDetails = isClusterActive ? dist <= fineCutoff + 10 : dist <= fineCutoff

  return {
    tier,
    zoomLevel: zoom.level,
    riseStart,
    riseFull,
    scaleMul,
    showFineDetails,
  }
}

// ─── 4. Smart Zoom-Dependent Screen-Space Clustering & Multi-Slot Label Layout ─────────────
// Groups closely packed minor/secondary locations into clickable interactive clusters at L1-L2
// (and crowded pockets at L3), then expands them cleanly into collision-free individual labels
// with subtle visual offsets (leader stems) while keeping 3D coordinates untouched.
const SLOT_OFFSETS = [
  [0, 0],       // Primary: directly above 3D crown
  [0, -34],     // Step up
  [0, 34],      // Step below anchor
  [68, -16],    // Upper-right with leader stem
  [-68, -16],   // Upper-left with leader stem
  [76, 20],     // Lower-right with leader stem
  [-76, 20],    // Lower-left with leader stem
  [0, -64],     // Second tier up for dense 3+ city corridors
  [0, 62],      // Second tier below
]

export function buildMultiScaleClustersAndLabels({
  items,
  seaItems = [],
  continentItems = [],
  regionItems = [],
  width,
  height,
  camDistance,
  histActive = false,
  isCinematicHist = false,
  hudMode = 'full',
  focusedRegionId = null,
  isCompact = false,
}) {
  const zoom = resolveMultiScaleZoom(camDistance)
  const clusterRadiusPx = histActive ? (zoom.level === 1 ? 74 : 0) : isCompact ? zoom.clusterPx * 1.18 : zoom.clusterPx

  const placedBoxes = []
  // Reserve top bar + breadcrumb strip
  placedBoxes.push({ x1: 0, y1: 0, x2: width, y2: isCompact ? 62 : 96 })
  // Reserve historical corner caption if active
  if (histActive) {
    if (isCompact) {
      placedBoxes.push({ x1: 0, y1: 0, x2: width, y2: 118 })
    } else {
      placedBoxes.push({ x1: 0, y1: 0, x2: Math.min(395, width * 0.42), y2: 235 })
    }
  }
  const bottomReserve = histActive ? (hudMode === 'full' ? 225 : 88) : isCompact ? 86 : 82
  placedBoxes.push({ x1: 0, y1: height - bottomReserve, x2: width, y2: height })

  const overlapsAny = (box) =>
    placedBoxes.some((b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2))

  // Separate pinned/priority items (selected, scene focus, hero capitals at L1-L2, children at L4-L5)
  // from clusterable minor/regional items at L1-L3!
  const directItems = []
  const clusterPool = []

  for (let i = 0; i < items.length; i++) {
    const it = items[i]
    const isPinned =
      it.selected ||
      it.sceneFocus ||
      it.isEventHighlight ||
      it.kind === 'child' ||
      zoom.level >= 4 ||
      (zoom.level === 1 && it.tier === 1) ||
      (zoom.level === 2 && (it.tier === 1 || (focusedRegionId && it.regionId === focusedRegionId && it.tier <= 2))) ||
      (zoom.level === 3 && (it.tier <= 2 || (focusedRegionId && it.regionId === focusedRegionId)))

    if (isPinned || clusterRadiusPx <= 0) {
      directItems.push(it)
    } else {
      clusterPool.push(it)
    }
  }

  // Greedy deterministic proximity clustering (sorted by priority so clusters anchor cleanly on their strongest settlement)
  clusterPool.sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id))
  const used = new Uint8Array(clusterPool.length)
  const clusterItems = []

  for (let i = 0; i < clusterPool.length; i++) {
    if (used[i]) continue
    const seed = clusterPool[i]
    used[i] = 1
    const members = [seed]

    for (let j = i + 1; j < clusterPool.length; j++) {
      if (used[j]) continue
      const cand = clusterPool[j]
      // Never cluster locations from different continents together
      if (cand.continent && seed.continent && cand.continent !== seed.continent) continue
      const dPx = Math.hypot(cand.x - seed.x, cand.y - seed.y)
      if (dPx <= clusterRadiusPx) {
        used[j] = 1
        members.push(cand)
      }
    }

    if (members.length === 1) {
      // Single isolated minor site: show only at L2+ (at L1 keep minor isolated sites hidden unless selected)
      if (zoom.level >= 2 || (focusedRegionId && seed.regionId === focusedRegionId)) {
        directItems.push(seed)
      }
    } else {
      // Build clickable geographic cluster badge preserving EVERY member's true coordinates!
      let sumX = 0
      let sumY = 0
      let sumLat = 0
      let sumLon = 0
      let minLat = Infinity
      let maxLat = -Infinity
      let minLon = Infinity
      let maxLon = -Infinity
      for (let m = 0; m < members.length; m++) {
        const mb = members[m]
        sumX += mb.x
        sumY += mb.y
        sumLat += mb.lat
        sumLon += mb.lon
        if (mb.lat < minLat) minLat = mb.lat
        if (mb.lat > maxLat) maxLat = mb.lat
        if (mb.lon < minLon) minLon = mb.lon
        if (mb.lon > maxLon) maxLon = mb.lon
      }
      const n = members.length
      const spanDeg = Math.max(4, Math.hypot(maxLon - minLon, maxLat - minLat))
      const expandDistance = Math.max(18, Math.min(zoom.level === 1 ? 46 : 26, spanDeg * 2.5))
      const regionTitle = seed.regionName || seed.name
      clusterItems.push({
        id: `cluster-${seed.regionId || seed.id}-${i}`,
        kind: 'cluster',
        name: regionTitle,
        count: n,
        regionId: seed.regionId || null,
        memberIds: members.map((m) => m.id),
        lat: sumLat / n,
        lon: sumLon / n,
        expandDistance,
        x: sumX / n,
        y: sumY / n,
        anchorX: sumX / n,
        anchorY: sumY / n,
        priority: 32 + Math.min(18, n * 2.2) + (focusedRegionId && seed.regionId === focusedRegionId ? 14 : 0),
        dist: seed.dist,
        opacity: 0.94,
        scale: 0.96,
      })
    }
  }

  // Combine continents (L1), regions (L1-L2), seas (L1-L2), clusters, and direct landmarks into priority queue
  const queue = [
    ...directItems,
    ...clusterItems,
    ...(zoom.showContinents && !histActive ? continentItems : []),
    ...(zoom.showRegions && !isCinematicHist ? regionItems : []),
    ...seaItems,
  ]
  queue.sort((a, b) => b.priority - a.priority || (a.dist ?? 0) - (b.dist ?? 0))

  const maxLandmarks = isCinematicHist
    ? (isCompact ? 4 : 8)
    : histActive
      ? (isCompact ? 8 : 18)
      : zoom.level === 1
        ? (isCompact ? 10 : 18)
        : zoom.level === 2
          ? (isCompact ? 14 : 26)
          : (isCompact ? 18 : 38)

  const output = []
  let placedLandmarkCount = 0

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i]
    const isDecorative = item.kind === 'sea' || item.kind === 'continent' || item.kind === 'region'
    if (!isDecorative && !item.sceneFocus && !item.selected && placedLandmarkCount >= maxLandmarks) {
      continue
    }

    const textLen = Math.max(
      (item.name || '').length + (item.kind === 'cluster' ? 4 : 0),
      item.sublabel ? Math.min(34, item.sublabel.length * 0.72) : 0
    )
    const estW =
      item.kind === 'continent'
        ? Math.min(260, 40 + textLen * 11.5)
        : item.kind === 'sea' || item.kind === 'region'
          ? Math.min(230, 24 + textLen * 8.0)
          : Math.min(255, 36 + textLen * 6.8)
    const estH = item.sublabel ? 44 : item.kind === 'continent' ? 30 : 25
    const pad = item.sceneFocus || item.selected ? 5 : isDecorative ? 14 : 9

    // Try multi-slot candidate positions for interactive landmarks/children/clusters so dense nearby sites
    // (like Meereen/Yunkai/Astapor or Red Keep/Sept/Dragonpit) stay readable instead of dropping!
    const slots = isDecorative || item.sceneFocus ? [SLOT_OFFSETS[0]] : SLOT_OFFSETS
    let chosenSlot = null
    let chosenBox = null

    for (let s = 0; s < slots.length; s++) {
      const [ox, oy] = slots[s]
      const cx = item.x + ox
      const cy = item.y + oy
      if (cx < 24 || cx > width - 24 || cy < 62 || cy > height - 70) continue

      const box = {
        x1: cx - estW * 0.5 - pad,
        y1: cy - estH - pad,
        x2: cx + estW * 0.5 + pad,
        y2: cy + pad * 0.45,
      }
      if (!overlapsAny(box)) {
        chosenSlot = [ox, oy]
        chosenBox = box
        break
      }
    }

    // Selected or active historical scene focus label is NEVER dropped even if crowded
    if (!chosenSlot) {
      if (item.selected || item.sceneFocus) {
        chosenSlot = [0, 0]
        chosenBox = {
          x1: item.x - estW * 0.5 - pad,
          y1: item.y - estH - pad,
          x2: item.x + estW * 0.5 + pad,
          y2: item.y + pad * 0.45,
        }
      } else {
        continue
      }
    }

    placedBoxes.push(chosenBox)
    if (!isDecorative) placedLandmarkCount += 1

    const [offX, offY] = chosenSlot
    const hasOffset = Math.abs(offX) > 4 || Math.abs(offY) > 4
    output.push({
      id: item.id,
      kind: item.kind,
      name: item.name,
      sublabel: item.sublabel,
      count: item.count,
      regionId: item.regionId,
      memberIds: item.memberIds,
      lat: item.lat,
      lon: item.lon,
      expandDistance: item.expandDistance,
      selected: Boolean(item.selected),
      sceneFocus: Boolean(item.sceneFocus),
      focusedRegion: Boolean(focusedRegionId && item.regionId === focusedRegionId),
      x: item.x + offX,
      y: item.y + offY,
      anchorX: hasOffset ? item.x : undefined,
      anchorY: hasOffset ? item.y : undefined,
      opacity: item.opacity ?? 1,
      scale: item.scale ?? 1,
    })
  }

  return { zoom, labels: output }
}
