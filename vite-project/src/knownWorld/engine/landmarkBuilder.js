// Hierarchical Multi-Level LOD & Frustum-Culled 3D Landmark Orchestrator
// Implements true Parent-Child Geographical Clusters:
// - Top-level cities/castles (`parentId === null`) render ONE unified 3D footprint scaled by `cityScale`,
//   with GOT opening-sequence clockwork gear bases, mechanical unfolding, Dusk/Night windows & LRU pruning.
// - Nested city landmarks/districts (`parentId !== null`) attach directly inside their parent city's
//   world footprint at `localPosition * parentScale`, exposing precision close-zoom clickable hitboxes
//   and subtle architectural highlight beacons without ever duplicating world-level cities.

import * as THREE from 'three'
import gsap from 'gsap'
import { sampleCastleTerraceY, sampleSurfaceY } from './heightmapGenerator.js'
import { createArchitecturalMaterials } from './terrainMaterials.js'
import { buildWesterosArchitecture } from './architecture/westerosLandmarks.js'
import { buildEssosArchitecture } from './architecture/essosLandmarks.js'
import {
  computeMultiScaleLandmarkProfile,
  getLocationScaleTier,
  resolveRegionForLocation,
} from './multiScaleClusterer.js'

function buildArchitectureForLocation(loc, materials, extraMaterials, eraState = null) {
  const westeros = buildWesterosArchitecture(loc, materials, extraMaterials, eraState)
  if (westeros) return westeros
  return buildEssosArchitecture(loc, materials, eraState)
}

