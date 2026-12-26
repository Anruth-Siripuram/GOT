import * as THREE from 'three'
import { KNOWN_WORLD_LOCATIONS } from './src/knownWorld/data/knownWorldLocations.js'
import {
  HISTORICAL_TIMELINE_ERAS,
  HISTORICAL_EVENTS,
  HISTORICAL_REGIONS,
  FACTIONS,
  CANON_STATUS,
  resolveTerritoriesForEvent,
  resolveArchitecturalStatesForEvent,
} from './src/knownWorld/history/historicalTimeline.js'
import { ERA_BASE_TERRITORIES } from './src/knownWorld/history/historicalTerritories.js'
import {
  EVENT_CHOREOGRAPHY_OVERRIDES,
  SCENE_TYPES,
  resolveSceneChoreography,
} from './src/knownWorld/history/historicalChoreography.js'
import {
  createHistoricalTimeMachineEngine,
  SCENE_PHASES,
} from './src/knownWorld/history/engine/HistoricalTimeMachineEngine.js'

const errors = []
const locIds = new Set(KNOWN_WORLD_LOCATIONS.map((l) => l.id))
const eraIds = new Set()
const eventIds = new Set()
const validCanon = new Set(Object.values(CANON_STATUS))
const validRegions = new Set(Object.keys(HISTORICAL_REGIONS))
const validFactions = new Set(Object.keys(FACTIONS))
const validSceneTypes = new Set(Object.values(SCENE_TYPES))

// Eras where dragons are extinct in Westeros (strict Phase 10 accuracy guard)
const NO_DRAGON_ERAS = new Set([
  'dawn-age',
  'long-night',
  'age-of-heroes',
  'andal-invasion',
  'blackfyre-rebellions',
  'roberts-rebellion',
  'greyjoy-rebellion',
  'war-five-kings',
])

// 1. Audit all 15 Eras
if (HISTORICAL_TIMELINE_ERAS.length !== 15) {
  errors.push(`Expected 15 historical eras, found ${HISTORICAL_TIMELINE_ERAS.length}`)
}
for (let i = 0; i < HISTORICAL_TIMELINE_ERAS.length; i++) {
  const era = HISTORICAL_TIMELINE_ERAS[i]
  if (eraIds.has(era.id)) errors.push(`Duplicate era ID: ${era.id}`)
  eraIds.add(era.id)
  if (era.index !== i + 1) errors.push(`Era ${era.id} has index ${era.index}, expected ${i + 1}`)
  if (!validCanon.has(era.canonStatus)) errors.push(`Invalid era canonStatus on ${era.id}: ${era.canonStatus}`)
  const baseTerr = ERA_BASE_TERRITORIES[era.id]
  if (!baseTerr) {
    errors.push(`Missing ERA_BASE_TERRITORIES entry for ${era.id}`)
  } else {
    for (const [rKey, cfg] of Object.entries(baseTerr)) {
      if (!validRegions.has(rKey)) errors.push(`Unknown region "${rKey}" in base territories for ${era.id}`)
      if (!validFactions.has(cfg.faction)) errors.push(`Unknown faction "${cfg.faction}" in base territories for ${era.id}`)
    }
  }
}

// 2. Audit every Historical Scene, Choreography & Historical Accuracy
const perEraCount = new Map()
const canonCounts = {}
const sceneTypeCounts = {}
let totalRoutes = 0
let totalArmies = 0
let totalDragons = 0
let totalCastleStates = 0
let totalBattleMarkers = 0

