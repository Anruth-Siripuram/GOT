// Parallax Occlusion Mapping (POM) Shader Module (C-04: FR-C-040 through FR-C-042)
// Purpose: Injects ray-marched height-offset parallax occlusion into masonry stone walls,
// cliff faces, and the Ice Wall via onBeforeCompile. Skips POM beyond 60 world units (FR-C-042)
// and falls back gracefully to normal/bump mapping if no height/bump map is attached.
// Tier: ultra (32 steps), high (16 steps), medium (8 steps, near objects only), low (off).
// Dependencies: three.

const STEPS_BY_TIER = { ultra: 32, high: 16, medium: 8, low: 0 }

export function createParallaxOcclusionSystem() {
  const modifiedMaterials = []
  let enabled = false

  function injectPom(mat, steps, maxDist) {
    if (!mat || mat.userData?._pomApplied) return
    const heightMap = mat.bumpMap || mat.displacementMap || mat.map
    if (!heightMap) return // FR-C-042 fallback: skip when no height/albedo luminance channel exists

    mat.userData = mat.userData || {}
    mat.userData._pomApplied = true
    const uniforms = {
      uPomScale: { value: 0.04 }, // FR-C-041 default 0.04 UV depth scale
      uPomMaxDist: { value: maxDist },
      uPomHeightMap: { value: heightMap },
    }
    mat.userData._pomUniforms = uniforms

    const prevCompile = mat.onBeforeCompile
    mat.onBeforeCompile = (shader, renderer) => {
      prevCompile?.(shader, renderer)
      shader.uniforms.uPomScale = uniforms.uPomScale
      shader.uniforms.uPomMaxDist = uniforms.uPomMaxDist
      shader.uniforms.uPomHeightMap = uniforms.uPomHeightMap

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vPomWorldPos;`
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vPomWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        )

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uPomScale;
          uniform float uPomMaxDist;
          uniform sampler2D uPomHeightMap;
          varying vec3 vPomWorldPos;
          vec2 kwParallaxOcclusion(vec2 uv, vec3 viewDirTS) {
            float numLayers = ${steps.toFixed(1)};
            float layerDepth = 1.0 / numLayers;
            float curLayerDepth = 0.0;
            vec2 P = viewDirTS.xy / max(0.28, abs(viewDirTS.z)) * uPomScale;
            vec2 deltaUV = P / numLayers;
            vec2 curUV = uv;
            float curDepth = 1.0 - dot(texture2D(uPomHeightMap, curUV).rgb, vec3(0.299, 0.587, 0.114));
            for (int i = 0; i < ${steps}; i++) {
              if (curLayerDepth >= curDepth) break;
              curUV -= deltaUV;
              curDepth = 1.0 - dot(texture2D(uPomHeightMap, curUV).rgb, vec3(0.299, 0.587, 0.114));
              curLayerDepth += layerDepth;
            }
            vec2 prevUV = curUV + deltaUV;
            float afterD = curDepth - curLayerDepth;
            float beforeD = (1.0 - dot(texture2D(uPomHeightMap, prevUV).rgb, vec3(0.299, 0.587, 0.114))) - curLayerDepth + layerDepth;
            float w = clamp(afterD / max(0.0001, afterD - beforeD), 0.0, 1.0);
            return mix(curUV, prevUV, w);
          }`
        )
        .replace(
          '#include <map_fragment>',
          `#ifdef USE_MAP
            vec2 kwMapUv = vMapUv;
            float camDist = length(cameraPosition - vPomWorldPos);
            if (camDist < uPomMaxDist) {
              vec3 vDir = normalize(cameraPosition - vPomWorldPos);
              float fade = 1.0 - smoothstep(uPomMaxDist * 0.72, uPomMaxDist, camDist);
              vec2 pomUv = kwParallaxOcclusion(vMapUv, vec3(vDir.x, vDir.z, max(0.35, abs(vDir.y))));
              kwMapUv = mix(vMapUv, pomUv, fade);
            }
            vec4 sampledDiffuseColor = texture2D(map, kwMapUv);
            diffuseColor *= sampledDiffuseColor;
          #endif`
        )
    }
    mat.customProgramCacheKey = () => `kw-pom-${steps}`
    mat.needsUpdate = true
    modifiedMaterials.push(mat)
  }

  function enable(ctx, tier = 'high') {
    disable()
    const steps = STEPS_BY_TIER[tier] || 0
    if (steps <= 0 || !ctx?.scene) return
    enabled = true
    const maxDist = tier === 'medium' ? 32.0 : 60.0 // FR-C-042 cutoff at 60 units (32 near-only on medium)

    const seen = new Set()
    ctx.scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of mats) {
        if (!mat || seen.has(mat)) continue
        seen.add(mat)
        if (!mat.isMeshStandardMaterial && !mat.isMeshPhysicalMaterial) continue
        // Target stone masonry, cliffs, and the Ice Wall (roughness >= 0.55 with texture map)
        if ((mat.roughness ?? 0) >= 0.55 && (mat.map || mat.bumpMap) && !mat.transparent) {
          injectPom(mat, steps, maxDist)
        }
      }
    })
  }

  function disable() {
    enabled = false
    for (const mat of modifiedMaterials) {
      if (mat.userData) {
        delete mat.userData._pomApplied
        delete mat.userData._pomUniforms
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
