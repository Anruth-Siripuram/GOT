// Lightweight Post-Processing FXAA Pass (RS-S-13)
// Replaces expensive 4x MSAA on HalfFloat HDR composer targets with single-pass FXAA.

import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js'

export function createFxaaPassController(realismContext) {
  let pass = null

  function isEnabled() {
    return !realismContext.deviceProfile?.isMobile && realismContext.getTier() !== 'low'
  }

  function createPass({ width, height, dpr = 1, prebuild = false }) {
    dispose()
    if (!isEnabled() && !prebuild) return null
    pass = new ShaderPass(FXAAShader)
    pass.uniforms.resolution.value.set(1 / Math.max(1, width * dpr), 1 / Math.max(1, height * dpr))
    pass.enabled = isEnabled()
    return pass
  }

  function setSize(width, height, dpr = 1) {
    if (!pass) return
    pass.uniforms.resolution.value.set(1 / Math.max(1, width * dpr), 1 / Math.max(1, height * dpr))
  }

  function update() {
    if (!pass) return
    pass.enabled = isEnabled()
  }

  function dispose() {
    pass?.dispose?.()
    pass = null
  }

  return {
    isEnabled,
    createPass,
    setSize,
    update,
    dispose,
  }
}