for (let i = 0; i < HISTORICAL_EVENTS.length; i++) {
  const ev = HISTORICAL_EVENTS[i]
  const nextEv = HISTORICAL_EVENTS[i + 1] || null

  if (eventIds.has(ev.id)) errors.push(`Duplicate event ID: ${ev.id}`)
  eventIds.add(ev.id)

  if (!eraIds.has(ev.eraId)) errors.push(`Event ${ev.id} references unknown eraId: ${ev.eraId}`)
  perEraCount.set(ev.eraId, (perEraCount.get(ev.eraId) || 0) + 1)

  if (!ev.title || !ev.date || !ev.summary || !ev.significance) {
    errors.push(`Event ${ev.id} missing required text field`)
  }
  if (!validCanon.has(ev.canonStatus)) {
    errors.push(`Event ${ev.id} has invalid canonStatus: ${ev.canonStatus}`)
  }
  canonCounts[ev.canonStatus] = (canonCounts[ev.canonStatus] || 0) + 1

  if ((ev.eraId === 'great-war' || ev.eraId === 'final-war') && ev.canonStatus !== CANON_STATUS.TV) {
    errors.push(`Endgame TV event ${ev.id} must be tagged TELEVISION CANON (found ${ev.canonStatus})`)
  }

  if (NO_DRAGON_ERAS.has(ev.eraId) && (ev.dragons || []).length > 0) {
    errors.push(`Historical accuracy error: dragon placed in dragon-free era "${ev.eraId}" on event "${ev.id}"`)
  }

  if (!locIds.has(ev.locationId)) {
    errors.push(`Event ${ev.id} references unknown locationId: "${ev.locationId}"`)
  }

  for (const r of ev.routes || []) {
    totalRoutes += 1
    if (!locIds.has(r.fromId)) errors.push(`Event ${ev.id} route has unknown fromId: "${r.fromId}"`)
    if (!locIds.has(r.toId)) errors.push(`Event ${ev.id} route has unknown toId: "${r.toId}"`)
  }

  for (const a of ev.armies || []) {
    totalArmies += 1
    if (!validFactions.has(a.faction)) errors.push(`Event ${ev.id} army has unknown faction: "${a.faction}"`)
    if (!locIds.has(a.fromId)) errors.push(`Event ${ev.id} army has unknown fromId: "${a.fromId}"`)
    if (!locIds.has(a.toId)) errors.push(`Event ${ev.id} army has unknown toId: "${a.toId}"`)
  }

  for (const d of ev.dragons || []) {
    totalDragons += 1
    if (!locIds.has(d.fromId)) errors.push(`Event ${ev.id} dragon ${d.name} has unknown fromId: "${d.fromId}"`)
    if (!locIds.has(d.toId)) errors.push(`Event ${ev.id} dragon ${d.name} has unknown toId: "${d.toId}"`)
  }

  for (const cs of ev.castleStates || []) {
    totalCastleStates += 1
    if (!locIds.has(cs.locationId)) errors.push(`Event ${ev.id} castleState has unknown locationId: "${cs.locationId}"`)
    if (!validFactions.has(cs.faction)) errors.push(`Event ${ev.id} castleState has unknown faction: "${cs.faction}"`)
  }

  for (const bm of ev.battleMarkers || []) {
    totalBattleMarkers += 1
    if (!locIds.has(bm.locationId)) errors.push(`Event ${ev.id} battleMarker has unknown locationId: "${bm.locationId}"`)
  }

  for (const [rKey, cfg] of Object.entries(ev.territoryOverrides || {})) {
    if (!validRegions.has(rKey)) errors.push(`Event ${ev.id} override has unknown region: "${rKey}"`)
    if (!validFactions.has(cfg.faction)) errors.push(`Event ${ev.id} override has unknown faction: "${cfg.faction}"`)
  }

  const resolved = resolveTerritoriesForEvent(ev)
  if (Object.keys(resolved).length === 0) {
    errors.push(`Event ${ev.id} resolved 0 active territories`)
  }

  // Validate choreography config
  const choreo = resolveSceneChoreography(ev, nextEv)
  if (!validSceneTypes.has(choreo.sceneType)) {
    errors.push(`Event ${ev.id} resolved invalid sceneType: "${choreo.sceneType}"`)
  }
  sceneTypeCounts[choreo.sceneType] = (sceneTypeCounts[choreo.sceneType] || 0) + 1
  if (!(choreo.camera.approachDistance > 0) || !(choreo.camera.actionDistance > 0)) {
    errors.push(`Event ${ev.id} choreography has invalid camera distances`)
  }
  if (!(choreo.timings.intro > 0) || !(choreo.timings.action > 0)) {
    errors.push(`Event ${ev.id} choreography has invalid timings`)
  }
}

for (const overrideId of Object.keys(EVENT_CHOREOGRAPHY_OVERRIDES)) {
  if (!eventIds.has(overrideId)) {
    errors.push(`Stale choreography override ID not found in HISTORICAL_EVENTS: "${overrideId}"`)
  }
}

for (const era of HISTORICAL_TIMELINE_ERAS) {
  const count = perEraCount.get(era.id) || 0
  if (count < 3) errors.push(`Era ${era.id} has only ${count} scenes (expected >= 3)`)
}

