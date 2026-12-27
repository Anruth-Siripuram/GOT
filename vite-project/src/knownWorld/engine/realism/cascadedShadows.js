// Cascaded Shadow Maps (CSM) Module (C-06: FR-C-060 through FR-C-063)
// Purpose: Replaces/augments single directional shadow with Three.js CSM using practical split
// scheme (lambda = 0.6) and smooth cascade fade (zero visible seams, FR-C-062).
// Cascade count & map sizes are strictly driven by tier & deviceCapabilities shadowMapSize (FR-C-063).
// Tier: ultra (4 cascades, 2048), high (3 cascades, 2048/budget), medium (2 cascades, 1024/budget), low (single map).
// Dependencies: three/examples/jsm/csm/CSM.js.

import * as THREE from 'three'
import { CSM } from 'three/examples/jsm/csm/CSM.js'

const CASCADES_BY_TIER = { ultra: 4, high: 3, medium: 2, low: 0 }

export function createCascadedShadowSystem() {
  let csm = null
  let enabled = false
  let boundSunLight = null
  let prevSunCastShadow = true
  const lightDir = new THREE.Vector3(-0.6, -0.78, 0.4).normalize()

  function enable(ctx, tier = 'high') {
    disable()
    const cascades = CASCADES_BY_TIER[tier] || 0
    if (cascades < 2 || !ctx?.scene || !ctx?.camera || !ctx?.budgets?.enableShadows) return

    try {
      // FR-C-063: Source shadow map size strictly from deviceCapabilities budget (capped cleanly)
      const budgetSize = ctx.budgets?.shadowMapSize || 1024
      const mapSize =
        tier === 'ultra'
          ? Math.max(1024, Math.min(2048, budgetSize))
          : tier === 'high'
            ? Math.max(1024, Math.min(2048, budgetSize))
            : Math.min(1024, budgetSize)

      if (ctx.sunLight) {
        boundSunLight = ctx.sunLight
        prevSunCastShadow = boundSunLight.castShadow
        boundSunLight.castShadow = false // Hand off shadow casting cleanly to CSM cascades
        lightDir.copy(boundSunLight.position).negate().normalize()
      }

      csm = new CSM({
        maxFar: 260,
        cascades,
        mode: 'practical',
        shadowMapSize: mapSize,
        lightDirection: lightDir.clone(),
        lightIntensity: 0.001, // Existing lighting rig owns direct illumination; CSM owns crisp multi-cascade shadows
        camera: ctx.camera,
        parent: ctx.scene,
      })
      csm.fade = true // FR-C-062: seamless blend across cascade boundaries

      // Apply CSM material setup to standard/physical meshes
      const seen = new Set()
      ctx.scene.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        for (const m of mats) {
          if (m && !seen.has(m) && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
            seen.add(m)
            csm.setupMaterial(m)
          }
        }
      })

      enabled = true
    } catch (err) {
      console.warn('[realism] CSM enable failed, retaining single directional shadow:', err)
      disable()
    }
  }

  function update(sunPosition) {
    if (!enabled || !csm) return
    try {
      if (sunPosition) {
        csm.lightDirection.copy(sunPosition).negate().normalize()
      }
      csm.update()
    } catch (err) {
      console.warn('[realism] CSM update warning:', err)
    }
  }

  function updateFrustums() {
    if (!enabled || !csm) return
    try {
      csm.updateFrustums()
    } catch {
      // ignore
    }
  }

  function disable() {
    enabled = false
    if (csm) {
      try {
        csm.remove()
        csm.dispose()
      } catch {
        // ignore
      }
      csm = null
    }
    if (boundSunLight) {
      boundSunLight.castShadow = prevSunCastShadow
      boundSunLight = null
    }
  }

  return {
    enable,
    update,
    updateFrustums,
    disable,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
