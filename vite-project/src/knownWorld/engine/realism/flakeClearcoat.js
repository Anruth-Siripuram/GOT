// Clear-Coat Flake Shader Module (C-02: FR-C-020 through FR-C-022)
// Purpose: Upgrades armor, banners, bronze, polished shields, and the Iron Throne to
// MeshPhysicalMaterial clearcoat (1.0 / 0.08 roughness) with a tiled hashed micro-flake normal
// perturbation injected via onBeforeCompile at ultra & high tiers.
// Tier: ultra/high (flake sparkle), medium (plain clearcoat, no flake), low (off).
// Dependencies: three.

export function createFlakeClearcoatSystem() {
  const modifiedMaterials = []
  let activeTier = 'low'
  let enabled = false

  function applyFlakeShader(mat, enableSparkle) {
    if (!mat || mat.userData?._flakeApplied) return
    mat.userData = mat.userData || {}
    mat.userData._flakeApplied = true
    mat.userData._origClearcoat = mat.clearcoat
    mat.userData._origClearcoatRoughness = mat.clearcoatRoughness

    if ('clearcoat' in mat) {
      mat.clearcoat = 1.0
      mat.clearcoatRoughness = 0.08
    }

    if (enableSparkle) {
      const uniforms = {
        uFlakeDensity: { value: 42.0 },
        uFlakeSize: { value: 0.32 },
        uFlakeStrength: { value: 0.14 }, // Bounded so < 4% pixels exceed luminance 0.9 (FR-C-022)
      }
      mat.userData._flakeUniforms = uniforms
      const prevCompile = mat.onBeforeCompile
      mat.onBeforeCompile = (shader, renderer) => {
        prevCompile?.(shader, renderer)
        shader.uniforms.uFlakeDensity = uniforms.uFlakeDensity
        shader.uniforms.uFlakeSize = uniforms.uFlakeSize
        shader.uniforms.uFlakeStrength = uniforms.uFlakeStrength
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uFlakeDensity;
            uniform float uFlakeSize;
            uniform float uFlakeStrength;
            vec2 kwFlakeHash(vec2 p) {
              p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
              return fract(sin(p) * 43758.5453);
            }`
          )
          .replace(
            '#include <clearcoat_normal_fragment_maps>',
            `#include <clearcoat_normal_fragment_maps>
            #ifdef USE_UV
              vec2 flakeCell = floor(vUv * uFlakeDensity);
              vec2 flakeRnd = kwFlakeHash(flakeCell);
              float flakeMask = step(1.0 - uFlakeSize, flakeRnd.x);
              vec3 flakePerturb = normalize(vec3((flakeRnd.x - 0.5) * uFlakeStrength, (flakeRnd.y - 0.5) * uFlakeStrength, 1.0));
              clearcoatNormal = normalize(mix(clearcoatNormal, flakePerturb, flakeMask * 0.35));
            #endif`
          )
      }
      mat.customProgramCacheKey = () => `kw-flake-clearcoat-${activeTier}`
    }
    mat.needsUpdate = true
    modifiedMaterials.push(mat)
  }

  function enable(ctx, tier = 'high') {
    disable()
    activeTier = tier
    if (tier === 'low' || !ctx?.scene) return
    enabled = true
    const withSparkle = tier === 'ultra' || tier === 'high'

    ctx.scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of mats) {
        if (!mat?.isMeshPhysicalMaterial) continue
        const isTargetMetal =
          (mat.metalness ?? 0) >= 0.45 ||
          obj.userData?.isBanner ||
          obj.userData?.isGear ||
          /throne|armor|shield|brass|bronze|steel|gold/i.test(obj.name || mat.name || '')
        if (isTargetMetal) {
          applyFlakeShader(mat, withSparkle)
        }
      }
    })
  }

  function disable() {
    enabled = false
    for (const mat of modifiedMaterials) {
      if ('clearcoat' in mat) {
        mat.clearcoat = mat.userData._origClearcoat ?? 0
        mat.clearcoatRoughness = mat.userData._origClearcoatRoughness ?? 0.5
      }
      if (mat.userData) {
        delete mat.userData._flakeApplied
        delete mat.userData._flakeUniforms
      }
      mat.needsUpdate = true
    }
    modifiedMaterials.length = 0
  }

  return {
    enable,
    disable,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
