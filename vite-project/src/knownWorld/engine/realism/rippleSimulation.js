// GPU Ping-Pong Water Ripple Simulation (C-07: FR-C-070 through FR-C-073)
// Purpose: Runs a real damped 2D wave equation across two HalfFloat WebGLRenderTargets
// (256^2 ultra/high, 128^2 medium, off low) and overlays crisp animated water ripple glints
// at y = 0.12. Seeded by rain, ships, dragon landings, and battle impacts; frustum-culled (FR-C-073).
// Tier: ultra/high (256^2), medium (128^2), low (off).
// Dependencies: three, knownWorldGeography.js.

import * as THREE from 'three'
import { WORLD_WIDTH, WORLD_DEPTH } from '../../data/knownWorldGeography'

const SIM_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const SIM_FRAG = `
  uniform sampler2D uPrevState;
  uniform vec2 uTexel;
  uniform float uDamping;
  uniform vec3 uImpulse; // xy = uv, z = strength
  varying vec2 vUv;

  void main() {
    vec4 cur = texture2D(uPrevState, vUv);
    float h = cur.r;
    float prevH = cur.g;

    float n = texture2D(uPrevState, vUv + vec2(0.0, uTexel.y)).r;
    float s = texture2D(uPrevState, vUv - vec2(0.0, uTexel.y)).r;
    float e = texture2D(uPrevState, vUv + vec2(uTexel.x, 0.0)).r;
    float w = texture2D(uPrevState, vUv - vec2(uTexel.x, 0.0)).r;

    float nextH = ((n + s + e + w) * 0.5 - prevH) * uDamping;
    if (uImpulse.z > 0.001) {
      float d = length(vUv - uImpulse.xy);
      nextH += exp(-d * d * 420.0) * uImpulse.z;
    }
    nextH = clamp(nextH, -1.0, 1.0);
    gl_FragColor = vec4(nextH, h, 0.0, 1.0);
  }
`

const DISPLAY_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const DISPLAY_FRAG = `
  uniform sampler2D uHeightTex;
  uniform vec2 uTexel;
  varying vec2 vUv;

  void main() {
    float hL = texture2D(uHeightTex, vUv - vec2(uTexel.x, 0.0)).r;
    float hR = texture2D(uHeightTex, vUv + vec2(uTexel.x, 0.0)).r;
    float hD = texture2D(uHeightTex, vUv - vec2(0.0, uTexel.y)).r;
    float hU = texture2D(uHeightTex, vUv + vec2(0.0, uTexel.y)).r;

    float slope = length(vec2(hR - hL, hU - hD));
    float alpha = clamp(slope * 1.45, 0.0, 0.42);
    if (alpha < 0.015) discard;
    vec3 glint = mix(vec3(0.45, 0.72, 0.88), vec3(0.95, 0.98, 1.0), clamp(slope * 2.2, 0.0, 1.0));
    gl_FragColor = vec4(glint, alpha);
  }
`

