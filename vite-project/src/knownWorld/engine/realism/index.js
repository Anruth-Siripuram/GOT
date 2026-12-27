// Realism Subsystem Tier Table & Modular Orchestrator (FR-C-000, FR-C-001, NFR-M-003, NFR-R-001/002)
// Purpose: Coordinates all 12 named realism techniques (C-01 through C-12) under strict tier
// gating, per-feature toggle flags, reduced-motion overrides, WebGL context-loss recovery,
// and async shader precompilation. Effects below the active tier are never compiled or allocated.
// Tier: ultra | high | medium | low.

import { createProceduralVariationSystem } from './proceduralVariation.js'
import { createFlakeClearcoatSystem } from './flakeClearcoat.js'
import { createDynamicReflectionsSystem } from './dynamicReflections.js'
import { createParallaxOcclusionSystem } from './parallaxOcclusion.js'
import { createLeafTranslucencySystem } from './leafTranslucency.js'
import { createCascadedShadowSystem } from './cascadedShadows.js'
import { createRippleSimulationSystem } from './rippleSimulation.js'
import { createVolumetricSmokeSystem } from './volumetricSmoke.js'
import { createHeatHazeSystem } from './heatHaze.js'
import { createGodRaysSystem } from './godRays.js'
import { createPerObjectMotionBlurSystem } from './motionBlur.js'
import { createPostPipeline } from './postPipeline.js'

export const TIER_ORDER = { low: 0, medium: 1, high: 2, ultra: 3 }

export const REALISM_TABLE = {
  proceduralVariation: { id: 'C-01', minTier: 'low', label: 'Procedural Modeling Variation' },
  flakeClearcoat:      { id: 'C-02', minTier: 'medium', label: 'Clear-Coat Flake Shader' },
  dynamicReflections:  { id: 'C-03', minTier: 'medium', label: 'Dynamic Reflections (Planar & Cube)' },
  parallaxOcclusion:   { id: 'C-04', minTier: 'medium', label: 'Parallax Occlusion Mapping' },
  leafTranslucency:    { id: 'C-05', minTier: 'low', label: 'Leaf Back-Lit Translucency' },
  cascadedShadows:     { id: 'C-06', minTier: 'medium', label: 'Cascaded Shadow Maps' },
  rippleSimulation:    { id: 'C-07', minTier: 'medium', label: 'GPU Water Ripple Simulation' },
  volumetricSmoke:     { id: 'C-08', minTier: 'medium', label: 'Volumetric Smoke & Fire Plumes' },
  heatHaze:            { id: 'C-09', minTier: 'high', label: 'Heat Haze Distortion' },
  godRays:             { id: 'C-10', minTier: 'medium', label: 'Screen-Space Sun God Rays' },
  motionBlur:          { id: 'C-11', minTier: 'high', label: 'Per-Object Velocity Motion Blur' },
  postPipeline:        { id: 'C-12', minTier: 'medium', label: 'Post-Processing Composer Pipeline' },
}

export function isTierAtLeast(activeTier, minTier) {
  return (TIER_ORDER[activeTier] ?? 0) >= (TIER_ORDER[minTier] ?? 0)
}

export function createDefaultRealismFlags() {
  const flags = {}
  for (const key of Object.keys(REALISM_TABLE)) {
    flags[key] = true
  }
  return flags
}

