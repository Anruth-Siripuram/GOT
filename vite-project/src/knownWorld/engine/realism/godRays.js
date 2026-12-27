// Screen-Space Sun God Rays Pass (C-10: FR-C-100 through FR-C-102)
// Purpose: Projects the sun's world position to screen space each frame and performs a radial
// occlusion-weighted blur toward the sun (48 samples ultra/high, 24 half-res medium, off low).
// Automatically skips execution whenever the sun is behind the camera or > 30% off-screen (FR-C-100).
// Tier: ultra/high (48 samples), medium (24 samples), low (off).
// Dependencies: three, three/examples/jsm/postprocessing/ShaderPass.js.

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

function createGodRaysShader(samples) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      uSunScreen: { value: new THREE.Vector2(0.5, 0.5) },
      uIntensity: { value: 0.24 },
      uDecay: { value: 0.94 },
      uDensity: { value: 0.72 },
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
      uniform vec2 uSunScreen;
      uniform float uIntensity;
      uniform float uDecay;
      uniform float uDensity;
      varying vec2 vUv;

      void main() {
        vec4 baseCol = texture2D(tDiffuse, vUv);
        vec2 delta = (vUv - uSunScreen) * (uDensity / ${samples.toFixed(1)});
        vec2 coord = vUv;
        float illumDecay = 1.0;
        vec3 shaft = vec3(0.0);

        for (int i = 0; i < ${samples}; i++) {
          coord -= delta;
          vec3 s = texture2D(tDiffuse, clamp(coord, 0.001, 0.999)).rgb;
          float lum = dot(s, vec3(0.299, 0.587, 0.114));
          // Sky / bright rim highlights contribute to shafts; dark terrain occludes
          float mask = smoothstep(0.62, 0.95, lum);
          shaft += s * mask * illumDecay;
          illumDecay *= uDecay;
        }

        vec3 rays = (shaft / ${samples.toFixed(1)}) * uIntensity;
        gl_FragColor = vec4(baseCol.rgb + rays, baseCol.a);
      }
    `,
  }
}

export function createGodRaysSystem() {
  let pass = null
  let enabled = false
  const tempV = new THREE.Vector3()
  const camDir = new THREE.Vector3()
  const toSun = new THREE.Vector3()

  function enable(ctx, tier = 'high') {
    disable()
    if (tier === 'low') return
    const samples = tier === 'medium' ? 24 : 48 // FR-C-101
    pass = new ShaderPass(createGodRaysShader(samples))
    pass.uniforms.uIntensity.value = tier === 'ultra' ? 0.26 : tier === 'high' ? 0.22 : 0.16
    pass.enabled = false
    enabled = true
  }

  function update(camera, sunWorldPos) {
    if (!enabled || !pass || !camera || !sunWorldPos) return

    // FR-C-100: Skip pass if sun is behind camera or > 30% outside viewport
    camera.getWorldDirection(camDir)
    toSun.copy(sunWorldPos).sub(camera.position).normalize()
    if (camDir.dot(toSun) <= 0.05) {
      pass.enabled = false
      return
    }

    tempV.copy(sunWorldPos).project(camera)
    const sx = tempV.x * 0.5 + 0.5
    const sy = tempV.y * 0.5 + 0.5
    if (sx < -0.3 || sx > 1.3 || sy < -0.3 || sy > 1.3) {
      pass.enabled = false
      return
    }

    pass.enabled = true
    pass.uniforms.uSunScreen.value.set(sx, sy)
  }

  function setTuning({ intensity, decay } = {}) {
    if (!pass) return
    if (typeof intensity === 'number') pass.uniforms.uIntensity.value = intensity
    if (typeof decay === 'number') pass.uniforms.uDecay.value = decay
  }

  function disable() {
    enabled = false
    pass?.dispose?.()
    pass = null
  }

  return {
    enable,
    update,
    setTuning,
    disable,
    getPass: () => pass,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
