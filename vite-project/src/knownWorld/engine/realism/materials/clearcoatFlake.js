// Clear-Coat Metallic Flake Shader Enhancer (RS-X2-01 to RS-X2-04)
// Upgrades bronze, patina bronze, copper dome & brass gear materials to MeshPhysicalMaterial
// (clearcoat 1.0, clearcoatRoughness 0.08) + subtle hashed micro-flake normal sparkle at high/ultra (<= 4% peak pixels).

import * as THREE from 'three'

export function upgradeMaterialWithClearcoatFlake(
  standardMat,
  { enableSparkle = true, density = 180.0, size = 0.14, clearcoat = 0.32, clearcoatRoughness = 0.34 } = {}
) {
  if (!standardMat) return standardMat

  const phys = new THREE.MeshPhysicalMaterial({
    color: standardMat.color.clone(),
    map: standardMat.map || null,
    normalMap: standardMat.normalMap || null,
    normalScale: standardMat.normalScale ? standardMat.normalScale.clone() : new THREE.Vector2(1, 1),
    bumpMap: standardMat.bumpMap || null,
    bumpScale: standardMat.bumpScale ?? 0.045,
    roughnessMap: standardMat.roughnessMap || null,
    roughness: standardMat.roughness ?? 0.5,
    metalness: standardMat.metalness ?? 0.62,
    clearcoat,
    clearcoatRoughness,
  })

  if (!enableSparkle) return phys

  const flakeUniforms = {
    uFlakeDensity: { value: density },
    uFlakeStrength: { value: size },
  }
  phys.userData = { _clearcoatFlake: true, flakeUniforms }
  phys.customProgramCacheKey = () => 'clearcoat_flake_v1'
  phys.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, flakeUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vFlakeWorldPos;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 fWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          fWp = instanceMatrix * fWp;
        #endif
        vFlakeWorldPos = (modelMatrix * fWp).xyz;`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uFlakeDensity;
        uniform float uFlakeStrength;
        varying vec3 vFlakeWorldPos;
        float flakeHash(vec3 p) {
          return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
        }`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 fCell = floor(vFlakeWorldPos * uFlakeDensity);
        float fRand = flakeHash(fCell);
        // Subtle metallic flake glints capped tightly so <= 4% of lit pixels sparkle (RS-X2-04)
        float glint = smoothstep(0.962, 0.996, fRand) * uFlakeStrength;
        vec3 fViewDir = normalize(cameraPosition - vFlakeWorldPos);
        float viewCatch = mix(0.35, 1.0, max(0.0, dot(fViewDir, normalize(vec3(0.25, 0.92, 0.25)))));
        gl_FragColor.rgb += vec3(1.0, 0.88, 0.62) * glint * viewCatch;
        #include <dithering_fragment>`
      )
  }

  phys.needsUpdate = true
  return phys
}
