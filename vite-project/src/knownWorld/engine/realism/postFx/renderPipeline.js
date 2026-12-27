// Master HDR Post-Processing Render Pipeline (EffectComposer + DepthTexture + OutputPass)
// Implements RS-100, RS-101, Section 6.3 render order, C-4 (full dispose), C-5 (context restore), C-8 (lowest tier bypass).

import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export function createRenderPipeline({ renderer, scene, camera, realismContext }) {
  const isMobile = Boolean(realismContext?.deviceProfile?.isMobile)
  const isWebGL2 = renderer.capabilities?.isWebGL2 !== false

  let composer = null
  let hdrTarget = null
  let depthTexture = null
  let renderPass = null
  let outputPass = null
  let width = 1
  let height = 1
  let dpr = 1
  let originalFog = scene.fog || null
  let disposed = false

  // Ordered optional pass hooks registered by Phases P1a, P1b, P4, P5 (Section 6.3 order)
  const passSlots = {
    ao: null,         // Step 4: GTAO (RS-06)
    haze: null,       // Step 5: Height haze & sun scatter (RS-10)
    godRays: null,    // Step 6: Sun god rays (RS-10 / RS-X10)
    motionBlur: null, // Step 7: Per-object / camera motion blur (RS-X11)
    heatHaze: null,   // Step 8: Heat haze near fire (RS-X9)
    bloom: null,      // Step 9: HDR Bloom (RS-11)
  }

  function createHdrRenderTarget(w, h, pixelRatio) {
    const rw = Math.max(1, Math.floor(w * pixelRatio))
    const rh = Math.max(1, Math.floor(h * pixelRatio))
    const rtOpts = {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false,
      samples: isWebGL2 && !isMobile ? 4 : 0,
    }
    const rt = new THREE.WebGLRenderTarget(rw, rh, rtOpts)
    if (isWebGL2) {
      const dt = new THREE.DepthTexture(rw, rh)
      dt.type = THREE.UnsignedIntType
      dt.format = THREE.DepthFormat
      rt.depthTexture = dt
      depthTexture = dt
    } else {
      depthTexture = null
    }
    return rt
  }

  function disposeComposerOnly() {
    for (const slot of Object.values(passSlots)) {
      slot?.dispose?.()
    }
    outputPass?.dispose?.()
    renderPass?.dispose?.()
    composer?.dispose?.()
    depthTexture?.dispose?.()
    hdrTarget?.dispose?.()
    composer = null
    hdrTarget = null
    depthTexture = null
    renderPass = null
    outputPass = null
  }

  function rebuildComposer() {
    if (disposed) return
    disposeComposerOnly()

    if (!realismContext.isAnyPostPassEnabled() || !isWebGL2) {
      // C-8 / O1 baseline fidelity: restore original scene fog & renderer path untouched
      if (originalFog && !scene.fog) scene.fog = originalFog
      realismContext.stats.pipelineActive = false
      return
    }

    try {
      hdrTarget = createHdrRenderTarget(width, height, dpr)
      composer = new EffectComposer(renderer, hdrTarget)
      composer.setPixelRatio(dpr)
      composer.setSize(width, height)

      // Step 3: Scene HDR render pass
      renderPass = new RenderPass(scene, camera)
      composer.addPass(renderPass)

      // Steps 4–9 in exact Section 6.3 order — only allocate passes whose features are not 'off'
      const order = ['ao', 'haze', 'godRays', 'motionBlur', 'heatHaze', 'bloom']
      for (const key of order) {
        const slot = passSlots[key]
        if (slot && slot.isEnabled?.()) {
          const pass = slot.createPass?.({
            renderer,
            scene,
            camera,
            width,
            height,
            dpr,
            depthTexture,
            hdrTarget,
          })
          if (pass) composer.addPass(pass)
        }
      }

      // Step 10: ACES Filmic Tone Mapping + sRGB OutputPass
      outputPass = new OutputPass()
      composer.addPass(outputPass)

      // RS-10-01 / R-05: disable scene.fog while volumetric height haze pass is active so there is zero double fog
      if (passSlots.haze?.isEnabled?.()) {
        if (scene.fog) originalFog = scene.fog
        scene.fog = null
      } else if (originalFog && !scene.fog) {
        scene.fog = originalFog
      }

      realismContext.stats.pipelineActive = true
    } catch {
      // NFR-C-02 fallback: if HalfFloat target fails on quirky GPU, cleanly fall back to direct renderer.render
      disposeComposerOnly()
      if (originalFog && !scene.fog) scene.fog = originalFog
      realismContext.stats.pipelineActive = false
    }
  }

  function registerPassSlot(name, slotController) {
    if (!(name in passSlots)) return
    passSlots[name] = slotController
    if (width > 1 && height > 1) rebuildComposer()
  }

  function setSize(w, h, nextDpr = 1) {
    width = Math.max(1, Math.floor(w))
    height = Math.max(1, Math.floor(h))
    dpr = Math.max(0.5, nextDpr)
    if (!composer) {
      if (realismContext.isAnyPostPassEnabled() && isWebGL2) {
        rebuildComposer()
      }
      return
    }
    composer.setPixelRatio(dpr)
    composer.setSize(width, height)
    for (const slot of Object.values(passSlots)) {
      slot?.setSize?.(width, height, dpr)
    }
  }

  function render(dt, frameCtx = {}) {
    if (disposed) return
    const active = Boolean(composer && realismContext.isAnyPostPassEnabled())
    realismContext.stats.pipelineActive = active

    if (!active) {
      renderer.render(scene, camera)
      return
    }

    // Update each active pass with live camera, sun, lighting mode & zoom band uniforms
    const t0 = performance.now()
    for (const slot of Object.values(passSlots)) {
      slot?.update?.(dt, {
        ...frameCtx,
        width,
        height,
        dpr,
        depthTexture,
      })
    }

    composer.render(dt)
    realismContext.stats.passTimings.pipelineMs = Number((performance.now() - t0).toFixed(2))
  }

  function onContextRestored() {
    if (disposed) return
    rebuildComposer()
  }

  // Subscribe to runtime feature changes so toggling effects in SettingsModal takes effect immediately without page reload!
  const unsub = realismContext.subscribe(() => {
    rebuildComposer()
  })

  function dispose() {
    disposed = true
    unsub?.()
    disposeComposerOnly()
    if (originalFog && !scene.fog) scene.fog = originalFog
  }

  return {
    registerPassSlot,
    rebuildComposer,
    setSize,
    render,
    onContextRestored,
    getDepthTexture: () => depthTexture,
    isActive: () => Boolean(composer && realismContext.isAnyPostPassEnabled()),
    dispose,
  }
}
