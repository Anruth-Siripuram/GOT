// Volumetric Height Haze & Henyey-Greenstein Sun Scattering Post Pass (RS-10-01, RS-10-02, RS-10-05)
// Reconstructs world position from HDR DepthTexture and replaces scene.fog cleanly (zero double fog, R-05).

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

const HAZE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    uInvProjection: { value: new THREE.Matrix4() },
    uCameraWorldMatrix: { value: new THREE.Matrix4() },
    uCameraPos: { value: new THREE.Vector3() },
    uSunDir: { value: new THREE.Vector3(-0.55, 0.72, 0.42).normalize() },
    uFogColor: { value: new THREE.Color('#101d28') },
    uSunColor: { value: new THREE.Color('#fff0d4') },
    uDensity: { value: 0.0018 },
    uHeightFalloff: { value: 0.12 },
    uScatterStrength: { value: 0.22 },
    uHgG: { value: 0.6 },
    uEnabled: { value: 1.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform mat4 uInvProjection;
    uniform mat4 uCameraWorldMatrix;
    uniform vec3 uCameraPos;
    uniform vec3 uSunDir;
    uniform vec3 uFogColor;
    uniform vec3 uSunColor;
    uniform float uDensity;
    uniform float uHeightFalloff;
    uniform float uScatterStrength;
    uniform float uHgG;
    uniform float uEnabled;
    varying vec2 vUv;

    float henyeyGreenstein(float cosTheta, float g) {
      float g2 = g * g;
      float denom = max(0.001, 1.0 + g2 - 2.0 * g * cosTheta);
      return (1.0 - g2) / (4.0 * 3.14159265 * pow(denom, 1.5));
    }

    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      if (uEnabled < 0.5) {
        gl_FragColor = base;
        return;
      }

      float depth = texture2D(tDepth, vUv).r;
      if (depth >= 0.9999) {
        gl_FragColor = base;
        return;
      }

      // Reconstruct world position from depth buffer
      vec4 ndc = vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
      vec4 viewPos = uInvProjection * ndc;
      viewPos /= max(0.0001, viewPos.w);
      vec3 worldPos = (uCameraWorldMatrix * viewPos).xyz;

      vec3 ray = worldPos - uCameraPos;
      float dist = length(ray);
      vec3 rayDir = ray / max(0.0001, dist);

      // RS-10-01: exponential height haze thicker near terrain/water valleys
      float hFactor = exp(-max(0.0, worldPos.y) * uHeightFalloff);
      float fogAmount = 1.0 - exp(-dist * uDensity * (0.45 + 0.95 * hFactor));
      fogAmount = clamp(fogAmount, 0.0, 0.62);

      // Henyey-Greenstein forward scattering toward the sun (g = 0.6)
      float cosTheta = dot(rayDir, normalize(uSunDir));
      float hg = clamp(henyeyGreenstein(cosTheta, uHgG) * 3.2, 0.0, 1.25);
      vec3 scatterColor = mix(uFogColor, uSunColor, clamp(hg * uScatterStrength, 0.0, 0.68));

      vec3 col = mix(base.rgb, scatterColor, fogAmount);
      gl_FragColor = vec4(col, base.a);
    }
  `,
}

export function createHazeLightPassController(realismContext) {
  let pass = null
  let liveDensity = 0.0
  let liveScatter = 0.0

  function isEnabled() {
    return realismContext.getParams().haze.enabled
  }

  function createPass({ depthTexture, prebuild = false }) {
    dispose()
    const cfg = realismContext.getParams().haze
    if ((!cfg.enabled && !prebuild) || !depthTexture) return null
    pass = new ShaderPass(HAZE_SHADER)
    pass.uniforms.tDepth.value = depthTexture
    pass.uniforms.uHeightFalloff.value = cfg.densityK
    pass.uniforms.uHgG.value = cfg.hgG
    pass.enabled = cfg.enabled
    return pass
  }

  function update(dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().haze
    const { camera, sunPos, sunColor, fogColor, lightingMode, atmosphereScale = 1.0, depthTexture } = frameCtx || {}
    if (depthTexture) pass.uniforms.tDepth.value = depthTexture

    const isNight = lightingMode === 'night'
    const baseDensity = isNight ? 0.0014 : lightingMode === 'dusk' ? 0.0021 : 0.0015
    const targetDensity = cfg.enabled && atmosphereScale > 0.02
      ? baseDensity * THREE.MathUtils.clamp(atmosphereScale, 0, 1.4)
      : 0
    const targetScatter = !cfg.enabled || isNight ? 0.0 : lightingMode === 'dusk' ? 0.42 : 0.24

    // TR-02 & TR-03: Smooth 0.8s haze & scatter transition (no abrupt fog pop!)
    const step = Math.min(1, (dt || 0.016) / 0.8)
    liveDensity += (targetDensity - liveDensity) * step
    liveScatter += (targetScatter - liveScatter) * step

    if (liveDensity <= 0.00003) {
      pass.enabled = false
      return
    }
    pass.enabled = true
    pass.uniforms.uEnabled.value = 1.0
    if (camera) {
      pass.uniforms.uInvProjection.value.copy(camera.projectionMatrixInverse)
      pass.uniforms.uCameraWorldMatrix.value.copy(camera.matrixWorld)
      pass.uniforms.uCameraPos.value.copy(camera.position)
    }
    if (sunPos) pass.uniforms.uSunDir.value.copy(sunPos).normalize()
    if (sunColor) pass.uniforms.uSunColor.value.copy(sunColor)
    if (fogColor) pass.uniforms.uFogColor.value.copy(fogColor)
    pass.uniforms.uDensity.value = liveDensity
    pass.uniforms.uScatterStrength.value = liveScatter
  }

  function dispose() {
    pass?.dispose?.()
    pass = null
  }

  return {
    isEnabled,
    createPass,
    update,
    dispose,
  }
}