export function createRealismManager(ctx, initialTier = 'high', initialFlags = null) {
  const flags = { ...createDefaultRealismFlags(), ...(initialFlags || {}) }
  let activeTier = initialTier
  let reducedMotion = Boolean(ctx?.reducedMotion)

  const modules = {
    proceduralVariation: createProceduralVariationSystem(),
    flakeClearcoat: createFlakeClearcoatSystem(),
    dynamicReflections: createDynamicReflectionsSystem(),
    parallaxOcclusion: createParallaxOcclusionSystem(),
    leafTranslucency: createLeafTranslucencySystem(),
    cascadedShadows: createCascadedShadowSystem(),
    rippleSimulation: createRippleSimulationSystem(),
    volumetricSmoke: createVolumetricSmokeSystem(),
    heatHaze: createHeatHazeSystem(),
    godRays: createGodRaysSystem(),
    motionBlur: createPerObjectMotionBlurSystem(),
    postPipeline: createPostPipeline(),
  }

  function shouldRun(key, tier) {
    const spec = REALISM_TABLE[key]
    if (!spec) return false
    if (!flags[key]) return false
    if (tier === 'low' && key !== 'proceduralVariation' && key !== 'leafTranslucency') return false
    return isTierAtLeast(tier, spec.minTier)
  }

  function applyAllForTier(tier) {
    activeTier = tier

    // Enable/disable individual effects safely (FR-C-000: disallowed effects never allocate/compile)
    for (const [key, mod] of Object.entries(modules)) {
      if (key === 'postPipeline') continue
      try {
        if (shouldRun(key, tier)) {
          mod.enable(ctx, tier)
        } else {
          mod.disable()
        }
      } catch (err) {
        console.warn(`[realism] Failed toggling ${key}:`, err)
        mod.disable()
      }
    }

    // Apply reduced-motion overrides (NFR-A-002, FR-C-113)
    modules.motionBlur.setReducedMotion(reducedMotion)
    modules.heatHaze.setReducedMotion(reducedMotion)

    // Wire EffectComposer chain ONLY if postPipeline is active at this tier (FR-C-120..123)
    try {
      if (shouldRun('postPipeline', tier)) {
        modules.postPipeline.setCustomPasses({
          godRays: modules.godRays.getPass(),
          motionBlur: modules.motionBlur.getPass(),
          heatHaze: modules.heatHaze.getPass(),
        })
        modules.postPipeline.enable(ctx, tier)
      } else {
        modules.postPipeline.disable()
      }
    } catch (err) {
      console.warn('[realism] PostPipeline wiring failed:', err)
      modules.postPipeline.disable()
    }
  }

  applyAllForTier(activeTier)

  // R-6: Precompile shaders asynchronously so first view avoids compile hitches
  async function precompileAsync() {
    if (!ctx?.renderer?.compileAsync || !ctx?.scene || !ctx?.camera) return
    try {
      await ctx.renderer.compileAsync(ctx.scene, ctx.camera)
    } catch (err) {
      console.warn('[realism] compileAsync skipped:', err?.message || err)
    }
  }

  function setTier(nextTier) {
    if (nextTier === activeTier) return
    applyAllForTier(nextTier)
  }

  function setFlag(key, value) {
    if (!(key in REALISM_TABLE)) return
    flags[key] = Boolean(value)
    applyAllForTier(activeTier)
  }

  function setAllFlags(enabled) {
    for (const key of Object.keys(REALISM_TABLE)) {
      flags[key] = Boolean(enabled)
    }
    applyAllForTier(activeTier)
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag)
    modules.motionBlur.setReducedMotion(reducedMotion)
    modules.heatHaze.setReducedMotion(reducedMotion)
  }

  function setBloomIntensity(mult) {
    modules.postPipeline.setBloomIntensity(mult)
  }

  function resize(w, h, dpr) {
    modules.postPipeline.resize(w, h, dpr)
    modules.motionBlur.resize(w, h)
    modules.cascadedShadows.updateFrustums()
  }

  function onContextRestored() {
    // NFR-R-002: Restore composer & realism effects cleanly without page reload
    applyAllForTier(activeTier)
    modules.postPipeline.onContextRestored()
  }

  function update({ dt, timeSec, camera, sunPosition, weatherType, focusPos, historyState, viewportHeight }) {
    try {
      modules.leafTranslucency.update(sunPosition)
      modules.cascadedShadows.update(sunPosition)
      modules.dynamicReflections.update(timeSec, focusPos)
      modules.rippleSimulation.update(dt, weatherType, focusPos)
      modules.volumetricSmoke.syncFromHistory(historyState)
      modules.volumetricSmoke.update(timeSec, camera)
      modules.heatHaze.update(timeSec, camera, modules.volumetricSmoke.getActiveFirePosition(), viewportHeight)
      modules.godRays.update(camera, sunPosition)
      modules.motionBlur.updateVelocityPass()
    } catch (err) {
      console.warn('[realism] Frame update warning:', err)
    }
  }

  function render(renderer, scene, camera) {
    return modules.postPipeline.render(renderer, scene, camera)
  }

  function addWaterRipple(worldX, worldZ, strength = 0.35) {
    modules.rippleSimulation.addImpulse(worldX, worldZ, strength)
  }

  function getStatus() {
    const active = {}
    for (const [key, mod] of Object.entries(modules)) {
      active[key] = Boolean(mod.isEnabled ? mod.isEnabled() : mod.isComposerActive?.())
    }
    return { tier: activeTier, reducedMotion, flags: { ...flags }, active }
  }

  function dispose() {
    for (const mod of Object.values(modules)) {
      try {
        mod.dispose?.()
      } catch {
        // ignore
      }
    }
  }

  return {
    setTier,
    setFlag,
    setAllFlags,
    setReducedMotion,
    setBloomIntensity,
    precompileAsync,
    resize,
    onContextRestored,
    update,
    render,
    addWaterRipple,
    getStatus,
    dispose,
  }
}
