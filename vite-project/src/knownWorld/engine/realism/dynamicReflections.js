// Dynamic Reflections Module (C-03: FR-C-030 through FR-C-032)
// Purpose: Planar water reflections via Three.js Reflector (half-res high/ultra, off medium/low)
// plus dynamic CubeCamera reflection probe (4 Hz on medium, motion-gated on ultra) with
// seamless PMREM sky environment fallback when disabled (FR-C-032).
// Tier: ultra (planar + cube), high (planar), medium (cube 4 Hz), low (off).
// Dependencies: three, three/examples/jsm/objects/Reflector.js.

import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { WORLD_WIDTH, WORLD_DEPTH } from '../../data/knownWorldGeography'

export function createDynamicReflectionsSystem() {
  let reflector = null
  let cubeRT = null
  let cubeCam = null
  let activeTier = 'low'
  let enabled = false
  let boundCtx = null
  let lastCubeRefreshSec = -10
  const lastCamPos = new THREE.Vector3()
  let prevEnvMap = null

  function enable(ctx, tier = 'high') {
    disable()
    if (tier === 'low' || !ctx?.scene || !ctx?.renderer) return
    boundCtx = ctx
    activeTier = tier
    enabled = true

    try {
      const size = new THREE.Vector2()
      ctx.renderer.getSize(size)
      const scale = tier === 'ultra' || tier === 'high' ? 0.5 : 0.25

      // FR-C-030: Planar Reflector at y = 0.09 (subtle blended sheen over ocean plane)
      if (tier === 'ultra' || tier === 'high') {
        const geo = new THREE.PlaneGeometry(WORLD_WIDTH * 1.05, WORLD_DEPTH * 1.05)
        reflector = new Reflector(geo, {
          clipBias: 0.004,
          textureWidth: Math.max(128, Math.round(size.x * scale)),
          textureHeight: Math.max(128, Math.round(size.y * scale)),
          color: 0x3b6078,
        })
        reflector.rotation.x = -Math.PI / 2
        reflector.position.y = 0.075
        reflector.material.transparent = true
        reflector.material.opacity = 0.22
        reflector.material.depthWrite = false
        reflector.renderOrder = 1
        reflector.name = 'realism-planar-reflector'
        ctx.scene.add(reflector)
      }

      // FR-C-031: Dynamic CubeCamera probe for metallic objects (medium 4 Hz / ultra motion-gated)
      if (tier === 'ultra' || tier === 'medium') {
        const cubeSize = tier === 'ultra' ? 256 : 128
        cubeRT = new THREE.WebGLCubeRenderTarget(cubeSize, {
          generateMipmaps: true,
          minFilter: THREE.LinearMipmapLinearFilter,
          type: THREE.HalfFloatType,
        })
        cubeCam = new THREE.CubeCamera(0.5, 420, cubeRT)
        cubeCam.position.set(0, 12, 0)
        ctx.scene.add(cubeCam)
        prevEnvMap = ctx.scene.environment
      }
    } catch (err) {
      console.warn('[realism] DynamicReflections setup failed, retaining PMREM sky fallback:', err)
      disable()
    }
  }

  function update(timeSec, focusPos) {
    if (!enabled || !boundCtx || !cubeCam || !cubeRT) return
    const { renderer, scene, camera } = boundCtx

    try {
      const movedEnough = camera.position.distanceTo(lastCamPos) > 2.0
      const intervalElapsed = timeSec - lastCubeRefreshSec >= 0.25 // 4 Hz on medium
      const shouldUpdate =
        (activeTier === 'ultra' && movedEnough) ||
        (activeTier === 'medium' && intervalElapsed)

      if (shouldUpdate) {
        lastCubeRefreshSec = timeSec
        lastCamPos.copy(camera.position)
        if (focusPos) {
          cubeCam.position.set(focusPos.x, Math.max(4, (focusPos.y || 1) + 4), focusPos.z)
        }
        const prevRefVis = reflector ? reflector.visible : false
        if (reflector) reflector.visible = false
        cubeCam.update(renderer, scene)
        if (reflector) reflector.visible = prevRefVis
      }
    } catch (err) {
      console.warn('[realism] CubeCamera update warning:', err)
    }
  }

  function disable() {
    enabled = false
    if (reflector && boundCtx?.scene) {
      boundCtx.scene.remove(reflector)
      reflector.geometry?.dispose?.()
      reflector.material?.dispose?.()
      reflector.dispose?.()
    }
    reflector = null

    if (cubeCam && boundCtx?.scene) {
      boundCtx.scene.remove(cubeCam)
    }
    if (cubeRT) {
      cubeRT.dispose()
    }
    if (boundCtx?.scene && prevEnvMap && !boundCtx.scene.environment) {
      boundCtx.scene.environment = prevEnvMap // FR-C-032 PMREM fallback
    }
    cubeCam = null
    cubeRT = null
    boundCtx = null
  }

  return {
    enable,
    update,
    disable,
    getCubeEnvTexture: () => cubeRT?.texture || null,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
