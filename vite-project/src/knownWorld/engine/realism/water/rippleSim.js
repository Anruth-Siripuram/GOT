// GPU Ping-Pong Damped Wave Equation Ripple Simulator (RS-X7-01 to RS-X7-05)
// Accepts world-space impulses from rain (weatherEffects), harbor boats (environmentAnimator),
// and dragon landings (creaturesAndEntities); pauses cleanly under reducedMotion!

import * as THREE from 'three'

const MAX_IMPULSES = 8

const RIPPLE_SIM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const RIPPLE_SIM_FRAGMENT = /* glsl */ `
  uniform sampler2D uPrevState;
  uniform vec2 uTexelSize;
  uniform float uDamping;
  uniform vec4 uImpulses[${MAX_IMPULSES}]; // xy = uv, z = radius, w = strength
  uniform int uImpulseCount;
  varying vec2 vUv;

  void main() {
    vec4 cur = texture2D(uPrevState, vUv);
    float h = cur.r;
    float vel = cur.g;

    float hL = texture2D(uPrevState, vUv - vec2(uTexelSize.x, 0.0)).r;
    float hR = texture2D(uPrevState, vUv + vec2(uTexelSize.x, 0.0)).r;
    float hD = texture2D(uPrevState, vUv - vec2(0.0, uTexelSize.y)).r;
    float hU = texture2D(uPrevState, vUv + vec2(0.0, uTexelSize.y)).r;

    float avg = (hL + hR + hD + hU) * 0.25;
    vel = (vel + (avg - h) * 1.45) * uDamping;
    h = clamp((h + vel) * 0.992, -1.0, 1.0);

    for (int i = 0; i < ${MAX_IMPULSES}; i++) {
      if (i >= uImpulseCount) break;
      vec4 imp = uImpulses[i];
      float d = length(vUv - imp.xy);
      if (d < imp.z) {
        float w = cos((d / max(0.001, imp.z)) * 1.5707963);
        h = clamp(h + imp.w * w * w, -1.0, 1.0);
      }
    }

    gl_FragColor = vec4(h, vel, (hR - hL) * 0.5 + 0.5, (hU - hD) * 0.5 + 0.5);
  }
`

export function createRippleSimulator({ renderer, size = 256, domainCenterX = 0, domainCenterZ = 0, domainSpan = 16 }) {
  const safeSize = size >= 256 ? 256 : 128
  const rtOpts = {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  }
  let rtA = new THREE.WebGLRenderTarget(safeSize, safeSize, rtOpts)
  let rtB = new THREE.WebGLRenderTarget(safeSize, safeSize, rtOpts)

  const simScene = new THREE.Scene()
  const simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const impulseArray = Array.from({ length: MAX_IMPULSES }, () => new THREE.Vector4(0.5, 0.5, 0.04, 0))
  let queuedImpulses = 0

  const simMat = new THREE.ShaderMaterial({
    uniforms: {
      uPrevState: { value: rtA.texture },
      uTexelSize: { value: new THREE.Vector2(1 / safeSize, 1 / safeSize) },
      uDamping: { value: 0.965 },
      uImpulses: { value: impulseArray },
      uImpulseCount: { value: 0 },
    },
    vertexShader: RIPPLE_SIM_VERTEX,
    fragmentShader: RIPPLE_SIM_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  })
  const quadGeo = new THREE.PlaneGeometry(2, 2)
  const quadMesh = new THREE.Mesh(quadGeo, simMat)
  simScene.add(quadMesh)

  let centerX = domainCenterX
  let centerZ = domainCenterZ
  const span = Math.max(4, domainSpan)

  function setDomainCenter(x, z) {
    centerX = x
    centerZ = z
  }

  function addImpulse(worldX, worldZ, strength = 0.28, radiusWorld = 0.45) {
    if (queuedImpulses >= MAX_IMPULSES) return
    const u = (worldX - centerX) / span + 0.5
    const v = (worldZ - centerZ) / span + 0.5
    if (u < 0.02 || u > 0.98 || v < 0.02 || v > 0.98) return
    impulseArray[queuedImpulses].set(u, v, Math.max(0.015, radiusWorld / span), strength)
    queuedImpulses += 1
  }

  function step(reducedMotion = false, inFrustum = true) {
    // RS-X7-04 & RS-X7-05: pause cleanly under reducedMotion or when outside frustum
    if (reducedMotion || !inFrustum || !renderer) {
      queuedImpulses = 0
      return rtA.texture
    }
    simMat.uniforms.uPrevState.value = rtA.texture
    simMat.uniforms.uImpulseCount.value = queuedImpulses

    const prevTarget = renderer.getRenderTarget()
    renderer.setRenderTarget(rtB)
    renderer.render(simScene, simCam)
    renderer.setRenderTarget(prevTarget)

    queuedImpulses = 0
    const tmp = rtA
    rtA = rtB
    rtB = tmp
    return rtA.texture
  }

  function getTexture() {
    return rtA.texture
  }

  function dispose() {
    rtA.dispose()
    rtB.dispose()
    quadGeo.dispose()
    simMat.dispose()
  }

  return {
    setDomainCenter,
    addImpulse,
    step,
    getTexture,
    dispose,
  }
}