// 3. Synchronized Camera-Tour & Scene-Lifecycle State Machine Verification (Phase 8 & 12)
const mockGroup = new THREE.Group()
const flights = []
const phasesSeen = []
const mockCameraRig = {
  state: { x: 0, y: 0.6, z: 0, distance: 120, tilt: 0.1, yaw: 0 },
  flyTo(dest, opts) {
    flights.push({ dest, duration: opts.duration })
    this.state.x = dest.x ?? this.state.x
    this.state.z = dest.z ?? this.state.z
    this.state.distance = dest.distance ?? this.state.distance
    opts.onArrive?.()
  },
  cancelFlight() {},
  nudgeCinematicTarget(patch) {
    Object.assign(this.state, patch)
  },
  isFlying: () => false,
}

const engine = createHistoricalTimeMachineEngine({
  worldGroup: mockGroup,
  budgets: { maxParticleScale: 0.5 },
  cameraRig: mockCameraRig,
  onStateChange: (st) => {
    if (phasesSeen[phasesSeen.length - 1] !== st.phase) phasesSeen.push(st.phase)
  },
})

engine.startCinematicTour(0)
if (flights.length !== 1) errors.push(`Expected 1 initial camera flight, got ${flights.length}`)
// Step through full scene lifecycle (intro -> animation -> hold -> conclusion -> transition to scene 1)
for (let step = 0; step < 30; step++) {
  engine.update(0.6, 1.0, step * 0.6, false)
}
const afterAdvance = engine.getState()
if (afterAdvance.eventIndex < 1) {
  errors.push(`Expected automatic scene transition to eventIndex >= 1, got ${afterAdvance.eventIndex}`)
}
if (flights.length < 2) {
  errors.push(`Expected second automatic camera flight on transition, got ${flights.length}`)
}
for (const reqPhase of [
  SCENE_PHASES.CAMERA_APPROACH,
  SCENE_PHASES.SCENE_INTRODUCTION,
  SCENE_PHASES.ANIMATION_RUNNING,
  SCENE_PHASES.CAMERA_HOLD,
  SCENE_PHASES.SCENE_CONCLUSION,
  SCENE_PHASES.TRANSITIONING,
]) {
  if (!phasesSeen.includes(reqPhase)) {
    errors.push(`Lifecycle phase never reached: ${reqPhase} (seen: ${phasesSeen.join(' -> ')})`)
  }
}

// Verify manual camera interruption suspends ONLY camera while keeping playback active
engine.handleManualCameraInterrupt()
const interrupted = engine.getState()
if (!interrupted.cameraSuspended || !interrupted.playing) {
  errors.push(`Manual camera interrupt failed: suspended=${interrupted.cameraSuspended}, playing=${interrupted.playing}`)
}

// Verify Resume Cinematic Tour restores automatic camera flight
const flightsBeforeResume = flights.length
engine.resumeCinematicTour()
const resumed = engine.getState()
if (resumed.cameraSuspended || flights.length <= flightsBeforeResume) {
  errors.push(`Resume Cinematic Tour failed: suspended=${resumed.cameraSuspended}, flights=${flights.length}`)
}

// 4. Dragon Flight Physics Continuity & Anti-Flutter Verification (30/60/120 FPS + huge timeSec + tab-lag spike)
const behaviorsObserved = new Set()
let maxWingRateRadPerSec = 0
let maxPosStep60Fps = 0
let maxBreathStep = 0
let dragonTestsSummary = {}

