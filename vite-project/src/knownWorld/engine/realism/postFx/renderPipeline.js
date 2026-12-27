// Master HDR Post-Processing Render Pipeline (EffectComposer + DepthTexture + OutputPass)
// Implements RS-100, RS-101, RS-S-05..08 (precompile, zero runtime recompiles),
// RS-S-21 (zero-reallocation feature toggles), C-4 (full dispose), C-5 (context restore).

import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export function createRenderPipeline({ renderer, scene, camera, realismContext }) {
  const isWebGL2 = renderer.capabilities?.isWebGL2 !== false

  let composer = null
  let hdrTarget = null
  let depthTexture = null
  let renderPass = null
  let outputPass = null
  let width = 1
  let height = 1
  let dpr = 1
  let renderScale = 1.0
  let originalFog = scene.fog || null
  let disposed = false
  let passesBuilt = false

  // Ordered optional pass hooks registered by Phases P1a, P1b, P4, P5 (Section 6.3 order)
  const passSlots = {
    ao: null,         // Step 4: GTAO (RS-06)
    haze: null,       // Step 5: Height haze & sun scatter (RS-10)
    godRays: null,    // Step 6: Sun god rays (RS-10 / RS-X10)
    motionBlur: null, // Step 7: Per-object / camera motion blur (RS-X11)
    heatHaze: null,   // Step 8: Heat haze near fire (RS-X9)
    bloom: null,      // Step 9: HDR Bloom (RS-11)
    fxaa: null,       // Optional lightweight post-AA (RS-S-13)
  }
  const builtPasses = {}

  function createHdrRenderTarget(w, h, effDpr) {
    const rw = Math.max(1, Math.floor(w * effDpr))
    const rh = Math.max(1, Math.floor(h * effDpr))
    const rtOpts = {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false,
      // RS-S-13: Remove MSAA from multi-pass HalfFloat composer target; FXAA provides crisp AA at 1/4 cost!
      samples: 0,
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
    for (const k of Object.keys(builtPasses)) delete builtPasses[k]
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
    passesBuilt = false
  }

  function buildPipeline() {
    if (disposed || !isWebGL2) return
    disposeComposerOnly()

    try {
      const effDpr = Math.max(0.5, dpr * renderScale)
      hdrTarget = createHdrRenderTarget(width, height, effDpr)
      composer = new EffectComposer(renderer, hdrTarget)
      composer.setPixelRatio(effDpr)
      composer.setSize(width, height)

      // Step 3: Scene HDR render pass
      renderPass = new RenderPass(scene, camera)
      composer.addPass(renderPass)

      // RS-S-07 & RS-S-21: Pre-build ALL registered passes ONCE so toggling effects at runtime
      // ONLY flips .enabled & uniforms without reallocating render targets or recompiling shaders!
      const order = ['ao', 'haze', 'godRays', 'motionBlur', 'heatHaze', 'bloom']
      for (const key of order) {
        const slot = passSlots[key]
        if (!slot) continue
        const pass = slot.createPass?.({
          renderer,
          scene,
          camera,
          width,
          height,
          dpr: effDpr,
          depthTexture,
          hdrTarget,
          prebuild: true,
        })
        if (pass) {
          pass.enabled = Boolean(slot.isEnabled?.())
          builtPasses[key] = pass
          composer.addPass(pass)
        }
      }

      // Step 10: ACES Filmic Tone Mapping + sRGB OutputPass
      outputPass = new OutputPass()
      composer.addPass(outputPass)

      // Optional post-AA pass after OutputPass (RS-S-13)
      if (passSlots.fxaa) {
        const fxaaPass = passSlots.fxaa.createPass?.({
          renderer,
          scene,
          camera,
          width,
          height,
          dpr: effDpr,
          prebuild: true,
        })
        if (fxaaPass) {
          fxaaPass.enabled = Boolean(passSlots.fxaa.isEnabled?.())
          builtPasses.fxaa = fxaaPass
          composer.addPass(fxaaPass)
        }
      }

      // RS-10-01 / RS-S-08: Keep scene.fog consistently null while pipeline is mounted so toggling
      // haze or presets NEVER flips USE_FOG on scene materials (eliminates +10..24 shader recompiles!)
      if (scene.fog) {
        originalFog = scene.fog
        scene.fog = null
      }

      passesBuilt = true
      realismContext.stats.pipelineActive = realismContext.isAnyPostPassEnabled()
    } catch {
      disposeComposerOnly()
      if (originalFog && !scene.fog) scene.fog = originalFog
      realismContext.stats.pipelineActive = false
    }
  }

  // RS-S-21: Update pass enabled flags without disposing/rebuilding composer or render targets!
  function syncFeaturePasses() {
    if (disposed) return
    if (!composer && isWebGL2 && width > 1 && height > 1) {
      buildPipeline()
      return
    }
    for (const [key, pass] of Object.entries(builtPasses)) {
      const slot = passSlots[key]
      if (pass && slot) {
        pass.enabled = Boolean(slot.isEnabled?.())
      }
    }
    realismContext.stats.pipelineActive = Boolean(composer && realismContext.isAnyPostPassEnabled())
  }

  // RS-S-07: Warm-compile every post-processing pass shader once at startup so enabling any
  // toggled-off pass later causes ZERO shader compile hitches!
  function precompilePasses() {
    if (disposed || !composer || !passesBuilt) return
    const saved = {}
    for (const [key, pass] of Object.entries(builtPasses)) {
      if (!pass) continue
      saved[key] = pass.enabled
      pass.enabled = true
    }
    const prevRenderToScreen = outputPass ? outputPass.renderToScreen : true
    try {
      // Run 2 warmup frames so even/odd cadence passes (e.g. GTAOPass copyMaterial on odd frames) compile at startup!
      composer.render(0.016)
      composer.render(0.016)
    } catch {
      // ignore non-fatal warmup glitch
    }
    if (outputPass) outputPass.renderToScreen = prevRenderToScreen
    for (const [key, pass] of Object.entries(builtPasses)) {
      if (pass && key in saved) pass.enabled = saved[key]
    }
  }

  function registerPassSlot(name, slotController) {
    if (!(name in passSlots)) return
    passSlots[name] = slotController
  }

  function setSize(w, h, nextDpr = 1, nextScale = renderScale) {
    width = Math.max(1, Math.floor(w))
    height = Math.max(1, Math.floor(h))
    dpr = Math.max(0.5, nextDpr)
    renderScale = THREE.MathUtils.clamp(nextScale, 0.5, 1.0)
    const effDpr = Math.max(0.5, dpr * renderScale)

    if (!composer) {
      if (isWebGL2) {
        buildPipeline()
      }
      return
    }
    composer.setPixelRatio(effDpr)
    composer.setSize(width, height)
    for (const slot of Object.values(passSlots)) {
      slot?.setSize?.(width, height, effDpr)
    }
  }

  function setRenderScale(nextScale) {
    const clamped = THREE.MathUtils.clamp(nextScale, 0.5, 1.0)
    if (Math.abs(clamped - renderScale) < 0.015) return
    renderScale = clamped
    if (composer && width > 1 && height > 1) {
      const effDpr = Math.max(0.5, dpr * renderScale)
      composer.setPixelRatio(effDpr)
      composer.setSize(width, height)
      for (const slot of Object.values(passSlots)) {
        slot?.setSize?.(width, height, effDpr)
      }
    }
  }

  // Reusable frameCtx object to avoid per-frame object spread allocations (RS-S-18)
  const _passCtx = {
    camera: null,
    sunPos: null,
    sunColor: null,
    fogColor: null,
    lightingMode: 'day',
    atmosphereScale: 1.0,
    distance: 100,
    tilt: 0.25,
    fireSources: null,
    width: 1,
    height: 1,
    dpr: 1,
    depthTexture: null,
  }

  function render(dt, frameCtx = {}) {
    if (disposed) return
    const active = Boolean(composer && realismContext.isAnyPostPassEnabled())
    realismContext.stats.pipelineActive = active

    if (!active) {
      renderer.render(scene, camera)
      return
    }

    const t0 = performance.now()
    const effDpr = Math.max(0.5, dpr * renderScale)
    _passCtx.camera = frameCtx.camera
    _passCtx.sunPos = frameCtx.sunPos
    _passCtx.sunColor = frameCtx.sunColor
    _passCtx.fogColor = frameCtx.fogColor
    _passCtx.lightingMode = frameCtx.lightingMode
    _passCtx.atmosphereScale = frameCtx.atmosphereScale
    _passCtx.distance = frameCtx.distance
    _passCtx.tilt = frameCtx.tilt
    _passCtx.fireSources = frameCtx.fireSources
    _passCtx.width = width
    _passCtx.height = height
    _passCtx.dpr = effDpr
    _passCtx.depthTexture = depthTexture

    passSlots.ao?.update?.(dt, _passCtx)
    passSlots.haze?.update?.(dt, _passCtx)
    passSlots.godRays?.update?.(dt, _passCtx)
    passSlots.motionBlur?.update?.(dt, _passCtx)
    passSlots.heatHaze?.update?.(dt, _passCtx)
    passSlots.bloom?.update?.(dt, _passCtx)
    passSlots.fxaa?.update?.(dt, _passCtx)

    composer.render(dt)
    realismContext.stats.passTimings.pipelineMs = Number((performance.now() - t0).toFixed(2))
  }

  function onContextRestored() {
    if (disposed) return
    buildPipeline()
    precompilePasses()
  }

  // RS-S-21: Feature toggles ONLY sync .enabled & uniforms on pre-built passes (ZERO rebuild!)
  const unsub = realismContext.subscribe(() => {
    syncFeaturePasses()
  })

  function dispose() {
    disposed = true
    unsub?.()
    disposeComposerOnly()
    if (originalFog && !scene.fog) scene.fog = originalFog
  }

  return {
    registerPassSlot,
    rebuildComposer: buildPipeline,
    syncFeaturePasses,
    precompilePasses,
    setSize,
    setRenderScale,
    getRenderScale: () => renderScale,
    render,
    onContextRestored,
    getDepthTexture: () => depthTexture,
    getHdrTarget: () => hdrTarget,
    isActive: () => Boolean(composer && realismContext.isAnyPostPassEnabled()),
    dispose,
  }
}
