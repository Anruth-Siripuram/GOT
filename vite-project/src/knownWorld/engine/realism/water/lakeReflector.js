// Planar Lake Reflection System using Three.js Reflector (RS-07-01 to RS-07-06)
// Mirrors mountains and sky onto WORLD_LAKES, frustum-culled & close-band gated (< 90),
// excludes itself from its own reflection pass (AC-07-c), and supports ripple distortion!

import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { WORLD_LAKES, lonLatToXZ } from '../../../data/knownWorldGeography.js'

export function createLakeReflectorSystem({ worldGroup, realismContext, sampleLakeWaterY }) {
  const group = new THREE.Group()
  group.name = 'realism-lake-reflectors'
  worldGroup.add(group)

  const lakes = []
  const disposables = []
  const frustum = new THREE.Frustum()
  const projScreenMatrix = new THREE.Matrix4()
  const testSphere = new THREE.Sphere()
  let frameCounter = 0

  function buildLakes(width = 1024, height = 768) {
    disposeMeshes()
    const cfg = realismContext.getParams().reflections
    const texW = Math.max(128, Math.floor(width * cfg.resScale))
    const texH = Math.max(128, Math.floor(height * cfg.resScale))

    for (const lake of WORLD_LAKES || []) {
      const xz = lonLatToXZ(lake.lon, lake.lat)
      const waterY = typeof sampleLakeWaterY === 'function' ? sampleLakeWaterY(lake) : 0.24
      const geo = new THREE.CircleGeometry(lake.radius, 36)
      geo.rotateX(-Math.PI / 2)
      disposables.push(geo)

      let mesh
      let isReflector = false

      if (cfg.enabled) {
        const reflector = new Reflector(geo, {
          clipBias: 0.003,
          textureWidth: texW,
          textureHeight: texH,
          color: 0x3b6078,
          multisample: 0,
        })
        reflector.position.set(xz.x, waterY, xz.z)
        reflector.renderOrder = 2
        // Wrap Reflector's onBeforeRender to respect zoom band, frustum, every-other-frame & self-exclusion
        const origBeforeRender = reflector.onBeforeRender
        reflector.onBeforeRender = function guardedBeforeRender(renderer, scene, camera, geometry, material, renderGroup) {
          if (!reflector.userData._allowReflect) return
          origBeforeRender.call(this, renderer, scene, camera, geometry, material, renderGroup)
        }
        reflector.userData._allowReflect = false
        mesh = reflector
        isReflector = true
      } else {
        // Low-tier fallback (RS-07 fallback): crisp glossy sky-reflected water surface using scene PMREM
        const fallbackMat = new THREE.MeshStandardMaterial({
          color: '#1b4a66',
          roughness: 0.14,
          metalness: 0.42,
          transparent: true,
          opacity: 0.9,
        })
        disposables.push(fallbackMat)
        mesh = new THREE.Mesh(geo, fallbackMat)
        mesh.position.set(xz.x, waterY, xz.z)
        mesh.receiveShadow = true
      }

      group.add(mesh)
      lakes.push({
        lake,
        x: xz.x,
        z: xz.z,
        radius: lake.radius,
        mesh,
        isReflector,
        inFrustum: false,
      })
    }
  }

  function disposeMeshes() {
    for (const item of lakes) {
      group.remove(item.mesh)
      if (item.isReflector) {
        item.mesh.dispose?.()
      }
    }
    lakes.length = 0
    for (const d of disposables) d.dispose?.()
    disposables.length = 0
  }

  const _baseColor = new THREE.Color(0x1b4a66)
  const _reflectColor = new THREE.Color(0x3b6078)
  const _tmpCol = new THREE.Color()

  // Returns whether ANY lake is currently visible in camera frustum (shared with rippleSim per RS-X7-04!)
  function update(camera, camDistance, dispScale = 1.0, dt = 0.016) {
    frameCounter += 1
    const cfg = realismContext.getParams().reflections
    const withinRange = cfg.enabled && camDistance < cfg.maxDistance
    let anyVisible = false

    if (camera) {
      projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(projScreenMatrix)
    }

    let nearestIdx = -1
    let nearestDistSq = Infinity
    for (let i = 0; i < lakes.length; i++) {
      const item = lakes[i]
      if (item.yNorm === undefined) {
        item.yNorm = typeof sampleLakeWaterY === 'function' ? sampleLakeWaterY(item.lake, 1.0) : 0.24
      }
      item.mesh.position.y = Math.max(0.18, item.yNorm * dispScale)
      testSphere.center.set(item.x, item.mesh.position.y, item.z)
      testSphere.radius = item.radius * 1.25
      item.inFrustum = camera ? frustum.intersectsSphere(testSphere) : true
      if (item.inFrustum && camDistance < cfg.maxDistance) {
        anyVisible = true
        if (camera) {
          const dSq = camera.position.distanceToSquared(testSphere.center)
          if (dSq < nearestDistSq) {
            nearestDistSq = dSq
            nearestIdx = i
          }
        } else if (nearestIdx === -1) {
          nearestIdx = i
        }
      }
    }

    for (let i = 0; i < lakes.length; i++) {
      const item = lakes[i]
      if (item.isReflector) {
        // Gate active mirror pass to the single nearest visible lake on medium/iGPU to guarantee smooth frame times
        const singleLakeOk = !cfg.everyOtherFrame || i === nearestIdx
        const active = Boolean(withinRange && item.inFrustum && singleLakeOk)
        // TR-08: Smooth 0.8s reflection strength ramp when reflector activates
        item.reflectFade = (item.reflectFade ?? 0) + ((active ? 1 : 0) - (item.reflectFade ?? 0)) * Math.min(1, dt / 0.8)
        if (item.mesh.material?.uniforms?.color?.value) {
          _tmpCol.copy(_baseColor).lerp(_reflectColor, item.reflectFade)
          item.mesh.material.uniforms.color.value.copy(_tmpCol)
        }
        const frameGate = !cfg.everyOtherFrame || frameCounter % 2 === 0
        item.mesh.userData._allowReflect = Boolean(active && frameGate)
      }
    }
    return anyVisible
  }

  function warmReflect(renderer, scene, camera) {
    for (let i = 0; i < lakes.length; i++) {
      const item = lakes[i]
      if (item.isReflector && typeof item.mesh.onBeforeRender === 'function') {
        item.mesh.userData._allowReflect = true
        try {
          item.mesh.onBeforeRender(renderer, scene, camera, item.mesh.geometry, item.mesh.material, null)
        } catch {
          // ignore
        }
        item.mesh.userData._allowReflect = false
        break
      }
    }
  }

  function getNearestVisibleLake() {
    return lakes.find((l) => l.inFrustum) || lakes[0] || null
  }

  function dispose() {
    disposeMeshes()
    worldGroup.remove(group)
  }

  function setPrewarm(active) {
    for (let i = 0; i < lakes.length; i++) {
      const item = lakes[i]
      if (item.isReflector) {
        item.mesh.userData._allowReflect = Boolean(active)
      }
    }
  }

  return {
    buildLakes,
    update,
    setPrewarm,
    warmReflect,
    getNearestVisibleLake,
    getLakes: () => lakes,
    dispose,
  }
}