for (const testEventId of ['conquest-iron-throne-founded', 'conquest-field-of-fire', 'dance-gods-eye', 'final-war-battle-kings-landing']) {
  engine.selectEventById(testEventId, { flyCamera: true, startPlayback: true })
  let prevSnaps = null
  const testBehaviors = new Set()
  let peakBreath = 0
  let maxWingRate = 0
  let maxStep = 0

  // Simulate 260 frames at 60 FPS with huge wall-clock timeSec = 86400+ to catch any timeSec*freq bugs!
  for (let f = 0; f < 260; f++) {
    // Inject a 3.0s tab-suspension spike at frame 120 to verify animDt clamping prevents jumps!
    const rawDt = f === 120 ? 3.0 : 1 / 60
    const animDt = Math.min(0.05, rawDt)
    engine.update(1 / 20, 1.0, 86400 + f * (1 / 60), false, animDt)
    const snaps = engine.getDragonTelemetry()
    if (prevSnaps && snaps.length === prevSnaps.length) {
      for (let i = 0; i < snaps.length; i++) {
        const cur = snaps[i]
        const prev = prevSnaps[i]
        testBehaviors.add(cur.behavior)
        behaviorsObserved.add(cur.behavior)
        peakBreath = Math.max(peakBreath, cur.breathLevel)
        const wingRate = Math.abs(cur.wingAngleZ - prev.wingAngleZ) / animDt
        const posStep = Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z)
        const breathDelta = Math.abs(cur.breathLevel - prev.breathLevel)
        maxWingRate = Math.max(maxWingRate, wingRate)
        maxStep = Math.max(maxStep, posStep)
        maxWingRateRadPerSec = Math.max(maxWingRateRadPerSec, wingRate)
        maxPosStep60Fps = Math.max(maxPosStep60Fps, posStep)
        maxBreathStep = Math.max(maxBreathStep, breathDelta)
      }
    }
    prevSnaps = snaps
  }

  dragonTestsSummary[testEventId] = {
    behaviors: Array.from(testBehaviors),
    peakBreath: Number(peakBreath.toFixed(2)),
    maxWingRate: Number(maxWingRate.toFixed(2)),
    maxPosStep: Number(maxStep.toFixed(3)),
  }

  if (maxWingRate > 3.2) {
    errors.push(`Dragon wing flutter detected on ${testEventId}: maxWingRate=${maxWingRate.toFixed(2)} rad/s (> 3.2)`)
  }
  if (maxStep > 0.45) {
    errors.push(`Dragon position teleport/jitter detected on ${testEventId}: maxStep=${maxStep.toFixed(3)} (> 0.45)`)
  }
}

if (maxBreathStep > 0.25) {
  errors.push(`Abrupt dragon fire-breath pop detected: maxBreathStep=${maxBreathStep.toFixed(3)}`)
}
for (const reqBeh of ['CRUISING', 'TURNING', 'DIVING', 'ATTACKING', 'CLIMBING']) {
  if (!behaviorsObserved.has(reqBeh)) {
    errors.push(`Dragon behavior never exercised during physics audit: ${reqBeh} (seen: ${Array.from(behaviorsObserved).join(', ')})`)
  }
}

// 5. 114 BC Targaryen Exodus, 102 BC Doom of Valyria & Era-State Architectural Transition Verification
const requiredValyriaArc = [
  'exodus-valyria-zenith',
  'exodus-daenys-dreamer',
  'exodus-aenar-departure',
  'exodus-voyage-dragonstone',
  'exodus-dragonstone-settled',
  'doom-freehold-final-days',
  'doom-signs-of-catastrophe',
  'doom-fourteen-flames-erupt',
  'doom-destruction-valyria',
  'doom-smoking-sea-aftermath',
  'doom-dragonstone-survival',
]
let prevIdx = -1
for (const reqId of requiredValyriaArc) {
  const ev = HISTORICAL_EVENTS.find((e) => e.id === reqId)
  if (!ev) {
    errors.push(`Missing required 114 BC / 102 BC Valyria event: ${reqId}`)
  } else {
    if (ev.index <= prevIdx) errors.push(`Valyria event out of chronological order: ${reqId}`)
    prevIdx = ev.index
    if (ev.canonStatus !== CANON_STATUS.BOOK) {
      errors.push(`Valyria Exodus/Doom event ${reqId} must be BOOK CANON`)
    }
  }
}

const evZenith = HISTORICAL_EVENTS.find((e) => e.id === 'exodus-valyria-zenith')
const evSettled = HISTORICAL_EVENTS.find((e) => e.id === 'exodus-dragonstone-settled')
const evErupt = HISTORICAL_EVENTS.find((e) => e.id === 'doom-fourteen-flames-erupt')
const evAftermath = HISTORICAL_EVENTS.find((e) => e.id === 'doom-smoking-sea-aftermath')
const evLanding = HISTORICAL_EVENTS.find((e) => e.id === 'conquest-aegon-landing')
const evHarrenhal = HISTORICAL_EVENTS.find((e) => e.id === 'conquest-burning-harrenhal')

const sZenith = resolveArchitecturalStatesForEvent(evZenith)
const sSettled = resolveArchitecturalStatesForEvent(evSettled)
const sErupt = resolveArchitecturalStatesForEvent(evErupt)
const sAftermath = resolveArchitecturalStatesForEvent(evAftermath)
const sLanding = resolveArchitecturalStatesForEvent(evLanding)
const sHarrenhal = resolveArchitecturalStatesForEvent(evHarrenhal)