export function createPlanarLandmarksLayer(
  worldGroup,
  locations,
  quality = 'high',
  budgets = null,
  realismContext = null,
  glowRegistry = null
) {
  const matLib = createArchitecturalMaterials(quality, realismContext, glowRegistry)
  const materials = matLib.materials
  void budgets
  const extraMaterials = []
  const landmarksGroup = new THREE.Group()
  worldGroup.add(landmarksGroup)

  const pinGeo = new THREE.OctahedronGeometry(0.42, 0)
  const ringGeo = new THREE.RingGeometry(0.55, 0.76, 24)
  ringGeo.rotateX(-Math.PI / 2)
  const childRingGeo = new THREE.RingGeometry(0.28, 0.42, 20)
  childRingGeo.rotateX(-Math.PI / 2)
  const hitGeo = new THREE.SphereGeometry(2.3, 10, 8)
  const childHitGeo = new THREE.SphereGeometry(0.62, 8, 6)
  const hitMat = new THREE.MeshBasicMaterial({ visible: false })

  const records = []
  const topRecords = []
  const childRecords = []
  const recordsById = new Map()
  const pickMeshes = []
  const childPickMeshes = []
  const disposables = [pinGeo, ringGeo, childRingGeo, hitGeo, childHitGeo, hitMat]

  // Subtle warm citadel accent + soft camera-side sculptural fill light (calibrated so sunlit monuments never clip white)
  const heroLight = new THREE.PointLight('#f5c478', 0, 18, 1.5)
  heroLight.position.set(0, 3, 0)
  const inspectFillLight = new THREE.PointLight('#d8e6f4', 0, 22, 1.45)
  inspectFillLight.position.set(0, 4, 4)
  landmarksGroup.add(heroLight, inspectFillLight)
  let currentLightingMode = 'day'
  let currentViewMode = 'explore' // 'normal' | 'explore' | 'architectural' | 'atlas'
  let ambientScale = 1.0
  let atmosphereScale = 1.0
  let bloomScale = 0.75
  const eraArchStates = new Map() // locId -> 'pristine' | 'cataclysm' | 'ruined' | 'outpost' | null
  let historicalWorldMask = null // null = Original Exploration Map (untouched!); non-null = Historical Timelapse Map!
  let focusedRegionId = null

  function setFocusedRegion(regionId) {
    focusedRegionId = regionId || null
  }

  function setHistoricalWorldMask(mask) {
    historicalWorldMask = mask || null
  }

  function isLocationVisibleInCurrentMap(locId) {
    if (!historicalWorldMask) return true
    const rec = recordsById.get(locId)
    if (!rec) return true
    const parentId = rec.isChild ? rec.parentRec.loc.id : rec.loc.id
    const parentMask = historicalWorldMask.structures?.[parentId]
    if (parentMask && !parentMask.visible) return false
    if (rec.isChild && parentId === 'kings-landing') {
      const subMap = {
        'red-keep': 'kl-red-keep',
        'great-sept-of-baelor': 'kl-great-sept',
        dragonpit: 'kl-dragonpit',
        'flea-bottom': 'kl-urban-expansion',
        'kings-landing-harbor': 'kl-settlement',
      }
      const subKey = subMap[locId]
      if (subKey && historicalWorldMask.klSubstructures?.[subKey] && !historicalWorldMask.klSubstructures[subKey].visible) {
        return false
      }
    }
    return true
  }

  // Cached translucent clones for non-destructive foreground anti-occlusion fading
  const ghostMatCache = new Map()
  function getGhostMaterial(origMat, opacity) {
    if (!origMat) return origMat
    const key = `${origMat.uuid}_${opacity}`
    let cached = ghostMatCache.get(key)
    if (!cached) {
      cached = origMat.clone()
      cached.transparent = true
      cached.opacity = opacity
      cached.depthWrite = false
      ghostMatCache.set(key, cached)
    }
    return cached
  }

  function applyPartOpacity(part, opacity) {
    const applyOne = (mesh) => {
      if (!mesh.isMesh) return
      if (!mesh.userData.origMat) mesh.userData.origMat = mesh.material
      if (opacity >= 0.99) {
        if (mesh.material !== mesh.userData.origMat) {
          mesh.material = mesh.userData.origMat
        }
      } else {
        const ghost = getGhostMaterial(mesh.userData.origMat, opacity)
        if (mesh.material !== ghost) mesh.material = ghost
      }
    }
    if (part.isMesh) applyOne(part)
    else if (part.isGroup) part.traverse(applyOne)
  }

  function setViewMode(mode) {
    if (['normal', 'explore', 'architectural', 'atlas'].includes(mode)) {
      currentViewMode = mode
    }
  }

  // Pass 1: Build Top-Level Geographical Anchors
  for (const loc of locations) {
    if (loc.parentId) continue
    const wp = loc.worldPosition
    const anchor = new THREE.Group()
    anchor.position.set(wp.x, 0.2, wp.z)
    anchor.userData.locationId = loc.id

    const hitMesh = new THREE.Mesh(hitGeo, hitMat)
    hitMesh.position.y = 0.85
    hitMesh.userData.locationId = loc.id
    anchor.add(hitMesh)
    pickMeshes.push(hitMesh)

    const pinMat = new THREE.MeshStandardMaterial({
      color: loc.secret ? '#c47b3b' : '#c9a84c',
      emissive: loc.secret ? '#592910' : '#4a3610',
      emissiveIntensity: 0.5,
      roughness: 0.36,
      metalness: 0.68,
      transparent: true,
      opacity: loc.secret ? 0.28 : 0.88,
    })
    const pinMesh = new THREE.Mesh(pinGeo, pinMat)
    pinMesh.position.y = 0.78
    anchor.add(pinMesh)

    const ringMat = new THREE.MeshBasicMaterial({
      color: loc.secret ? '#e08b46' : '#e6c56f',
      transparent: true,
      opacity: loc.secret ? 0.2 : 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.position.y = 0.14
    anchor.add(ringMesh)
    disposables.push(pinMat, ringMat)

    landmarksGroup.add(anchor)
    const baseScale = loc.cityScale || 1.0
    const rec = {
      loc,
      isChild: false,
      parentRec: null,
      x: wp.x,
      z: wp.z,
      baseScale,
      anchor,
      pinMesh,
      pinMat,
      ringMesh,
      ringMat,
      structureGroup: null,
      lastUsedAt: 0,
      animState: { progress: 0 },
      gsapTween: null,
      worldPos: new THREE.Vector3(wp.x, 0.2, wp.z),
      boundSphere: new THREE.Sphere(new THREE.Vector3(wp.x, 0.8, wp.z), 4.8 * baseScale),
    }
    records.push(rec)
    topRecords.push(rec)
    recordsById.set(loc.id, rec)
  }

  // Pass 2: Attach Nested Child Landmarks Directly Inside Their Parent City's World Footprint
  for (const loc of locations) {
    if (!loc.parentId) continue
    const parentRec = recordsById.get(loc.parentId)
    if (!parentRec) continue

    const local = loc.localPosition || { x: 0, y: 0.4, z: 0 }
    const anchor = new THREE.Group()
    anchor.userData.locationId = loc.id
    anchor.userData.parentId = loc.parentId

    const hitMesh = new THREE.Mesh(childHitGeo, hitMat)
    hitMesh.position.y = 0.25
    hitMesh.userData.locationId = loc.id
    hitMesh.userData.isChild = true
    anchor.add(hitMesh)
    childPickMeshes.push(hitMesh)

    const ringMat = new THREE.MeshBasicMaterial({
      color: '#f2d072',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const ringMesh = new THREE.Mesh(childRingGeo, ringMat)
    ringMesh.position.y = 0.08
    anchor.add(ringMesh)
    disposables.push(ringMat)

    landmarksGroup.add(anchor)
    const wp = loc.worldPosition
    const rec = {
      loc,
      isChild: true,
      parentRec,
      local,
      x: wp.x,
      z: wp.z,
      anchor,
      pinMesh: null,
      pinMat: null,
      ringMesh,
      ringMat,
      structureGroup: null,
      animState: parentRec.animState,
      worldPos: new THREE.Vector3(wp.x, 0.5, wp.z),
      boundSphere: parentRec.boundSphere,
    }
    records.push(rec)
    childRecords.push(rec)
    recordsById.set(loc.id, rec)
  }

  function unloadStructure(rec) {
    if (rec.isChild || !rec.structureGroup) return
    rec.anchor.remove(rec.structureGroup)
    rec.structureGroup.traverse((child) => {
      if (child.isMesh && child.geometry) child.geometry.dispose()
    })
    rec.structureGroup = null
    rec.animState.progress = 0
  }

  const tmpBox = new THREE.Box3()
  const tmpChildBox = new THREE.Box3()

  function computeMeshLocalBox(mesh, outBox, parentMatrix = null) {
    if (!mesh.geometry) return false
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    if (!mesh.geometry.boundingBox) return false
    outBox.copy(mesh.geometry.boundingBox)
    const mat = new THREE.Matrix4().compose(
      new THREE.Vector3(mesh.position.x, mesh.userData.baseY ?? mesh.position.y, mesh.position.z),
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(mesh.userData.baseRotX ?? mesh.rotation.x, mesh.userData.baseRotY ?? mesh.rotation.y, mesh.rotation.z || 0)
      ),
      mesh.scale.clone()
    )
    if (parentMatrix) mat.premultiply(parentMatrix)
    outBox.applyMatrix4(mat)
    return true
  }

  function forEachArchMesh(structureGroup, cb) {
    for (const part of structureGroup.children) {
      if (part.userData.isSmoke || part.userData.isGear || part.userData.isTorch) continue
      if (part.isMesh) {
        cb(part, null)
      } else if (part.isGroup) {
        const gMat = new THREE.Matrix4().compose(
          new THREE.Vector3(part.position.x, part.userData.baseY ?? part.position.y, part.position.z),
          new THREE.Quaternion().setFromEuler(
            new THREE.Euler(part.userData.baseRotX ?? part.rotation.x, part.userData.baseRotY ?? part.rotation.y, part.rotation.z || 0)
          ),
          new THREE.Vector3(1, 1, 1)
        )
        part.traverse((sub) => {
          if (!sub.isMesh || sub.userData.isSmoke || sub.userData.isGear || sub.userData.isTorch) return
          cb(sub, gMat)
        })
      }
    }
  }

  function computeArchitectureBounds(structureGroup) {
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    let minZ = Infinity
    let maxZ = -Infinity
    let count = 0

    forEachArchMesh(structureGroup, (part, gMat) => {
      if (!computeMeshLocalBox(part, tmpBox, gMat)) return
      if (tmpBox.max.y < 0.08) return
      const clampedMinY = Math.max(0.04, tmpBox.min.y)
      if (tmpBox.min.x < minX) minX = tmpBox.min.x
      if (tmpBox.max.x > maxX) maxX = tmpBox.max.x
      if (clampedMinY < minY) minY = clampedMinY
      if (tmpBox.max.y > maxY) maxY = tmpBox.max.y
      if (tmpBox.min.z < minZ) minZ = tmpBox.min.z
      if (tmpBox.max.z > maxZ) maxZ = tmpBox.max.z
      count += 1
    })

    if (count === 0) {
      return {
        centerX: 0,
        centerZ: 0,
        minY: 0.1,
        maxY: 1.0,
        focusY: 0.55,
        width: 1.4,
        height: 0.9,
        depth: 1.4,
        radius: 0.95,
      }
    }

    const width = Math.max(0.6, maxX - minX)
    const depth = Math.max(0.6, maxZ - minZ)
    const height = Math.max(0.45, maxY - minY)
    return {
      centerX: (minX + maxX) * 0.5,
      centerZ: (minZ + maxZ) * 0.5,
      minY,
      maxY,
      focusY: minY + height * 0.48,
      width,
      height,
      depth,
      radius: Math.max(0.65, Math.hypot(width * 0.5, depth * 0.5)),
    }
  }

  function computeChildLocalBounds(parentGroup, childRec) {
    const lx = childRec.local.x
    const lz = childRec.local.z
    const isMonumentalArch =
      childRec.loc.id === 'horse-gate' ||
      childRec.loc.id === 'titan-of-braavos' ||
      childRec.loc.id === 'womb-of-the-world'
    const isDistrict =
      childRec.loc.featureType === 'district' || childRec.loc.featureType === 'town'
    const zoneR = isMonumentalArch ? 1.55 : isDistrict ? 0.92 : 0.72

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    let minZ = Infinity
    let maxZ = -Infinity
    let count = 0

    forEachArchMesh(parentGroup, (part, gMat) => {
      if (!computeMeshLocalBox(part, tmpChildBox, gMat)) return
      if (tmpChildBox.max.y < 0.08) return

      const partW = tmpChildBox.max.x - tmpChildBox.min.x
      const partD = tmpChildBox.max.z - tmpChildBox.min.z
      // Skip city-wide plinths, ground discs & full perimeter slabs so we bound only this child's buildings
      if (partW > 2.35 || partD > 2.35) return

      const cx = (tmpChildBox.min.x + tmpChildBox.max.x) * 0.5
      const cz = (tmpChildBox.min.z + tmpChildBox.max.z) * 0.5
      if (Math.hypot(cx - lx, cz - lz) > zoneR) return

      const clampedMinY = Math.max(0.06, tmpChildBox.min.y)
      if (tmpChildBox.min.x < minX) minX = tmpChildBox.min.x
      if (tmpChildBox.max.x > maxX) maxX = tmpChildBox.max.x
      if (clampedMinY < minY) minY = clampedMinY
      if (tmpChildBox.max.y > maxY) maxY = tmpChildBox.max.y
      if (tmpChildBox.min.z < minZ) minZ = tmpChildBox.min.z
      if (tmpChildBox.max.z > maxZ) maxZ = tmpChildBox.max.z
      count += 1
    })

    if (count === 0) {
      const fallbackH = Math.max(0.45, (childRec.local.y || 0.5) * 1.15)
      return {
        centerX: lx,
        centerZ: lz,
        minY: 0.14,
        maxY: 0.14 + fallbackH,
        focusY: 0.14 + fallbackH * 0.5,
        width: 0.72,
        height: fallbackH,
        depth: 0.72,
        radius: 0.55,
      }
    }

    const width = Math.max(0.45, maxX - minX)
    const depth = Math.max(0.45, maxZ - minZ)
    const height = Math.max(0.4, maxY - minY)
    return {
      // Anchor X/Z gently blended with the child's canonical local position so district framing stays centered
      centerX: (minX + maxX) * 0.5 * 0.75 + lx * 0.25,
      centerZ: (minZ + maxZ) * 0.5 * 0.75 + lz * 0.25,
      minY,
      maxY,
      focusY: minY + height * 0.5,
      width,
      height,
      depth,
      radius: Math.max(0.5, Math.hypot(width * 0.5, depth * 0.5)),
    }
  }

  // High-performance static geometry batcher: merges repeated architectural detail meshes
  // (merlons, buttresses, window frames, dome ribs, bridge piers/railings, townhouses) sharing
  // the same material, LOD tier, historical lifecycle group, shadow flag & emergence wave into
  // single GPU buffers — slashing draw calls 8x-15x while keeping 100% of procedural 3D detail!
  function mergeStaticLandmarkParts(structureGroup, hasChildren = false) {
    const buckets = new Map()
    const toRemove = []

    for (let i = 0; i < structureGroup.children.length; i++) {
      const child = structureGroup.children[i]
      if (!child.isMesh || !child.geometry || !child.material || Array.isArray(child.material)) continue
      const ud = child.userData || {}
      // Keep animated & interactive parts independent so rotation/elevation/flicker stays intact
      if (ud.isGear || ud.isSmoke || ud.isBanner || ud.isTorch || ud.isDrawbridge || ud.isElevator || ud.isBeaconBeam) {
        continue
      }
      const wave = Math.min(3, Math.max(0, Math.round((ud.stage || 0) * 3.5)))
      const quad = hasChildren ? `_${Math.round(child.position.x * 0.9)}_${Math.round(child.position.z * 0.9)}` : ''
      const key = `${child.material.uuid}|${ud.detailLevel || 'core'}|${ud.histStructureId || ''}|${child.castShadow ? 1 : 0}|${wave}${quad}`
      let list = buckets.get(key)
      if (!list) {
        list = {
          material: child.material,
          detailLevel: ud.detailLevel || 'core',
          histStructureId: ud.histStructureId || null,
          castShadow: Boolean(child.castShadow),
          receiveShadow: Boolean(child.receiveShadow),
          stage: wave / 3.5,
          meshes: [],
        }
        buckets.set(key, list)
      }
      list.meshes.push(child)
    }

    const tmpMat4 = new THREE.Matrix4()
    const tmpNormalMat = new THREE.Matrix3()
    const tmpVec = new THREE.Vector3()
    const tmpNorm = new THREE.Vector3()

    for (const bucket of buckets.values()) {
      if (bucket.meshes.length < 2) continue

      let totalVerts = 0
      const prepared = []
      for (let i = 0; i < bucket.meshes.length; i++) {
        const mesh = bucket.meshes[i]
        const srcGeo = mesh.geometry
        const nonIdx = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo
        const pos = nonIdx.attributes.position
        if (!pos) continue
        if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals()
        totalVerts += pos.count
        prepared.push({ mesh, geo: nonIdx, ownsGeo: nonIdx !== srcGeo })
      }
      if (totalVerts === 0 || prepared.length < 2) continue

      const outPos = new Float32Array(totalVerts * 3)
      const outNorm = new Float32Array(totalVerts * 3)
      const outUv = new Float32Array(totalVerts * 2)
      let vOff = 0

      for (let i = 0; i < prepared.length; i++) {
        const { mesh, geo, ownsGeo } = prepared[i]
        mesh.updateMatrix()
        tmpMat4.copy(mesh.matrix)
        tmpNormalMat.getNormalMatrix(tmpMat4)

        const pos = geo.attributes.position
        const norm = geo.attributes.normal
        const uv = geo.attributes.uv
        for (let v = 0; v < pos.count; v++) {
          tmpVec.fromBufferAttribute(pos, v).applyMatrix4(tmpMat4)
          const p3 = (vOff + v) * 3
          outPos[p3] = tmpVec.x
          outPos[p3 + 1] = tmpVec.y
          outPos[p3 + 2] = tmpVec.z

          if (norm) {
            tmpNorm.fromBufferAttribute(norm, v).applyMatrix3(tmpNormalMat).normalize()
            outNorm[p3] = tmpNorm.x
            outNorm[p3 + 1] = tmpNorm.y
            outNorm[p3 + 2] = tmpNorm.z
          } else {
            outNorm[p3 + 1] = 1
          }

          const u2 = (vOff + v) * 2
          if (uv) {
            outUv[u2] = uv.getX(v)
            outUv[u2 + 1] = uv.getY(v)
          }
        }
        vOff += pos.count
        if (ownsGeo) geo.dispose()
        toRemove.push(mesh)
      }

      const mergedGeo = new THREE.BufferGeometry()
      mergedGeo.setAttribute('position', new THREE.BufferAttribute(outPos, 3))
      mergedGeo.setAttribute('normal', new THREE.BufferAttribute(outNorm, 3))
      mergedGeo.setAttribute('uv', new THREE.BufferAttribute(outUv, 2))
      mergedGeo.computeBoundingSphere()

      const batched = new THREE.Mesh(mergedGeo, bucket.material)
      batched.castShadow = bucket.castShadow
      batched.receiveShadow = bucket.receiveShadow
      batched.userData.baseY = 0
      batched.userData.baseRotX = 0
      batched.userData.baseRotY = 0
      batched.userData.stage = bucket.stage
      batched.userData.detailLevel = bucket.detailLevel
      if (bucket.histStructureId) batched.userData.histStructureId = bucket.histStructureId
      structureGroup.add(batched)
    }

    for (let i = 0; i < toRemove.length; i++) {
      const m = toRemove[i]
      structureGroup.remove(m)
      m.geometry?.dispose?.()
    }
  }

  function ensureBuilt(rec) {
    const targetRec = rec.isChild ? rec.parentRec : rec
    if (!targetRec) return null
    targetRec.lastUsedAt = performance.now()
    const desiredState = eraArchStates.get(targetRec.loc.id) || null
    if (targetRec.structureGroup && targetRec.builtEraState === desiredState) {
      return targetRec.structureGroup
    }
    const prevProgress = targetRec.structureGroup ? targetRec.animState.progress : 0
    if (targetRec.structureGroup) {
      unloadStructure(targetRec)
    }
    const built = buildArchitectureForLocation(targetRec.loc, materials, extraMaterials, desiredState)
    targetRec.archBounds = computeArchitectureBounds(built)

    // Precompute exact sub-cluster bounding boxes for every child inside this parent city BEFORE batching
    if (targetRec.loc.children?.length) {
      for (const cid of targetRec.loc.children) {
        const crec = recordsById.get(cid)
        if (crec) {
          crec.archBounds = computeChildLocalBounds(built, crec)
        }
      }
    }

    // Batch static architectural sub-meshes by material/LOD/wave to slash draw calls 8x-15x!
    mergeStaticLandmarkParts(built, Boolean(targetRec.loc.children?.length))

    built.visible = prevProgress > 0.012
    targetRec.anchor.add(built)
    targetRec.structureGroup = built
    targetRec.builtEraState = desiredState
    if (prevProgress > 0.012) {
      targetRec.animState.progress = prevProgress
    }
    return built
  }

  // Transform era-sensitive landmarks (Valyria, Harrenhal, Chroyane, Dragonstone) in place without reloading the map
  function setArchitecturalEraStates(stateMap = null) {
    const nextEntries = stateMap ? Object.entries(stateMap) : []
    const nextKeys = new Set(nextEntries.map(([k]) => k))
    const changedIds = new Set()

    for (const [k, oldVal] of eraArchStates.entries()) {
      if (!nextKeys.has(k)) {
        eraArchStates.delete(k)
        if (oldVal) changedIds.add(k)
      }
    }
    for (const [k, val] of nextEntries) {
      const normalized = val || null
      if ((eraArchStates.get(k) || null) !== normalized) {
        if (normalized) eraArchStates.set(k, normalized)
        else eraArchStates.delete(k)
        changedIds.add(k)
      }
    }

    for (const locId of changedIds) {
      const rec = recordsById.get(locId)
      if (rec && !rec.isChild && rec.structureGroup) {
        ensureBuilt(rec)
      }
    }
  }

  function predictDispScale(distance) {
    const raw = THREE.MathUtils.clamp((162 - distance) / 132, 0, 1)
    const eased = raw * raw * (3 - 2 * raw)
    return 0.65 + eased * 4.55
  }

  function computeSurfY(parentRec, dispScale) {
    return parentRec.loc.archetype === 'lake-landmark'
      ? Math.max(0.14, sampleSurfaceY(parentRec.loc.lat, parentRec.loc.lon, dispScale))
      : sampleCastleTerraceY(parentRec.loc.lat, parentRec.loc.lon, dispScale)
  }

  // Global Precise 3D Visual Focal Point & Framing Calculator for ANY Top-Level or Nested Landmark
  function getLandmarkFocusTarget(locId, options = {}) {
    const rec = recordsById.get(locId)
    if (!rec) return null

    const parentRec = rec.isChild ? rec.parentRec : rec
    ensureBuilt(parentRec)

    const bounds = rec.archBounds || parentRec.archBounds || {
      centerX: rec.isChild ? rec.local.x : 0,
      centerZ: rec.isChild ? rec.local.z : 0,
      minY: 0.14,
      maxY: 1.2,
      focusY: 0.65,
      width: 1.4,
      height: 1.0,
      depth: 1.4,
      radius: 0.95,
    }

    const closeExplore = options.closeExplore !== false
    const activeScale = parentRec.baseScale * 1.12
    const aspect = Math.max(0.45, options.aspect || 1.6)
    const vFovRad = THREE.MathUtils.degToRad(options.fov || 36)
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * aspect)

    const worldHeight = bounds.height * activeScale
    const worldRadius = bounds.radius * activeScale
    const isGeoLandmark = rec.loc.detailTier === 'geographical-landmark'

    let distance
    let tilt
    if (!closeExplore && !rec.isChild) {
      distance = isGeoLandmark ? 32 : Math.max(19, Math.min(28, worldRadius * 7.2))
      tilt = 0.56
    } else if (isGeoLandmark && !rec.isChild) {
      distance = 22
      tilt = 0.62
    } else {
      // Frame the full structure cleanly (~55-64% of viewport height/width) with generous HUD clearance
      const tanV = Math.tan(vFovRad * 0.5)
      const tanH = Math.tan(hFovRad * 0.5)
      const dVert = (worldHeight * 0.92 + worldRadius * 0.42) / tanV
      const dHoriz = (worldRadius * 1.42) / tanH
      const minD = rec.isChild ? 7.4 : 8.8
      const maxD = rec.isChild ? 13.8 : 17.5
      distance = THREE.MathUtils.clamp(Math.max(dVert, dHoriz, minD), minD, maxD)

      // Tall spires (Hightower, Eyrie, Red Keep) get a crisp 0.88-0.94 angle; wide cities get 0.78-0.84
      const tallness = worldHeight / Math.max(0.5, worldRadius)
      tilt = THREE.MathUtils.clamp(0.76 + tallness * 0.085, 0.76, 0.94)
    }

    const targetDispScale =
      typeof options.dispScale === 'number' ? options.dispScale : predictDispScale(distance)
    const surfY = computeSurfY(parentRec, targetDispScale)

    const worldX = parentRec.x + bounds.centerX * activeScale
    const worldZ = parentRec.z + bounds.centerZ * activeScale
    const worldY = surfY + bounds.focusY * activeScale
    const topY = surfY + bounds.maxY * activeScale

    return {
      x: worldX,
      y: worldY,
      z: worldZ,
      surfY,
      topY,
      worldHeight,
      worldRadius,
      distance,
      tilt,
      isChild: rec.isChild,
      parentId: parentRec.loc.id,
    }
  }

  function getLiveFocusPoint(locId, dispScale) {
    const rec = recordsById.get(locId)
    if (!rec) return null
    const parentRec = rec.isChild ? rec.parentRec : rec
    const pScale = parentRec.currentScale || parentRec.baseScale * 1.12
    const pProgress = Math.max(0.25, parentRec.animState.progress || 1)
    const surfY = computeSurfY(parentRec, dispScale)
    const bounds = rec.archBounds || parentRec.archBounds
    if (!bounds) {
      return {
        x: rec.x,
        y: surfY + (rec.isChild ? (rec.local.y || 0.5) * 0.55 * pScale : 0.65 * pScale),
        z: rec.z,
      }
    }
    return {
      x: parentRec.x + bounds.centerX * pScale,
      y: surfY + bounds.focusY * pScale * pProgress,
      z: parentRec.z + bounds.centerZ * pScale,
    }
  }

  function preloadLocation(locId) {
    const rec = recordsById.get(locId)
    if (rec) ensureBuilt(rec)
  }

  // RS-S-05 / RS-S-08: Prebuild every top-level landmark once at startup (kept hidden until approached)
  // so zero lazy geometry builds or lazy material shader compiles ever occur during pan, zoom or tour!
  function preloadAllLandmarks() {
    for (let i = 0; i < topRecords.length; i++) {
      ensureBuilt(topRecords[i])
    }
  }

  function setLightingMode(mode) {
    currentLightingMode = mode || 'day'
    matLib.setLightingMode(mode, bloomScale)
  }

  function setDisplaySettings(settings = {}) {
    if (typeof settings.ambient === 'number') {
      ambientScale = THREE.MathUtils.clamp(settings.ambient, 0.5, 1.6)
    }
    if (typeof settings.atmosphere === 'number') {
      atmosphereScale = THREE.MathUtils.clamp(settings.atmosphere, 0, 1.5)
      materials.smoke.opacity = 0.16 * atmosphereScale
    }
    if (typeof settings.bloom === 'number') {
      bloomScale = THREE.MathUtils.clamp(settings.bloom, 0, 1.5)
      matLib.setBloomScale(bloomScale)
    }
  }

  function triggerArchitecturalReveal(locId, reducedMotion = false) {
    const rawRec = recordsById.get(locId)
    if (!rawRec) return
    const rec = rawRec.isChild ? rawRec.parentRec : rawRec
    if (!rec) return
    ensureBuilt(rec)
    // If parent city is already risen when switching between internal child landmarks, keep it smooth & upright!
    if (rawRec.isChild && rec.animState.progress > 0.72) {
      rec.animState.progress = 1
      return
    }
    rec.gsapTween?.kill()
    if (reducedMotion) {
      rec.animState.progress = 1
      return
    }
    rec.animState.progress = Math.min(rec.animState.progress, 0.14)
    rec.gsapTween = gsap.to(rec.animState, {
      progress: 1,
      duration: 1.45,
      ease: 'power3.out',
      onComplete: () => {
        rec.gsapTween = null
      },
    })
  }

  const isIGpu = Boolean(realismContext?.isIntegratedGpu)
  const fineLodCutoff = quality === 'low' ? 24 : isIGpu ? 24 : quality === 'medium' ? 30 : 38
  const frustum = new THREE.Frustum()
  const projScreenMatrix = new THREE.Matrix4()
  let pruneAccum = 0

  const tmpPartCenter = new THREE.Vector3()
  const tmpCamToTarget = new THREE.Vector3()
  const tmpCamToTargetDir = new THREE.Vector3()
  const tmpCamToPart = new THREE.Vector3()
  const tmpToCam = new THREE.Vector3()
  const tmpRightDir = new THREE.Vector3()

  // RS-S-03: Precompute linear surface/terrace height norms, regional metadata & nearest-neighbor distance ONCE at init
  for (let i = 0; i < topRecords.length; i++) {
    const rec = topRecords[i]
    const loc = rec.loc
    rec.scaleTier = getLocationScaleTier(loc)
    const reg = resolveRegionForLocation(loc)
    rec.regionId = reg?.id || null
    rec.regionName = reg?.name || loc.region || ''

    let minNeighborDist = 99
    for (let j = 0; j < topRecords.length; j++) {
      if (i === j) continue
      const d = Math.hypot(rec.x - topRecords[j].x, rec.z - topRecords[j].z)
      if (d < minNeighborDist) minNeighborDist = d
    }
    rec.minNeighborDist = minNeighborDist

    if (loc.archetype === 'lake-landmark') {
      rec.yNorm = sampleSurfaceY(loc.lat, loc.lon, 1.0)
    } else {
      let maxNorm = sampleSurfaceY(loc.lat, loc.lon, 1.0)
      const rDeg = 0.85
      const offs = [
        [rDeg, 0], [-rDeg, 0], [0, rDeg], [0, -rDeg],
        [rDeg * 0.7, rDeg * 0.7], [-rDeg * 0.7, rDeg * 0.7],
        [rDeg * 0.7, -rDeg * 0.7], [-rDeg * 0.7, -rDeg * 0.7],
      ]
      for (let k = 0; k < offs.length; k++) {
        const yn = sampleSurfaceY(loc.lat + offs[k][0], loc.lon + offs[k][1], 1.0)
        if (yn > maxNorm) maxNorm = yn
      }
      rec.yNorm = maxNorm
    }
  }

  // Structure-aware camera clearance helper: prevents camera clipping into tall castles/pyramids at Level 5 Close Inspection!
  function sampleStructureClearanceY(camX, camZ) {
    let maxY = 0
    for (let i = 0; i < topRecords.length; i++) {
      const rec = topRecords[i]
      if (!rec.structureGroup?.visible || rec.animState.progress < 0.25) continue
      const pScale = rec.currentScale || rec.baseScale || 1.0
      const bounds = rec.archBounds
      const rad = ((bounds?.radius || 1.1) * pScale) + 0.65
      const dx = camX - rec.worldPos.x
      const dz = camZ - rec.worldPos.z
      const dSq = dx * dx + dz * dz
      if (dSq >= rad * rad) continue
      const d = Math.sqrt(dSq)
      // Smooth envelope over the structure crown so orbiting close glides smoothly above walls/towers
      const innerT = THREE.MathUtils.clamp(1 - d / rad, 0, 1)
      const structTopY = rec.worldPos.y + ((bounds?.maxY || 1.1) * pScale * rec.animState.progress) * (0.45 + 0.55 * innerT)
      if (structTopY > maxY) maxY = structTopY
    }
    return maxY
  }

  function update(camera, dispScale, selectedId, discoveredIds, overlayMode, timeSec, reducedMotion, camDistance = 60) {
    pruneAccum += 1
    const cameraPos = camera.position
    projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projScreenMatrix)

    const selRec = selectedId ? recordsById.get(selectedId) : null
    const activeParentId = selRec ? (selRec.isChild ? selRec.parentRec.loc.id : selRec.loc.id) : null
    const selTargetPos = selRec ? selRec.worldPos : null
    if (selTargetPos) {
      tmpCamToTarget.subVectors(selTargetPos, cameraPos)
    }
    const camToTargetLen = selTargetPos ? Math.max(0.001, tmpCamToTarget.length()) : 1
    const camToTargetDir = selTargetPos ? tmpCamToTargetDir.copy(tmpCamToTarget).divideScalar(camToTargetLen) : null

    // 1. Update All Top-Level World Cities, Castles & Geographical Landmarks
    for (let i = 0; i < topRecords.length; i++) {
      const rec = topRecords[i]
      const { loc, anchor, pinMesh, pinMat, ringMesh, ringMat } = rec

      const rawY = rec.yNorm <= 0.051 ? 0.05 : rec.yNorm * dispScale
      const surfY =
        loc.archetype === 'lake-landmark'
          ? Math.max(0.14, rawY)
          : Math.max(rawY + 0.14, 0.28)
      anchor.position.set(rec.x, surfY, rec.z)
      rec.worldPos.set(rec.x, surfY, rec.z)
      rec.boundSphere.center.set(rec.x, surfY + 0.9, rec.z)

      const isClusterActive = loc.id === activeParentId
      const isDirectSelected = loc.id === selectedId
      const histState = historicalWorldMask?.structures?.[loc.id] || null
      // In Historical Timelapse Mode, hide NOT_YET_BUILT locations completely (pure natural terrain!)
      if (histState && !histState.visible) {
        if (rec.structureGroup) rec.structureGroup.visible = false
        pinMesh.visible = false
        ringMesh.visible = false
        continue
      }

      const inView = isClusterActive || frustum.intersectsSphere(rec.boundSphere)
      if (!inView) {
        if (rec.structureGroup) rec.structureGroup.visible = false
        pinMesh.visible = false
        ringMesh.visible = false
        continue
      }

      const dist = cameraPos.distanceTo(rec.worldPos)
      const isDiscovered = !loc.secret || discoveredIds.has(loc.id)
      const isInFocusedRegion = Boolean(focusedRegionId && rec.regionId === focusedRegionId)

      const msProfile = computeMultiScaleLandmarkProfile({
        loc,
        dist,
        camDistance,
        isClusterActive,
        isInFocusedRegion,
        minNeighborDist: rec.minNeighborDist,
        isIGpu,
      })

      const proximityTarget =
        msProfile.riseStart <= 0
          ? 0
          : THREE.MathUtils.clamp(
              (msProfile.riseStart - dist) / Math.max(1, msProfile.riseStart - msProfile.riseFull),
              0,
              1
            )

      if ((proximityTarget > 0.02 || isClusterActive) && !rec.structureGroup) {
        ensureBuilt(rec)
      }

      if (!rec.gsapTween) {
        const targetP = isClusterActive ? Math.max(proximityTarget, dist < 96 ? 0.95 : 0) : proximityTarget
        rec.animState.progress += (targetP - rec.animState.progress) * (reducedMotion ? 1 : 0.12)
      }

      // Scale construction emergence smoothly when a castle/city is actively UNDER_CONSTRUCTION!
      const constructionScale = histState ? Math.max(0.18, histState.constructionProgress ?? 1) : 1
      const p = rec.animState.progress * constructionScale
      const showFineDetails = isClusterActive ? dist <= fineLodCutoff + 12 : msProfile.showFineDetails && dist <= fineLodCutoff
      const activeScale = rec.baseScale * msProfile.scaleMul
      rec.currentScale = activeScale

      if (rec.structureGroup) {
        if (p > 0.012) {
          rec.lastUsedAt = performance.now()
          rec.structureGroup.visible = true
          rec.structureGroup.scale.set(activeScale, activeScale, activeScale)

          const parts = rec.structureGroup.children
          for (let c = 0; c < parts.length; c++) {
            const part = parts[c]
            const isFine = part.userData.detailLevel === 'fine'
            if (isFine && !showFineDetails) {
              part.visible = false
              continue
            }
            // In Architectural View or when Atmosphere is turned off, hide smoke plumes so stonework reads cleanly
            if ((currentViewMode === 'architectural' || atmosphereScale <= 0.05) && part.userData.isSmoke) {
              part.visible = false
              continue
            }

            // Independent Sub-Structure Lifecycle Masking (King's Landing: Aegonfort, Walls, Red Keep, Dragonpit, Sept!)
            const subId = part.userData.histStructureId
            let subConstructMul = 1.0
            if (subId) {
              if (!historicalWorldMask) {
                // Original Exploration Map: show full present-day King's Landing (hide ancient timber Aegonfort)
                if (subId === 'kl-aegonfort') {
                  part.visible = false
                  continue
                }
              } else {
                const subState = historicalWorldMask.klSubstructures?.[subId]
                if (subState) {
                  if (!subState.visible) {
                    part.visible = false
                    continue
                  }
                  if (subId === 'kl-great-sept' && (subState.state === 'DESTROYED' || subState.state === 'RUINED')) {
                    part.visible = false
                    continue
                  }
                  subConstructMul = Math.max(0.18, subState.constructionProgress ?? 1)
                }
              }
            }
            part.visible = true

            const stage = part.userData.stage || 0
            const effP = p * subConstructMul
            const localP = THREE.MathUtils.clamp((effP - stage * 0.44) / 0.56, 0.001, 1)
            const eased = localP * localP * (3 - 2 * localP)

            part.scale.set(0.35 + 0.65 * eased, eased, 0.35 + 0.65 * eased)
            let yPos = (part.userData.baseY || 0) * eased - (1 - eased) * 0.48

            let rotY = part.userData.baseRotY || 0
            if (part.userData.twist) {
              rotY += (1 - eased) * part.userData.twist
            }
            if (!reducedMotion && part.userData.isGear && part.userData.spinSpeed && localP > 0.45) {
              rotY += timeSec * part.userData.spinSpeed * (dist < 28 ? 1.35 : 0.75)
            }
            part.rotation.y = rotY

            if (part.userData.isDrawbridge) {
              part.rotation.x = (1 - eased) * -1.35
            }
            if (!reducedMotion && localP > 0.85) {
              if (part.userData.isBanner) {
                part.rotation.y = (part.userData.baseRotY || 0) + Math.sin(timeSec * 4.4 + c) * 0.24
              } else if (part.userData.isSmoke) {
                const drift = (timeSec * 0.32 + c * 0.37) % 1
                yPos += drift * 0.46
                part.scale.setScalar(0.6 + drift * 0.75)
              } else if (part.userData.isTorch) {
                const flicker = 0.86 + Math.sin(timeSec * 14 + c * 2.1) * 0.18
                part.scale.setScalar(flicker)
              } else if (part.userData.isElevator) {
                const lift = (Math.sin(timeSec * 0.85) * 0.5 + 0.5) * (part.userData.elevatorSpan || 0.72)
                yPos = (part.userData.baseY || 0.2) + lift
              }
            }
            if (part.userData.isBeaconBeam && part.material) {
              const modeOp = currentLightingMode === 'night' ? 0.34 : currentLightingMode === 'dusk' ? 0.24 : 0.08
              part.material.opacity = modeOp * (0.55 + bloomScale * 0.45) * eased
            }
            part.position.y = yPos

            // Intelligent Foreground Anti-Occlusion & Viewing Mode Opacity Control
            let targetOpacity = 1.0
            if (
              isClusterActive &&
              selRec?.isChild &&
              selTargetPos &&
              camToTargetDir &&
              (currentViewMode === 'explore' || currentViewMode === 'architectural') &&
              !part.userData.isSmoke &&
              !part.userData.isTorch &&
              !part.userData.isGear
            ) {
              // Estimate part world center (for sculpted monument groups, anchor on their base/mid z)
              const pxLocal = part.isGroup
                ? part.userData.isMonumentGroup
                  ? 0
                  : part.position.x
                : part.position.x
              const pzLocal = part.isGroup
                ? part.userData.isMonumentGroup
                  ? 1.66
                  : part.position.z
                : part.position.z
              const pyLocal = part.isGroup ? 1.5 : part.position.y
              tmpPartCenter.set(
                rec.worldPos.x + pxLocal * activeScale,
                rec.worldPos.y + pyLocal * activeScale,
                rec.worldPos.z + pzLocal * activeScale
              )

              const distToSel = Math.hypot(
                tmpPartCenter.x - selTargetPos.x,
                tmpPartCenter.z - selTargetPos.z
              )
              const keepZone = (selRec.archBounds?.radius || 0.8) * activeScale + 0.55
              const isGroundSlab = !part.isGroup && pyLocal < 0.22

              if (distToSel > keepZone && !isGroundSlab) {
                tmpCamToPart.subVectors(tmpPartCenter, cameraPos)
                const projAlong = tmpCamToPart.dot(camToTargetDir)
                if (projAlong > 0.6 && projAlong < camToTargetLen - 0.5) {
                  const perpSq = Math.max(0, tmpCamToPart.lengthSq() - projAlong * projAlong)
                  const occludeRadius = part.isGroup ? 2.4 : 1.15
                  if (perpSq < occludeRadius * occludeRadius) {
                    targetOpacity = 0.22
                  }
                }
                if (currentViewMode === 'architectural' && targetOpacity > 0.5) {
                  targetOpacity = 0.45
                }
              }
            }
            applyPartOpacity(part, targetOpacity)
          }
        } else {
          rec.structureGroup.visible = false
        }
      }

      const showAllPins = overlayMode === 'settlements'
      const pinScale = THREE.MathUtils.clamp(dist / 78, 0.55, 2.2) * (isDirectSelected ? 1.3 : isInFocusedRegion ? 1.18 : showAllPins ? 1.15 : 0.9)
      const castleHide = THREE.MathUtils.clamp(1 - p * 2.2, 0, 1)
      const fadeAtClose = THREE.MathUtils.clamp((dist - 16) / 22, 0, 1) * castleHide
      const tierVisibleAtZoom =
        isDirectSelected ||
        isInFocusedRegion ||
        showAllPins ||
        msProfile.zoomLevel >= 3 ||
        (msProfile.zoomLevel === 2 && msProfile.tier <= 2) ||
        (msProfile.zoomLevel === 1 && msProfile.tier === 1)

      pinMesh.visible = tierVisibleAtZoom && fadeAtClose > 0.05 && (isDiscovered || dist < 44 || isDirectSelected)
      ringMesh.visible = pinMesh.visible

      if (pinMesh.visible) {
        pinMesh.scale.setScalar(pinScale * fadeAtClose)
        if (!reducedMotion) {
          pinMesh.rotation.y = timeSec * 0.75 + i
          pinMesh.position.y = 0.78 + Math.sin(timeSec * 2 + i) * 0.09
        }
        pinMat.opacity = (isDiscovered ? 0.88 : 0.38) * fadeAtClose
      }

      if (ringMesh.visible) {
        const pulse = isDirectSelected && !reducedMotion ? 1 + Math.sin(timeSec * 3.2) * 0.14 : 1
        ringMesh.scale.setScalar((isDirectSelected ? 1.9 : pinScale) * pulse)
        ringMat.opacity = isDirectSelected ? 0.84 : (isDiscovered ? 0.45 : 0.22) * fadeAtClose
      }
    }

    // 2. Sync Nested Child Landmarks Precisely to Their Parent City's Rising Footprint
    for (let i = 0; i < childRecords.length; i++) {
      const crec = childRecords[i]
      const parent = crec.parentRec
      const pScale = parent.currentScale || parent.baseScale || 1.0
      const pProgress = parent.animState.progress || 0
      const bounds = crec.archBounds
      const cx = bounds ? bounds.centerX : crec.local.x
      const cz = bounds ? bounds.centerZ : crec.local.z
      const cy = bounds ? bounds.focusY : crec.local.y
      const px = parent.worldPos.x + cx * pScale
      const py = parent.worldPos.y + cy * pScale * Math.max(0.25, pProgress)
      const pz = parent.worldPos.z + cz * pScale

      crec.x = px
      crec.z = pz
      crec.worldPos.set(px, py, pz)
      const baseRingY = bounds ? Math.max(0.14, bounds.minY) : 0.16
      crec.anchor.position.set(px, parent.worldPos.y + baseRingY * pScale, pz)

      const isSel = crec.loc.id === selectedId
      const parentVisible = Boolean(parent.structureGroup?.visible) && pProgress > 0.45
      const dist = cameraPos.distanceTo(crec.worldPos)
      const isAtlasActive = currentViewMode === 'atlas' && parent.loc.id === activeParentId
      const showBeacon = parentVisible && (isSel || isAtlasActive || dist < 24)

      crec.anchor.visible = parentVisible
      crec.ringMesh.visible = showBeacon
      if (showBeacon) {
        const pulse = (isSel || isAtlasActive) && !reducedMotion ? 1.15 + Math.sin(timeSec * 4.2) * 0.18 : 0.85
        crec.ringMesh.scale.setScalar(pulse * pScale * 0.85)
        crec.ringMat.opacity = isSel ? 0.88 : isAtlasActive ? 0.68 : THREE.MathUtils.clamp((24 - dist) / 14, 0, 0.32)
      }
    }

    // 3. Position Subtle Citadel Accent & Camera-Side Sculptural Fill Light (balanced so bright snow/gold never clips)
    if (selRec) {
      const parentRef = selRec.isChild ? selRec.parentRec : selRec
      if (parentRef.structureGroup?.visible) {
        const selDist = cameraPos.distanceTo(selRec.worldPos)
        const glowFactor = 0.55 + bloomScale * 0.55
        const lightBoost =
          (currentLightingMode === 'night' ? 1.65 : currentLightingMode === 'dusk' ? 0.92 : 0.36) * glowFactor
        const proximity = THREE.MathUtils.clamp((50 - selDist) / 34, 0, 1)
        heroLight.position.set(selRec.worldPos.x, selRec.worldPos.y + 3.2, selRec.worldPos.z)
        heroLight.intensity = proximity * lightBoost * (0.97 + Math.sin(timeSec * 5.2) * 0.03)

        // Soft camera-side fill light gently lifts shadowed bronze/stone faces during 360° orbit without blowing out sunlit faces
        tmpToCam.subVectors(cameraPos, selRec.worldPos).normalize()
        tmpRightDir.set(-tmpToCam.z, 0, tmpToCam.x)
        inspectFillLight.position.set(
          selRec.worldPos.x + tmpToCam.x * 5.2 + tmpRightDir.x * 2.4,
          selRec.worldPos.y + 3.2,
          selRec.worldPos.z + tmpToCam.z * 5.2 + tmpRightDir.z * 2.4
        )
        const baseFill = currentLightingMode === 'night' ? 1.15 : currentLightingMode === 'dusk' ? 0.78 : 0.56
        inspectFillLight.intensity = proximity * baseFill * (0.65 + ambientScale * 0.35)
      } else {
        heroLight.intensity = 0
        inspectFillLight.intensity = 0
      }
    } else {
      heroLight.intensity = 0
      inspectFillLight.intensity = 0
    }

    // RS-S-04: Never dispose() landmark geometry inside update()! Off-screen structures stay hidden with zero GC/reallocation hitches.
    if (pruneAccum >= 120) {
      pruneAccum = 0
    }
  }

  function dispose() {
    for (const rec of topRecords) {
      rec.gsapTween?.kill()
      unloadStructure(rec)
    }
    for (const gm of ghostMatCache.values()) gm.dispose?.()
    ghostMatCache.clear()
    for (const m of extraMaterials) m.dispose?.()
    for (const d of disposables) d.dispose?.()
    matLib.dispose()
  }

  // RS-S-05 / RS-S-08: Prewarm EVERY architectural material family (stone, bronze clearcoat, lava,
  // ice, glass, weirwood, water, torch, banner, smoke) AND shadow/GTAO depth+normal variants
  // into a tiny temporary triangle rig inside camera frustum before compileAsync!
  function attachPrewarmRig(targetParent) {
    const prewarmGroup = new THREE.Group()
    const triGeo = new THREE.BufferGeometry()
    triGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0], 3))
    triGeo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3))
    triGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2))

    const seen = new Set()
    const addSample = (mat) => {
      if (!mat || !mat.isMaterial || seen.has(mat)) return
      seen.add(mat)
      const m = new THREE.Mesh(triGeo, mat)
      m.position.set(0, 0.02, 0)
      m.frustumCulled = false
      m.castShadow = true
      m.receiveShadow = true
      prewarmGroup.add(m)
    }

    for (const val of Object.values(materials)) {
      addSample(val)
    }
    for (let i = 0; i < extraMaterials.length; i++) {
      addSample(extraMaterials[i])
    }

    // Also prewarm common landmark material variants (flat-shaded, transparent ghost, basic, physical)
    const extraPrewarmMats = [
      new THREE.MeshStandardMaterial({ color: '#888888', roughness: 0.85, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: '#888888', roughness: 0.85, transparent: true, opacity: 0.5 }),
      new THREE.MeshPhysicalMaterial({ color: '#a8c8dc', roughness: 0.25, metalness: 0.1, transmission: 0.2, transparent: true }),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 }),
    ]
    for (const em of extraPrewarmMats) addSample(em)

    targetParent.add(prewarmGroup)
    return () => {
      targetParent.remove(prewarmGroup)
      triGeo.dispose()
      for (const em of extraPrewarmMats) em.dispose()
    }
  }

  return {
    records,
    topRecords,
    childRecords,
    recordsById,
    pickMeshes,
    childPickMeshes,
    preloadLocation,
    preloadAllLandmarks,
    attachPrewarmRig,
    setArchitecturalEraStates,
    setHistoricalWorldMask,
    setFocusedRegion,
    sampleStructureClearanceY,
    isLocationVisibleInCurrentMap,
    setLightingMode,
    setDisplaySettings,
    setViewMode,
    triggerArchitecturalReveal,
    getLandmarkFocusTarget,
    getLiveFocusPoint,
    update,
    dispose,
  }
}
