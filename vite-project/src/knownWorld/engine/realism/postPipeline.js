// Post-Processing Pipeline (C-12: FR-C-120 through FR-C-123, NFR-R-002)
// Purpose: Manages Three.js EffectComposer chain:
//   RenderPass -> GodRaysPass -> MotionBlurPass -> HeatHazePass -> UnrealBloomPass -> OutputPass.
// Skipped passes never allocate render targets; when all realism flags are off or tier is 'low',
// renders directly via renderer.render(scene, camera) for baseline-identical output (FR-C-123).
// Tier: medium (minimal bloom+tonemap), high/ultra (full chain), low (bypass).
// Dependencies: three/examples/jsm/postprocessing/*.

import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export function createPostPipeline() {
  let composer = null
  let renderPass = null
  let bloomPass = null
  let outputPass = null
  let extraPasses = { godRays: null, motionBlur: null, heatHaze: null }
  let activeTier = 'low'
  let enabled = false
  let boundCtx = null

  function rebuildComposer() {
    disposeComposerOnly()
    if (!enabled || !boundCtx || activeTier === 'low') return

    const { renderer, scene, camera } = boundCtx
    const size = new THREE.Vector2()
    renderer.getSize(size)
    const w = Math.max(1, size.x)
    const h = Math.max(1, size.y)

    try {
      composer = new EffectComposer(renderer)
      composer.setPixelRatio(renderer.getPixelRatio())
      composer.setSize(w, h)

      renderPass = new RenderPass(scene, camera)
      composer.addPass(renderPass)

      // Strict chain order (FR-C-120): scene -> god rays -> motion blur -> heat haze -> bloom -> output
      if (extraPasses.godRays) composer.addPass(extraPasses.godRays)
      if (extraPasses.motionBlur) composer.addPass(extraPasses.motionBlur)
      if (extraPasses.heatHaze) composer.addPass(extraPasses.heatHaze)

      // Subtle bloom tuned for gilded brass, dragonfire & volcanic magma (never washes out snow!)
      const bloomStrength = activeTier === 'ultra' ? 0.24 : activeTier === 'high' ? 0.2 : 0.14
      bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), bloomStrength, 0.45, 0.88)
      composer.addPass(bloomPass)

      outputPass = new OutputPass()
      composer.addPass(outputPass)
    } catch (err) {
      console.warn('[realism] PostPipeline rebuild failed, falling back to direct render:', err)
      disposeComposerOnly()
    }
  }

  function disposeComposerOnly() {
    try {
      bloomPass?.dispose?.()
      outputPass?.dispose?.()
      composer?.dispose?.()
    } catch {
      // ignore
    }
    composer = null
    renderPass = null
    bloomPass = null
    outputPass = null
  }

  function enable(ctx, tier = 'high') {
    boundCtx = ctx
    activeTier = tier
    enabled = tier !== 'low'
    rebuildComposer()
  }

  function disable() {
    enabled = false
    disposeComposerOnly()
  }

  function setCustomPasses({ godRays = null, motionBlur = null, heatHaze = null } = {}) {
    extraPasses = { godRays, motionBlur, heatHaze }
    if (enabled && activeTier !== 'low') {
      rebuildComposer()
    }
  }

  function setBloomIntensity(mult = 0.75) {
    if (!bloomPass) return
    const base = activeTier === 'ultra' ? 0.24 : activeTier === 'high' ? 0.2 : 0.14
    bloomPass.strength = Math.max(0, Math.min(0.45, base * mult))
  }

  function resize(w, h, dpr) {
    if (!composer) return
    composer.setPixelRatio(dpr)
    composer.setSize(Math.max(1, w), Math.max(1, h))
    bloomPass?.setSize?.(Math.max(1, w), Math.max(1, h))
  }

  function render(renderer, scene, camera) {
    if (enabled && composer && activeTier !== 'low') {
      try {
        composer.render()
        return true
      } catch (err) {
        console.warn('[realism] EffectComposer render error, falling back to direct render:', err)
        disposeComposerOnly()
      }
    }
    renderer.render(scene, camera)
    return false
  }

  function onContextRestored() {
    if (enabled && activeTier !== 'low') {
      rebuildComposer()
    }
  }

  function dispose() {
    disable()
    boundCtx = null
    extraPasses = { godRays: null, motionBlur: null, heatHaze: null }
  }

  return {
    enable,
    disable,
    setCustomPasses,
    setBloomIntensity,
    resize,
    render,
    onContextRestored,
    isComposerActive: () => Boolean(enabled && composer),
    dispose,
  }
}
