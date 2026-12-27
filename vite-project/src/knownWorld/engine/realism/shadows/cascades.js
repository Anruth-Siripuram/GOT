// Planar Cascaded Shadow Map Rig with Texel Snapping & 5% Band Overlap (RS-X6-01 to RS-X6-05)
// Uses practical split scheme (lambda = 0.6) adapted cleanly to the planar top-down map camera,
// eliminating shadow shimmer during panning and giving razor-sharp 2048px near shadows on bridges & castles!

import * as THREE from 'three'

export function computePracticalSplits(near, far, cascades, lambda = 0.6) {
  const splits = []
  for (let i = 1; i <= cascades; i++) {
    const p = i / cascades
    const log = near * Math.pow(far / near, p)
    const uniform = near + (far - near) * p
    splits.push(Number((lambda * log + (1 - lambda) * uniform).toFixed(3)))
  }
  return splits
}

export function createShadowCascades({ scene, sunLight, realismContext }) {
  const params = realismContext.getParams().shadows
  const cascadeCount = params.enabled ? params.cascades : 1
  const extras = []
  const _dir = new THREE.Vector3()
  const _right = new THREE.Vector3()
  const _up = new THREE.Vector3()
  const _worldUp = new THREE.Vector3(0, 1, 0)
  const _snapped = new THREE.Vector3()

  // Configure primary sunLight as Cascade 0 (highest-resolution near band!)
  if (sunLight?.castShadow && params.enabled && cascadeCount >= 2) {
    sunLight.shadow.mapSize.set(params.nearMapSize, params.nearMapSize)
    sunLight.shadow.bias = -0.00028
    sunLight.shadow.normalBias = 0.022
    sunLight.shadow.radius = 2.4
    sunLight.shadow.autoUpdate = false
    sunLight.shadow.needsUpdate = true
    sunLight.shadow.map?.dispose?.()
    sunLight.shadow.map = null
  }

  // Secondary regional shadow frustum (Cascade 1 / 2) for wide map grounding without wasting near texels
  let farShadowLight = null
  if (sunLight?.castShadow && params.enabled && cascadeCount >= 2) {
    farShadowLight = new THREE.DirectionalLight(sunLight.color, 0.0001)
    farShadowLight.position.copy(sunLight.position)
    farShadowLight.castShadow = true
    farShadowLight.shadow.mapSize.set(params.farMapSize, params.farMapSize)
    farShadowLight.shadow.camera.near = 20
    farShadowLight.shadow.camera.far = 360
    const d = 140
    farShadowLight.shadow.camera.left = -d
    farShadowLight.shadow.camera.right = d
    farShadowLight.shadow.camera.top = d
    farShadowLight.shadow.camera.bottom = -d
    farShadowLight.shadow.bias = -0.00055
    farShadowLight.shadow.normalBias = 0.045
    farShadowLight.shadow.radius = 2.8
    farShadowLight.shadow.autoUpdate = false
    farShadowLight.shadow.needsUpdate = true
    scene.add(farShadowLight)
    scene.add(farShadowLight.target)
    extras.push(farShadowLight, farShadowLight.target)
  }

  // Ensure primary sunLight target is in scene so frustum can track focusX/focusZ with texel snapping
  if (sunLight && !sunLight.target.parent) {
    scene.add(sunLight.target)
  }

  const _snappedTarget = new THREE.Vector3()
  const _lastSunDir = new THREE.Vector3()
  let lastTexelX = NaN
  let lastTexelY = NaN
  let lastSpan = -1
  let lastNearMode = null
  let frameCount = 0

  function update(focusX, focusZ, camDistance, sunPos, renderer = null) {
    if (!sunLight || !sunLight.castShadow) {
      realismContext.stats.activeCascades = 0
      return
    }
    frameCount += 1
    const cfg = realismContext.getParams().shadows
    const inNearCascade = cfg.enabled && cascadeCount >= 2 && camDistance < 90
    realismContext.stats.activeCascades = inNearCascade ? cascadeCount : 1

    _dir.copy(sunPos || sunLight.position).normalize()
    const sunMoved = _dir.distanceToSquared(_lastSunDir) > 0.00004
    let nearDirty = frameCount <= 2 || sunMoved || lastNearMode !== inNearCascade
    let farDirty = frameCount <= 2 || (frameCount % 4 === 0 && (sunMoved || lastNearMode !== inNearCascade))
    lastNearMode = inNearCascade

    // RS-S-05/08: NEVER toggle farShadowLight.visible at runtime (keeps NUM_DIR_LIGHT_SHADOWS constant!)
    if (!inNearCascade) {
      const cam = sunLight.shadow.camera
      if (Math.abs(cam.right - 140) > 1) {
        cam.left = -140
        cam.right = 140
        cam.top = 140
        cam.bottom = -140
        cam.updateProjectionMatrix()
        nearDirty = true
      }
      sunLight.target.position.set(0, 0, 0)
      if (sunPos) sunLight.position.copy(sunPos)
      if (farShadowLight) {
        farShadowLight.position.copy(sunPos || sunLight.position)
        farShadowLight.target.position.set(0, 0, 0)
      }
      if (nearDirty) {
        _lastSunDir.copy(_dir)
        sunLight.shadow.needsUpdate = true
      }
      if (farShadowLight && farDirty) {
        farShadowLight.shadow.needsUpdate = true
      }
      if (renderer && (nearDirty || farDirty)) {
        renderer.shadowMap.needsUpdate = true
      }
      return
    }

    // Tight near cascade frustum (5% overlap margin, RS-X6-04) + exact texel snapping (RS-X6-03, RS-S-17)!
    const halfSpan = THREE.MathUtils.clamp(camDistance * 0.72 * 1.05, 11, 64)
    const mapSize = sunLight.shadow.mapSize.x || 1024
    const worldUnitsPerTexel = (halfSpan * 2) / mapSize

    _right.crossVectors(_worldUp, _dir).normalize()
    _up.crossVectors(_dir, _right).normalize()

    _snapped.set(focusX, 0.5, focusZ)
    const texelX = Math.round(_snapped.dot(_right) / worldUnitsPerTexel)
    const texelY = Math.round(_snapped.dot(_up) / worldUnitsPerTexel)
    const texelMoved = texelX !== lastTexelX || texelY !== lastTexelY
    const spanChanged = Math.abs(halfSpan - lastSpan) > 0.35

    if (texelMoved || spanChanged || nearDirty) {
      lastTexelX = texelX
      lastTexelY = texelY
      lastSpan = halfSpan
      _lastSunDir.copy(_dir)
      nearDirty = true

      const projX = texelX * worldUnitsPerTexel
      const projY = texelY * worldUnitsPerTexel
      const projZ = _snapped.dot(_dir)
      _snappedTarget
        .set(0, 0, 0)
        .addScaledVector(_right, projX)
        .addScaledVector(_up, projY)
        .addScaledVector(_dir, projZ)

      sunLight.target.position.copy(_snappedTarget)
      sunLight.position.copy(_snappedTarget).addScaledVector(_dir, 145)

      const cam = sunLight.shadow.camera
      if (spanChanged) {
        cam.left = -halfSpan
        cam.right = halfSpan
        cam.top = halfSpan
        cam.bottom = -halfSpan
        cam.updateProjectionMatrix()
      }
      sunLight.shadow.needsUpdate = true
    }

    // RS-S-15: Far cascade updates at most every 4 frames!
    if (farShadowLight && farDirty) {
      farShadowLight.position.copy(sunPos || sunLight.position)
      farShadowLight.target.position.set(0, 0, 0)
      farShadowLight.shadow.needsUpdate = true
    }

    if (renderer && (nearDirty || farDirty)) {
      renderer.shadowMap.needsUpdate = true
    }
  }

  function dispose() {
    if (farShadowLight) {
      farShadowLight.shadow.map?.dispose?.()
      farShadowLight.dispose?.()
    }
    for (const obj of extras) {
      scene.remove(obj)
    }
    extras.length = 0
    farShadowLight = null
  }

  return {
    update,
    computePracticalSplits,
    getCascadeCount: () => cascadeCount,
    dispose,
  }
}
