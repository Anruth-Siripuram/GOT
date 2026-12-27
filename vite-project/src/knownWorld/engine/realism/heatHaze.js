// Heat Haze Distortion Post-Processing Pass (C-09: FR-C-090 through FR-C-091, NFR-A-002)
// Purpose: Applies upward-scrolling noise UV distortion near active fire, forges, and dragon
// breath (max radius 40 units), capped strictly at <= 6 px at 1080p scaling with viewport height.
// Disabled automatically when reducedMotion is active or tier is medium/low.
// Tier: ultra/high (enabled), medium/low (off).
// Dependencies: three, three/examples/jsm/postprocessing/ShaderPass.js.

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

const HEAT_HAZE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uStrength: { value: 0 }, // 0..1 proximity strength
    uMaxUvOffset: { value: 6.0 / 1080.0 }, // FR-C-091: <= 6px at 1080p
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uStrength;
    uniform float uMaxUvOffset;
    uniform vec2 uCenter;
    varying vec2 vUv;

    void main() {
      if (uStrength <= 0.001) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }
      float d = length(vUv - uCenter);
      float mask = smoothstep(0.45, 0.05, d) * uStrength;
      float waveX = sin(vUv.y * 52.0 - uTime * 7.5 + sin(vUv.x * 24.0)) * 0.5;
      float waveY = cos(vUv.x * 46.0 - uTime * 6.2) * 0.5;
      vec2 offset = vec2(waveX, waveY) * uMaxUvOffset * mask;
      gl_FragColor = texture2D(tDiffuse, clamp(vUv + offset, 0.001, 0.999));
    }
  `,
}

export function createHeatHazeSystem() {
  let pass = null
  let enabled = false
  let reducedMotion = false
  const tempV = new THREE.Vector3()

  function enable(ctx, tier = 'high') {
    disable()
    if (tier !== 'ultra' && tier !== 'high') return
    pass = new ShaderPass(HEAT_HAZE_SHADER)
    pass.enabled = false
    enabled = true
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag)
    if (pass && reducedMotion) {
      pass.enabled = false
      pass.uniforms.uStrength.value = 0
    }
  }

  function update(timeSec, camera, fireWorldPos, viewportHeight = 1080) {
    if (!enabled || !pass) return
    if (reducedMotion || !fireWorldPos || !camera) {
      pass.enabled = false
      pass.uniforms.uStrength.value = 0
      return
    }
    const dist = camera.position.distanceTo(fireWorldPos)
    if (dist > 40) {
      pass.enabled = false
      pass.uniforms.uStrength.value = 0
      return
    }
    tempV.copy(fireWorldPos).project(camera)
    if (tempV.z < -1 || tempV.z > 1) {
      pass.enabled = false
      return
    }
    const prox = THREE.MathUtils.clamp(1 - dist / 40, 0, 1)
    pass.enabled = true
    pass.uniforms.uTime.value = timeSec
    pass.uniforms.uStrength.value = prox * 0.72
    pass.uniforms.uMaxUvOffset.value = 6.0 / Math.max(360, viewportHeight) // Scales cleanly with viewport height
    pass.uniforms.uCenter.value.set(tempV.x * 0.5 + 0.5, tempV.y * 0.5 + 0.5)
  }

  function disable() {
    enabled = false
    pass?.dispose?.()
    pass = null
  }

  return {
    enable,
    setReducedMotion,
    update,
    disable,
    getPass: () => pass,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