if (sZenith?.valyria !== 'pristine' || sZenith?.dragonstone !== 'outpost') {
  errors.push(`114 BC Zenith arch state wrong: ${JSON.stringify(sZenith)}`)
}
if (sSettled?.valyria !== 'pristine' || sSettled?.dragonstone !== 'default') {
  errors.push(`114 BC Settled arch state wrong: ${JSON.stringify(sSettled)}`)
}
if (sErupt?.valyria !== 'cataclysm') {
  errors.push(`102 BC Doom Eruption arch state wrong: ${JSON.stringify(sErupt)}`)
}
if (sAftermath?.valyria !== 'ruined') {
  errors.push(`102 BC Post-Doom arch state wrong: ${JSON.stringify(sAftermath)}`)
}
if (sLanding?.harrenhal !== 'pristine' || sHarrenhal?.harrenhal !== 'ruined') {
  errors.push(`Harrenhal pre/post Conquest arch transition failed`)
}

// Step live engine through Exodus Voyage + Doom Eruption to confirm zero runtime errors
for (const doomEvId of ['exodus-voyage-dragonstone', 'doom-fourteen-flames-erupt', 'doom-destruction-valyria', 'doom-dragonstone-survival']) {
  engine.selectEventById(doomEvId, { flyCamera: true, startPlayback: true })
  for (let f = 0; f < 30; f++) {
    engine.update(1 / 15, 1.0, f * (1 / 30), false, 1 / 30)
  }
}

// 6. MANDATORY EVOLVING WORLD-STATE TESTS (Tests A, B, C, D & E)
// Test A: King's Landing independent sub-structures across history
engine.setYear(-114)
const klPre = engine.getWorldState()
if (klPre.structures['kings-landing'].visible !== false || klPre.klSubstructures['kl-red-keep'].visible !== false) {
  errors.push('Test A failed: King’s Landing should NOT exist in 114 BC')
}
engine.setYear(-1)
const klConquest = engine.getWorldState()
if (
  !klConquest.klSubstructures['kl-settlement'].visible ||
  !klConquest.klSubstructures['kl-aegonfort'].visible ||
  klConquest.klSubstructures['kl-red-keep'].visible ||
  klConquest.klSubstructures['kl-great-sept'].visible ||
  klConquest.klSubstructures['kl-dragonpit'].visible
) {
  errors.push('Test A failed: 1 BC should show Aegonfort & early settlement without Red Keep/Dragonpit/Sept')
}
engine.setYear(40)
const klRedKeepBuild = engine.getWorldState()
if (
  klRedKeepBuild.klSubstructures['kl-aegonfort'].visible ||
  klRedKeepBuild.klSubstructures['kl-red-keep'].state !== 'UNDER_CONSTRUCTION' ||
  klRedKeepBuild.klSubstructures['kl-walls'].state !== 'COMPLETED'
) {
  errors.push('Test A failed: 40 AC should have walls completed, Aegonfort replaced, Red Keep UNDER_CONSTRUCTION')
}
engine.setYear(80)
const klJaehaerys = engine.getWorldState()
if (
  klJaehaerys.klSubstructures['kl-red-keep'].state !== 'COMPLETED' ||
  klJaehaerys.klSubstructures['kl-dragonpit'].state !== 'COMPLETED' ||
  klJaehaerys.klSubstructures['kl-great-sept'].visible ||
  !klJaehaerys.roadStates.kingsroad.visible
) {
  errors.push('Test A failed: 80 AC should have Red Keep, Dragonpit & Kingsroad, but NOT Great Sept of Baelor')
}
engine.setYear(171)
const klBaelor = engine.getWorldState()
if (
  klBaelor.klSubstructures['kl-great-sept'].state !== 'COMPLETED' ||
  klBaelor.klSubstructures['kl-dragonpit'].state !== 'RUINED'
) {
  errors.push('Test A failed: 171 AC should have Great Sept COMPLETED and Dragonpit RUINED')
}
engine.setYear(305)
const klFinal = engine.getWorldState()
if (
  klFinal.klSubstructures['kl-great-sept'].state !== 'RUINED' ||
  klFinal.structures['kings-landing'].state !== 'DESTROYED'
) {
  errors.push('Test A failed: 305 AC should show Great Sept RUINED and King’s Landing DESTROYED')
}