export function createRippleSimulationSystem() {
  let rtA = null
  let rtB = null
  let simScene = null
  let simCam = null
  let simMat = null
  let simQuad = null
  let overlayMesh = null
  let boundCtx = null
  let enabled = false
  let pendingImpulse = null
  let rainAccum = 0
  const frustum = new THREE.Frustum()
  const projMatrix = new THREE.Matrix4()
  const waterBox = new THREE.Box3(
    new THREE.Vector3(-WORLD_WIDTH * 0.55, -0.5, -WORLD_DEPTH * 0.55),
    new THREE.Vector3(WORLD_WIDTH * 0.55, 0.5, WORLD_DEPTH * 0.55)
  )

  function worldToUv(wx, wz) {
    return {
      u: THREE.MathUtils.clamp(wx / WORLD_WIDTH + 0.5, 0.02, 0.98),
      v: THREE.MathUtils.clamp(1.0 - (wz / WORLD_DEPTH + 0.5), 0.02, 0.98),
    }
  }

  function enable(ctx, tier = 'high') {
    disable()
    if (tier === 'low' || !ctx?.scene || !ctx?.renderer) return
    boundCtx = ctx

    try {
      const res = tier === 'medium' ? 128 : 256 // FR-C-001
      const opts = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.HalfFloatType,
        depthBuffer: false,
        stencilBuffer: false,
      }
      rtA = new THREE.WebGLRenderTarget(res, res, opts)
      rtB = new THREE.WebGLRenderTarget(res, res, opts)

      simScene = new THREE.Scene()
      simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
      simMat = new THREE.ShaderMaterial({
        uniforms: {
          uPrevState: { value: rtA.texture },
          uTexel: { value: new THREE.Vector2(1 / res, 1 / res) },
          uDamping: { value: tier === 'medium' ? 0.96 : 0.975 },
          uImpulse: { value: new THREE.Vector3(0.5, 0.5, 0.0) },
        },
        vertexShader: SIM_VERT,
        fragmentShader: SIM_FRAG,
      })
      simQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), simMat)
      simScene.add(simQuad)

      const overlayGeo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH)
      overlayGeo.rotateX(-Math.PI / 2)
      const overlayMat = new THREE.ShaderMaterial({
        uniforms: {
          uHeightTex: { value: rtB.texture },
          uTexel: { value: new THREE.Vector2(1 / res, 1 / res) },
        },
        vertexShader: DISPLAY_VERT,
        fragmentShader: DISPLAY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      overlayMesh = new THREE.Mesh(overlayGeo, overlayMat)
      overlayMesh.position.y = 0.12 // FR-C-070 sea sheen level
      overlayMesh.renderOrder = 2
      overlayMesh.name = 'realism-gpu-ripples'
      ctx.scene.add(overlayMesh)

      enabled = true
    } catch (err) {
      console.warn('[realism] GPU Ripple Simulation init failed, falling back to static water:', err)
      disable()
    }
  }

  function addImpulse(worldX, worldZ, strength = 0.35) {
    if (!enabled) return
    const { u, v } = worldToUv(worldX, worldZ)
    pendingImpulse = { u, v, strength: Math.max(0.05, Math.min(0.85, strength)) }
  }

  function update(dt, weatherType, focusPos) {
    if (!enabled || !boundCtx || !rtA || !rtB) return
    const { renderer, camera } = boundCtx

    // FR-C-073: Frustum check — only run GPU ping-pong when water is visible
    projMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projMatrix)
    if (!frustum.intersectsBox(waterBox)) return

    // Seed periodic droplets during rain / storms
    if (!pendingImpulse && (weatherType === 'rain' || weatherType === 'storm') && focusPos) {
      rainAccum += dt
      if (rainAccum > 0.14) {
        rainAccum = 0
        const rx = focusPos.x + (Math.random() - 0.5) * 32
        const rz = focusPos.z + (Math.random() - 0.5) * 32
        addImpulse(rx, rz, weatherType === 'storm' ? 0.42 : 0.25)
      }
    }

    try {
      simMat.uniforms.uPrevState.value = rtA.texture
      if (pendingImpulse) {
        simMat.uniforms.uImpulse.value.set(pendingImpulse.u, pendingImpulse.v, pendingImpulse.strength)
        pendingImpulse = null
      } else {
        simMat.uniforms.uImpulse.value.set(0.5, 0.5, 0.0)
      }

      const prevTarget = renderer.getRenderTarget()
      renderer.setRenderTarget(rtB)
      renderer.render(simScene, simCam)
      renderer.setRenderTarget(prevTarget)

      overlayMesh.material.uniforms.uHeightTex.value = rtB.texture
      const tmp = rtA
      rtA = rtB
      rtB = tmp
    } catch (err) {
      console.warn('[realism] Ripple ping-pong step failed:', err)
    }
  }

  function disable() {
    enabled = false
    if (overlayMesh && boundCtx?.scene) {
      boundCtx.scene.remove(overlayMesh)
      overlayMesh.geometry?.dispose?.()
      overlayMesh.material?.dispose?.()
    }
    simQuad?.geometry?.dispose?.()
    simMat?.dispose?.()
    rtA?.dispose?.()
    rtB?.dispose?.()
    overlayMesh = null
    simQuad = null
    simMat = null
    simScene = null
    simCam = null
    rtA = null
    rtB = null
    boundCtx = null
  }

  return {
    enable,
    addImpulse,
    update,
    disable,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
