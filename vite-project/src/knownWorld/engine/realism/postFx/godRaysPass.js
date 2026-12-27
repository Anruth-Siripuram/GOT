// Screen-Space Volumetric Sun God Rays Pass (RS-10-03, RS-10-04, RS-10-05, RS-X10)
// Projects sun into screen space, samples depth-based sky/ridge occlusion along radial shafts,
// gated by sun elevation (0 below 4 deg, full above 35 deg), camera tilt & disabled at night!

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

function buildGodRaysShader(samples) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      uSunScreenPos: { value: new THREE.Vector2(0.5, 0.8) },
      uSunColor: { value: new THREE.Color('#fff0d4') },
      uIntensity: { value: 0.0 },
      uDensity: { value: 0.72 },
      uDecay: { value: 0.94 },
      uWeight: { value: 0.22 },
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
      uniform vec2 uSunScreenPos;
      uniform vec3 uSunColor;
      uniform float uIntensity;
      uniform float uDensity;
      uniform float uDecay;
      uniform float uWeight;
      varying vec2 vUv;

      void main() {
        vec4 base = texture2D(tDiffuse, vUv);
        if (uIntensity <= 0.002) {
          gl_FragColor = base;
          return;
        }

        const int NUM_SAMPLES = ${samples};
        vec2 deltaUv = (vUv - uSunScreenPos) * (uDensity / float(NUM_SAMPLES));
        vec2 tc = vUv;
        float illuminationDecay = 1.0;
        float accum = 0.0;

        for (int i = 0; i < NUM_SAMPLES; i++) {
          tc -= deltaUv;
          if (tc.x < 0.0 || tc.x > 1.0 || tc.y < 0.0 || tc.y > 1.0) break;
          float d = texture2D(tDepth, tc).r;
          // Sky / high ridge atmospheric glow transmits light; dense foreground occluders block shafts
          float skyMask = smoothstep(0.982, 0.9985, d);
          vec3 sampleCol = texture2D(tDiffuse, tc).rgb;
          float bright = smoothstep(0.55, 1.1, max(sampleCol.r, max(sampleCol.g, sampleCol.b)));
          accum += max(skyMask, bright * 0.45) * illuminationDecay * uWeight;
          illuminationDecay *= uDecay;
        }

        float shafts = clamp(accum / float(NUM_SAMPLES) * 6.5, 0.0, 0.65) * uIntensity;
        gl_FragColor = vec4(base.rgb + uSunColor * shafts, base.a);
      }
    `,
  }
}

export function createGodRaysPassController(realismContext) {
  let pass = null
  let liveIntensity = 0.0
  const _sunProj = new THREE.Vector3()
  const _camForward = new THREE.Vector3()
  const _toSun = new THREE.Vector3()

  function isEnabled() {
    return realismContext.getParams().godRays.enabled
  }

  function createPass({ depthTexture, prebuild = false }) {
    dispose()
    const cfg = realismContext.getParams().godRays
    if ((!cfg.enabled && !prebuild) || !depthTexture) return null
    pass = new ShaderPass(buildGodRaysShader(Math.max(24, cfg.samples || 24)))
    pass.uniforms.tDepth.value = depthTexture
    pass.enabled = cfg.enabled
    return pass
  }

  function update(dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().godRays
    const { camera, sunPos, sunColor, lightingMode, distance = 100, tilt = 0.04, atmosphereScale = 1.0, depthTexture } = frameCtx || {}
    if (depthTexture) pass.uniforms.tDepth.value = depthTexture

    // RS-10-05 & Section 6.5: skip when disabled, at night, in far world overview, or looking away from sun (AC-10-b)
    let targetStrength = 0
    if (cfg.enabled && camera && sunPos && lightingMode !== 'night' && distance < 90 && atmosphereScale > 0.05) {
      _toSun.copy(sunPos).normalize()
      const elevationDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(_toSun.y, -1, 1)))
      const elevFactor = THREE.MathUtils.smoothstep(elevationDeg, 4, 35)
      camera.getWorldDirection(_camForward)
      const lookDot = _camForward.dot(_toSun)
      const facingSun = THREE.MathUtils.smoothstep(lookDot, -0.15, 0.65)
      const tiltFactor = THREE.MathUtils.smoothstep(tilt, 0.28, 0.85)
      targetStrength = elevFactor * facingSun * tiltFactor * (lightingMode === 'dusk' ? 0.62 : 0.38) * atmosphereScale
    }

    // TR-02: Smooth 0.8s intensity ramp when crossing zoom bands or sun angles!
    const step = Math.min(1, (dt || 0.016) / 0.8)
    liveIntensity += (targetStrength - liveIntensity) * step
    if (liveIntensity <= 0.004) {
      pass.uniforms.uIntensity.value = 0.0
      pass.enabled = false
      return
    }

    pass.enabled = true
    if (camera && sunPos) {
      _sunProj.copy(sunPos).multiplyScalar(2.4).project(camera)
      pass.uniforms.uSunScreenPos.value.set(_sunProj.x * 0.5 + 0.5, _sunProj.y * 0.5 + 0.5)
    }
    if (sunColor) pass.uniforms.uSunColor.value.copy(sunColor)
    pass.uniforms.uIntensity.value = liveIntensity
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
