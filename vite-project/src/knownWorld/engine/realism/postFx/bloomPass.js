// HDR UnrealBloomPass Wrapper (RS-11-01, RS-11-02, RS-11-06)
// Runs on the HDR buffer before OutputPass; supports quarter-res on lowest tier (C-8).

import * as THREE from 'three'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

export function createBloomPassController(realismContext) {
  let pass = null
  let userBloomScale = 1.0

  function isEnabled() {
    return realismContext.getParams().bloom.enabled
  }

  function createPass({ width, height }) {
    dispose()
    const cfg = realismContext.getParams().bloom
    if (!cfg.enabled) return null

    const resW = Math.max(64, Math.floor(width * cfg.resScale))
    const resH = Math.max(64, Math.floor(height * cfg.resScale))
    pass = new UnrealBloomPass(
      new THREE.Vector2(resW, resH),
      cfg.strength * userBloomScale,
      cfg.radius,
      cfg.threshold
    )
    return pass
  }

  function setSize(width, height) {
    if (!pass) return
    const cfg = realismContext.getParams().bloom
    const resW = Math.max(64, Math.floor(width * cfg.resScale))
    const resH = Math.max(64, Math.floor(height * cfg.resScale))
    pass.setSize(resW, resH)
  }

  function setUserBloomScale(scale) {
    userBloomScale = THREE.MathUtils.clamp(Number(scale) || 0, 0, 1.5)
    if (pass) {
      const cfg = realismContext.getParams().bloom
      pass.strength = cfg.strength * userBloomScale
    }
  }

  function update(_dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().bloom
    // Slight dusk/night bloom warmth without washing out bright daytime snow (AC-11-b)
    const modeMul = frameCtx?.lightingMode === 'night' ? 1.12 : frameCtx?.lightingMode === 'dusk' ? 1.05 : 0.88
    pass.threshold = cfg.threshold
    pass.radius = cfg.radius
    pass.strength = cfg.strength * userBloomScale * modeMul
  }

  function dispose() {
    pass?.dispose?.()
    pass = null
  }

  return {
    isEnabled,
    createPass,
    setSize,
    setUserBloomScale,
    update,
    dispose,
  }
}
