// Leaf Back-Lit Translucency Shader Module (C-05: FR-C-050 through FR-C-052)
// Purpose: Adds warm green-gold sun back-scattering transmittance to foliage materials:
//   transmittance = pow(saturate(dot(viewDir, -lightDir)), power) * thickness * strength
// Preserves shadow pass and overhead noon foliage color unchanged (FR-C-052).
// Tier: ultra/high/medium (full back-lit term), low (cheap lightweight term).
// Dependencies: three.

import * as THREE from 'three'

export function createLeafTranslucencySystem() {
  const trackedUniforms = []
  const modifiedMaterials = []
  const sunDir = new THREE.Vector3(-0.6, 0.7, 0.4).normalize()
  let enabled = false

  function injectFoliageTranslucency(mat, tier) {
    if (!mat || mat.userData?._leafTranslucencyApplied) return
    mat.userData = mat.userData || {}
    mat.userData._leafTranslucencyApplied = true

    const uniforms = {
      uSunDir: { value: sunDir.clone() },
      uTransPower: { value: tier === 'low' ? 2.5 : 3.8 },
      uTransStrength: { value: tier === 'low' ? 0.16 : 0.34 },
      uTransTint: { value: new THREE.Color('#8ec24a') }, // Warm green-gold transmitted light
    }
    trackedUniforms.push(uniforms)

    const prevCompile = mat.onBeforeCompile
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile?.(shader, renderer)
      shader.uniforms.uSunDir = uniforms.uSunDir
      shader.uniforms.uTransPower = uniforms.uTransPower
      shader.uniforms.uTransStrength = uniforms.uTransStrength
      shader.uniforms.uTransTint = uniforms.uTransTint

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vLeafWorldPos;`
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vLeafWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        )

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec3 uSunDir;
          uniform float uTransPower;
          uniform float uTransStrength;
          uniform vec3 uTransTint;
          varying vec3 vLeafWorldPos;`
        )
        .replace(
          '#include <dithering_fragment>',
          `vec3 kwViewDir = normalize(cameraPosition - vLeafWorldPos);
          // Fade out smoothly at overhead noon sun (FR-C-052) so noon color stays identical
          float lowSunGate = 1.0 - smoothstep(0.68, 0.95, clamp(uSunDir.y, 0.0, 1.0));
          float backDot = clamp(dot(kwViewDir, -normalize(uSunDir)), 0.0, 1.0);
          float thickness = 0.65;
          float transmittance = pow(backDot, uTransPower) * thickness * uTransStrength * lowSunGate;
          gl_FragColor.rgb += diffuseColor.rgb * uTransTint * transmittance;
          #include <dithering_fragment>`
        )
    }
    mat.customProgramCacheKey = () => `kw-leaf-trans-${tier}`
    mat.needsUpdate = true
    modifiedMaterials.push(mat)
  }

  function enable(ctx, tier = 'high') {
    disable()
    if (!ctx?.scene) return
    enabled = true
    const seen = new Set()
    ctx.scene.traverse((obj) => {
      if (!obj.isInstancedMesh || !obj.material) return
      const mat = obj.material
      if (seen.has(mat)) return
      // Forest foliage uses flatShading MeshStandardMaterial with roughness >= 0.90
      if (mat.isMeshStandardMaterial && mat.flatShading && (mat.roughness ?? 0) >= 0.9) {
        seen.add(mat)
        injectFoliageTranslucency(mat, tier)
      }
    })
  }

  function update(sunPosition) {
    if (!enabled || !sunPosition) return
    sunDir.copy(sunPosition).normalize()
    for (const u of trackedUniforms) {
      u.uSunDir.value.copy(sunDir)
    }
  }

  function disable() {
    enabled = false
    for (const mat of modifiedMaterials) {
      if (mat.userData) delete mat.userData._leafTranslucencyApplied
      mat.needsUpdate = true
    }
    modifiedMaterials.length = 0
    trackedUniforms.length = 0
  }

  return {
    enable,
    update,
    disable,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