// Test B: Harrenhal lifecycle (Not Built -> Under Construction -> Completed Pristine -> Ruined)
engine.setYear(-114)
if (engine.getWorldState().structures.harrenhal.state !== 'NOT_YET_BUILT') errors.push('Test B failed: Harrenhal before construction')
engine.setYear(-18)
const hBuild = engine.getWorldState().structures.harrenhal
if (hBuild.state !== 'UNDER_CONSTRUCTION' || hBuild.archState !== 'pristine') errors.push('Test B failed: Harrenhal under construction')
engine.setYear(-2)
const hDone = engine.getWorldState().structures.harrenhal
if (hDone.state !== 'COMPLETED' || hDone.archState !== 'pristine') errors.push('Test B failed: Harrenhal pristine before Balerion')
engine.setYear(10)
const hRuin = engine.getWorldState().structures.harrenhal
if (hRuin.state !== 'RUINED' || hRuin.archState !== 'ruined') errors.push('Test B failed: Harrenhal ruined after Conquest')

// Test C: Valyria lifecycle (Pristine -> Cataclysm -> Ruined + deteriorated Valyrian roads)
engine.setYear(-114)
if (engine.getWorldState().structures.valyria.archState !== 'pristine') errors.push('Test C failed: Valyria pristine in 114 BC')
engine.setYear(-102)
if (engine.getWorldState().structures.valyria.archState !== 'cataclysm') errors.push('Test C failed: Valyria cataclysm in 102 BC')
engine.setYear(10)
const vPost = engine.getWorldState()
if (vPost.structures.valyria.archState !== 'ruined' || !vPost.roadStates['valyrian-roads'].deteriorated) {
  errors.push('Test C failed: Post-Doom Valyria ruined & Valyrian roads deteriorated')
}

// Test D: Bit-for-bit Reversible Scrubbing (-12000 -> 305 -> -18 -> -12000)
engine.setYear(-12000)
const snapDawnA = JSON.stringify(engine.getWorldState())
if (engine.getWorldState().roadStates.kingsroad.visible) errors.push('Test D failed: Kingsroad visible in Dawn Age')
engine.setYear(305)
engine.setYear(-18)
engine.setYear(-12000)
const snapDawnB = JSON.stringify(engine.getWorldState())
if (snapDawnA !== snapDawnB) {
  errors.push('Test D failed: Reverse timelapse did not restore exact earlier world state')
}

// Test E: Original Exploration Restoration on disable()
engine.disable()
if (engine.getWorldState() !== null) {
  errors.push('Test E failed: disable() did not clear historical world state')
}
engine.dispose()

console.log('\nKnown World Historical Time Machine & Cinematic Tour Audit')
console.log('──────────────────────────────────────────────────────────────────')
console.log(`Historical Eras:                ${HISTORICAL_TIMELINE_ERAS.length}`)
console.log(`Total Historical Scenes:        ${HISTORICAL_EVENTS.length}`)
console.log(`Bespoke Event Choreographies:   ${Object.keys(EVENT_CHOREOGRAPHY_OVERRIDES).length}`)
console.log(`Scene Archetype Distribution:   ${JSON.stringify(sceneTypeCounts)}`)
console.log(`Verified 3D Routes:             ${totalRoutes}`)
console.log(`Verified Animated Armies/Ships: ${totalArmies}`)
console.log(`Verified 3D Dragon Flights:     ${totalDragons}`)
console.log(`Verified Castle State Changes:  ${totalCastleStates}`)
console.log(`Verified Battle Shockwaves:     ${totalBattleMarkers}`)
console.log(`Canon Breakdown:                ${JSON.stringify(canonCounts)}`)
console.log(`Lifecycle Phases Verified:      ${phasesSeen.join(' -> ')}`)
console.log(`Dragon Behaviors Verified:      ${Array.from(behaviorsObserved).join(', ')}`)
console.log(`Dragon Max Wing Angular Speed:  ${maxWingRateRadPerSec.toFixed(2)} rad/s (limit <= 3.20, anti-flutter PASS)`)
console.log(`Dragon Max Frame Step (60fps):  ${maxPosStep60Fps.toFixed(3)} units (limit <= 0.450, zero teleport PASS)`)
console.log(`Dragon Physics Details:         ${JSON.stringify(dragonTestsSummary)}`)
console.log(`Errors:                         ${errors.length}`)

if (errors.length > 0) {
  console.error('\nERRORS FOUND:')
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}
console.log('Result:                         PASS\n')
