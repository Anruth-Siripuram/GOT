// Per-Object Velocity-Buffer Motion Blur Module (C-11: FR-C-110 through FR-C-113)
// Purpose: Renders an RG velocity buffer ONLY for objects tagged `userData.movable = true`
// (armies, dragons, ships, carts — static terrain & castles write zero!) and blurs along
// velocity vectors (16 samples ultra, 8 samples high, clamped <= 2% screen width).
// Forcibly disabled whenever reducedMotion is true regardless of tier (FR-C-113).
// Tier: ultra (16 samples), high (8 samples), medium/low (off).
// Dependencies: three, three/examples/jsm/postprocessing/ShaderPass.js.

import * as THREE from 'three'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

const VELOCITY_VERT = `
  uniform mat4 uPrevViewProj;
  uniform mat4 uPrevModel;
  varying vec4 vCurrClip;
  varying vec4 vPrevClip;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vCurrClip = projectionMatrix * viewMatrix * worldPos;
    vPrevClip = uPrevViewProj * uPrevModel * vec4(position, 1.0);
    gl_Position = vCurrClip;
  }
`

const VELOCITY_FRAG = `
  varying vec4 vCurrClip;
  varying vec4 vPrevClip;
  void main() {
    vec2 currNdc = vCurrClip.xy / max(0.0001, vCurrClip.w);
    vec2 prevNdc = vPrevClip.xy / max(0.0001, vPrevClip.w);
    vec2 vel = (currNdc - prevNdc) * 0.5;
    gl_FragColor = vec4(vel * 0.5 + 0.5, 0.0, 1.0);
  }
`

function createBlurShader(samples) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      tVelocity: { value: null },
      uMaxBlur: { value: 0.02 }, // FR-C-111: clamped strictly to <= 2% of screen width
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
      uniform sampler2D tVelocity;
      uniform float uMaxBlur;
      varying vec2 vUv;

      void main() {
        vec2 rawVel = (texture2D(tVelocity, vUv).rg - 0.5) * 2.0;
        float speed = length(rawVel);
        if (speed < 0.0015) {
          gl_FragColor = texture2D(tDiffuse, vUv);
          return;
        }
        vec2 vel = normalize(rawVel) * min(speed, uMaxBlur);
        vec4 col = vec4(0.0);
        for (int i = 0; i < ${samples}; i++) {
          float t = (float(i) / ${(samples - 1).toFixed(1)}) - 0.5;
          col += texture2D(tDiffuse, clamp(vUv + vel * t, 0.001, 0.999));
        }
        gl_FragColor = col / ${samples.toFixed(1)};
      }
    `,
  }
}

export function createPerObjectMotionBlurSystem() {
  let velocityRT = null
  let blurPass = null
  let velMat = null
  let boundCtx = null
  let enabled = false
  let reducedMotion = false
  const prevViewProj = new THREE.Matrix4()
  const currViewProj = new THREE.Matrix4()
  const prevModels = new WeakMap()
  const clearColor = new THREE.Color(0.5, 0.5, 0.0)
  const savedClear = new THREE.Color()

  function enable(ctx, tier = 'high') {
    disable()
    if ((tier !== 'ultra' && tier !== 'high') || !ctx?.renderer) return
    boundCtx = ctx

    try {
      const size = new THREE.Vector2()
      ctx.renderer.getSize(size)
      velocityRT = new THREE.WebGLRenderTarget(
        Math.max(128, Math.round(size.x * 0.5)),
        Math.max(128, Math.round(size.y * 0.5)),
        {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
          type: THREE.UnsignedByteType,
        }
      )

      velMat = new THREE.ShaderMaterial({
        uniforms: {
          uPrevViewProj: { value: new THREE.Matrix4() },
          uPrevModel: { value: new THREE.Matrix4() },
        },
        vertexShader: VELOCITY_VERT,
        fragmentShader: VELOCITY_FRAG,
      })

      const samples = tier === 'ultra' ? 16 : 8 // FR-C-111
      blurPass = new ShaderPass(createBlurShader(samples))
      blurPass.uniforms.tVelocity.value = velocityRT.texture
      blurPass.enabled = !reducedMotion
      enabled = true
    } catch (err) {
      console.warn('[realism] MotionBlur init failed:', err)
      disable()
    }
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag)
    if (blurPass) {
      blurPass.enabled = enabled && !reducedMotion
    }
  }

  function resize(w, h) {
    if (!velocityRT) return
    velocityRT.setSize(Math.max(128, Math.round(w * 0.5)), Math.max(128, Math.round(h * 0.5)))
  }

  // Render velocity pass ONLY for objects tagged `userData.movable = true` (FR-C-112)
  function updateVelocityPass() {
    if (!enabled || reducedMotion || !boundCtx || !velocityRT || !blurPass) return
    const { renderer, scene, camera } = boundCtx

    try {
      currViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      if (prevViewProj.elements[15] === 0) {
        prevViewProj.copy(currViewProj)
      }

      // Collect movable objects; hide non-movable terrain/buildings so static geometry writes 0 velocity!
      const movableMeshes = []
      const hiddenStatic = []
      scene.traverse((obj) => {
        if (!obj.isMesh || !obj.visible) return
        if (obj.userData?.movable) {
          movableMeshes.push(obj)
        } else {
          hiddenStatic.push(obj)
        }
      })

      if (movableMeshes.length === 0) {
        blurPass.enabled = false
        prevViewProj.copy(currViewProj)
        return
      }

      blurPass.enabled = true
      for (const s of hiddenStatic) s.visible = false

      const prevTarget = renderer.getRenderTarget()
      renderer.getClearColor(savedClear)
      const savedAlpha = renderer.getClearAlpha()

      renderer.setRenderTarget(velocityRT)
      renderer.setClearColor(clearColor, 1)
      renderer.clear()

      velMat.uniforms.uPrevViewProj.value.copy(prevViewProj)
      for (const m of movableMeshes) {
        const pm = prevModels.get(m) || m.matrixWorld.clone()
        velMat.uniforms.uPrevModel.value.copy(pm)
        const origMat = m.material
        m.material = velMat
        renderer.render(m, camera)
        m.material = origMat
        prevModels.set(m, m.matrixWorld.clone())
      }

      renderer.setRenderTarget(prevTarget)
      renderer.setClearColor(savedClear, savedAlpha)
      for (const s of hiddenStatic) s.visible = true

      prevViewProj.copy(currViewProj)
    } catch (err) {
      console.warn('[realism] MotionBlur velocity pass warning:', err)
      if (blurPass) blurPass.enabled = false
    }
  }

  function disable() {
    enabled = false
    velocityRT?.dispose?.()
    velMat?.dispose?.()
    blurPass?.dispose?.()
    velocityRT = null
    velMat = null
    blurPass = null
    boundCtx = null
  }

  return {
    enable,
    setReducedMotion,
    resize,
    updateVelocityPass,
    disable,
    getPass: () => blurPass,
    isEnabled: () => enabled && !reducedMotion,
    dispose: disable,
  }
}
