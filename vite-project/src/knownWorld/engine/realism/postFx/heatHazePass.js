// Heat Haze Distortion Post Pass near Active Fire & Lava Sources (RS-X9-01 to RS-X9-03)
// Scrolls upward UV distortion within 40 world units of fire sources, max 6 px at 1080p,
// off on medium/low and under reducedMotion (C-7).

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

const MAX_HEAT_SOURCES = 4

const HEAT_HAZE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1920, 1080) },
    uSources: { value: Array.from({ length: MAX_HEAT_SOURCES }, () => new THREE.Vector4(-10, -10, 0, 0)) },
    uSourceCount: { value: 0 },
    uMaxPx: { value: 6.0 },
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
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec4 uSources[${MAX_HEAT_SOURCES}]; // xy = screen UV, z = screen radius, w = strength
    uniform int uSourceCount;
    uniform float uMaxPx;
    varying vec2 vUv;

    void main() {
      if (uSourceCount <= 0) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }

      float mask = 0.0;
      for (int i = 0; i < ${MAX_HEAT_SOURCES}; i++) {
        if (i >= uSourceCount) break;
        vec4 s = uSources[i];
        float d = length((vUv - s.xy) * vec2(uResolution.x / max(1.0, uResolution.y), 1.0));
        float influence = (1.0 - smoothstep(0.0, max(0.02, s.z), d)) * s.w;
        mask = max(mask, influence);
      }

      if (mask <= 0.002) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }

      float waveX = sin(vUv.y * 95.0 - uTime * 6.5 + vUv.x * 24.0);
      float waveY = cos(vUv.x * 80.0 - uTime * 5.2);
      float pxScale = (uMaxPx * (uResolution.y / 1080.0)) / max(1.0, uResolution.y);
      vec2 offset = vec2(waveX, waveY * 0.5) * pxScale * mask;
      gl_FragColor = texture2D(tDiffuse, clamp(vUv + offset, 0.001, 0.999));
    }
  `,
}

export function createHeatHazePassController(realismContext) {
  let pass = null
  const _proj = new THREE.Vector3()
  let clock = 0

  function isEnabled() {
    return realismContext.getParams().heatHaze.enabled
  }

  function createPass({ width, height, prebuild = false }) {
    dispose()
    const cfg = realismContext.getParams().heatHaze
    if (!cfg.enabled && !prebuild) return null
    pass = new ShaderPass(HEAT_HAZE_SHADER)
    pass.uniforms.uResolution.value.set(width, height)
    pass.uniforms.uMaxPx.value = cfg.maxPx1080
    pass.enabled = cfg.enabled
    return pass
  }

  function setSize(width, height) {
    if (pass) pass.uniforms.uResolution.value.set(width, height)
  }

  function update(dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().heatHaze
    const reducedMotion = realismContext.getReducedMotion()
    const { camera, distance = 100, fireSources = [] } = frameCtx || {}

    if (!cfg.enabled || reducedMotion || !camera || distance >= 40 || fireSources.length === 0) {
      pass.uniforms.uSourceCount.value = 0
      pass.enabled = false
      return
    }

    clock += Math.min(0.05, Math.max(0.001, dt))
    pass.uniforms.uTime.value = clock

    let count = 0
    for (const pos of fireSources) {
      if (count >= MAX_HEAT_SOURCES) break
      const dCam = camera.position.distanceTo(pos)
      if (dCam > cfg.maxRadius) continue
      _proj.copy(pos).project(camera)
      if (_proj.z < -1 || _proj.z > 1) continue
      const sx = _proj.x * 0.5 + 0.5
      const sy = _proj.y * 0.5 + 0.5
      if (sx < -0.15 || sx > 1.15 || sy < -0.15 || sy > 1.15) continue
      const proximity = 1.0 - THREE.MathUtils.clamp(dCam / cfg.maxRadius, 0, 1)
      pass.uniforms.uSources.value[count].set(sx, sy, 0.16 + proximity * 0.14, proximity * 0.85)
      count += 1
    }

    pass.uniforms.uSourceCount.value = count
    pass.enabled = count > 0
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
