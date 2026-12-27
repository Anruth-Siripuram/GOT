// Velocity-Based Motion Blur Post Pass (RS-X11-01 to RS-X11-05)
// Uses previous-to-current ViewProjection reprojection + movable screen velocity,
// clamped strictly to <= 2% of screen width, disabled on mobile & under reducedMotion (RS-X11-04).

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

function buildMotionBlurShader(samples) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      tDepth: { value: null },
      uInvViewProj: { value: new THREE.Matrix4() },
      uPrevViewProj: { value: new THREE.Matrix4() },
      uStrength: { value: 0.45 },
      uMaxBlurUv: { value: 0.02 }, // RS-X11-03: clamp blur length strictly to 2% of screen width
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
      uniform mat4 uInvViewProj;
      uniform mat4 uPrevViewProj;
      uniform float uStrength;
      uniform float uMaxBlurUv;
      varying vec2 vUv;

      void main() {
        if (uStrength <= 0.001) {
          gl_FragColor = texture2D(tDiffuse, vUv);
          return;
        }
        float depth = texture2D(tDepth, vUv).r;
        if (depth >= 0.9999) {
          gl_FragColor = texture2D(tDiffuse, vUv);
          return;
        }

        vec4 curClip = vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
        vec4 worldPos = uInvViewProj * curClip;
        worldPos /= max(0.0001, worldPos.w);
        vec4 prevClip = uPrevViewProj * worldPos;
        prevClip /= max(0.0001, prevClip.w);

        vec2 vel = ((curClip.xy - prevClip.xy) * 0.5) * uStrength;
        float vLen = length(vel);
        if (vLen < 0.0008) {
          gl_FragColor = texture2D(tDiffuse, vUv);
          return;
        }
        if (vLen > uMaxBlurUv) {
          vel = vel * (uMaxBlurUv / vLen);
        }

        const int N = ${samples};
        vec3 sum = vec3(0.0);
        for (int i = 0; i < N; i++) {
          float f = (float(i) / float(N - 1)) - 0.5;
          sum += texture2D(tDiffuse, clamp(vUv + vel * f, 0.001, 0.999)).rgb;
        }
        gl_FragColor = vec4(sum / float(N), 1.0);
      }
    `,
  }
}

export function createMotionBlurPassController(realismContext) {
  let pass = null
  const prevViewProj = new THREE.Matrix4()
  const curViewProj = new THREE.Matrix4()
  let hasPrev = false

  function isEnabled() {
    return realismContext.getParams().motionBlur.enabled && !realismContext.getReducedMotion()
  }

  function createPass({ depthTexture, prebuild = false }) {
    dispose()
    if ((!isEnabled() && !prebuild) || !depthTexture || realismContext.deviceProfile?.isMobile) return null
    const cfg = realismContext.getParams().motionBlur
    pass = new ShaderPass(buildMotionBlurShader(Math.max(8, cfg.samples || 8)))
    pass.uniforms.tDepth.value = depthTexture
    pass.enabled = isEnabled()
    hasPrev = false
    return pass
  }

  function update(_dt, frameCtx) {
    if (!pass) return
    const { camera, depthTexture } = frameCtx || {}
    if (depthTexture) pass.uniforms.tDepth.value = depthTexture

    if (!camera || !isEnabled()) {
      pass.enabled = false
      hasPrev = false
      return
    }

    curViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    if (!hasPrev) {
      prevViewProj.copy(curViewProj)
      hasPrev = true
      pass.enabled = false
      return
    }

    pass.enabled = true
    pass.uniforms.uPrevViewProj.value.copy(prevViewProj)
    pass.uniforms.uInvViewProj.value.copy(curViewProj).invert()
    prevViewProj.copy(curViewProj)
  }

  function dispose() {
    pass?.dispose?.()
    pass = null
    hasPrev = false
  }

  return {
    isEnabled,
    createPass,
    update,
    dispose,
  }
}
