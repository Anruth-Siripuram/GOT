// Master Deterministic Historical World State Engine
// Separates the Original Exploration Map cleanly from the Evolving Historical Timelapse Map:
// - Evaluates exact structure lifecycles, King's Landing sub-structures, road network,
//   and countryside/forest density as a PURE FUNCTION of the selected historical year.
// - Fully reversible: scrubbing forward or backward always recomputes exact state from `year`.
// - On deactivate() ("Reset Map"), removes all masks so the Original Exploration Map returns
//   100% untouched.

import {
  evaluateAllStructuresAtYear,
  LIFECYCLE_STATES,
} from './HistoricalStructureRegistry.js'
import { evaluateRoadsAtYear } from './HistoricalRoadNetwork.js'
import { evaluateEnvironmentAtYear, formatHistoricalYear } from './HistoricalEnvironmentState.js'
import { createHistoricalConstructionSystem } from './HistoricalConstructionSystem.js'
import { createHistoricalDestructionSystem } from './HistoricalDestructionSystem.js'

export function createHistoricalWorldStateEngine({
  worldGroup,
  landmarks = null,
  terrain = null,
  budgets = null,
}) {
  const constructionSystem = createHistoricalConstructionSystem(worldGroup, budgets)
  const destructionSystem = createHistoricalDestructionSystem(worldGroup, budgets)

  let active = false
  let currentYear = 300
  let currentSnapshot = null

  function computeSnapshot(year) {
    const { structures, klSubstructures, activeConstructions, activeRuins } =
      evaluateAllStructuresAtYear(year)
    const { states: roadStates, visibleCount: activeRoadCount } = evaluateRoadsAtYear(year)
    const env = evaluateEnvironmentAtYear(year)

    let builtCount = 0
    let hiddenCount = 0
    const archStateOverrides = {}
    for (const [id, st] of Object.entries(structures)) {
      if (st.visible) builtCount += 1
      else hiddenCount += 1
      if (st.archState) archStateOverrides[id] = st.archState
    }

    return {
      year,
      dateLabel: formatHistoricalYear(year),
      structures,
      klSubstructures,
      archStateOverrides,
      roadStates,
      env,
      activeConstructions,
      activeRuins,
      stats: {
        builtCount,
        hiddenCount,
        underConstructionCount: activeConstructions.length,
        ruinCount: activeRuins.length,
        activeRoadCount,
      },
    }
  }

  function applyYear(year, extraArchOverrides = null) {
    active = true
    currentYear = Number(year) || 0
    const snap = computeSnapshot(currentYear)
    currentSnapshot = snap

    // Merge any explicit event-level architectural override (e.g. Doom cataclysm peak)
    const mergedArchStates = {
      ...snap.archStateOverrides,
      ...(extraArchOverrides || {}),
    }

    // Apply non-destructive masks to landmarks & terrain (base data is NEVER mutated!)
    landmarks?.setArchitecturalEraStates?.(mergedArchStates)
    landmarks?.setHistoricalWorldMask?.({
      structures: snap.structures,
      klSubstructures: snap.klSubstructures,
    })
    terrain?.setHistoricalWorldMask?.({
      year: snap.year,
      structures: snap.structures,
      roadStates: snap.roadStates,
      settlementDensity: snap.env.settlementDensity,
      forestDensity: snap.env.forestDensity,
    })

    constructionSystem.setSites(snap.activeConstructions, true)
    destructionSystem.setRuins(snap.activeRuins, true)
    return snap
  }

  function deactivate() {
    active = false
    currentSnapshot = null
    // Restore Original Exploration Map 100% intact!
    landmarks?.setHistoricalWorldMask?.(null)
    landmarks?.setArchitecturalEraStates?.(null)
    terrain?.setHistoricalWorldMask?.(null)
    constructionSystem.setSites([], false)
    destructionSystem.setRuins([], false)
  }

  function update(dt, dispScale, reducedMotion = false) {
    if (!active) return
    constructionSystem.update(dt, dispScale, reducedMotion)
    destructionSystem.update(dt, dispScale, reducedMotion)
  }

  function getSnapshot() {
    return currentSnapshot
  }

  function getYear() {
    return currentYear
  }

  function dispose() {
    deactivate()
    constructionSystem.dispose()
    destructionSystem.dispose()
  }

  return {
    computeSnapshot,
    applyYear,
    deactivate,
    update,
    getSnapshot,
    getYear,
    isActive: () => active,
    dispose,
    LIFECYCLE_STATES,
  }
}
