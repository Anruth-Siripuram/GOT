// Parallax Occlusion Mapping (POM) Shader Injector for Cliffs & Stone Walls (RS-X4-01 to RS-X4-03)
// Ray-marches height texture in tangent-approximated view space (32 ultra / 16 high / 8 medium),
// skipped cleanly beyond 60 world units from camera!

export function applyPomToMaterial(material, heightTexture, { steps = 16, depthScale = 0.04, maxDistance = 60 } = {}) {
  if (!material || !heightTexture || steps <= 0) return material
  if (material.userData?._pomApplied) return material

  const stepCount = Math.min(32, Math.max(4, Math.floor(steps)))
  const uniforms = {
    uPomHeightMap: { value: heightTexture },
    uPomScale: { value: depthScale },
    uPomMaxDist: { value: maxDistance },
  }

  const prevCompile = material.onBeforeCompile
  const prevKey = material.customProgramCacheKey
  material.userData = { ...(material.userData || {}), _pomApplied: true, pomUniforms: uniforms }
  material.customProgramCacheKey = () => {
    const base = typeof prevKey === 'function' ? prevKey.call(material) : ''
    return `${base}|pom_${stepCount}`
  }

  material.onBeforeCompile = (shader, renderer) => {
    if (typeof prevCompile === 'function') prevCompile.call(material, shader, renderer)
    Object.assign(shader.uniforms, uniforms)

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vPomWorldPos;\nvarying vec3 vPomWorldNormal;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 pomWp = vec4(transformed, 1.0);
        vec3 pomWn = objectNormal;
        #ifdef USE_INSTANCING
          pomWp = instanceMatrix * pomWp;
          pomWn = mat3(instanceMatrix) * pomWn;
        #endif
        vPomWorldPos = (modelMatrix * pomWp).xyz;
        vPomWorldNormal = normalize(mat3(modelMatrix) * pomWn);`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uPomHeightMap;
        uniform float uPomScale;
        uniform float uPomMaxDist;
        varying vec3 vPomWorldPos;
        varying vec3 vPomWorldNormal;

        float evalPomOcclusion(vec3 worldPos, vec3 worldN) {
          float camDist = length(cameraPosition - worldPos);
          if (camDist > uPomMaxDist) return 1.0;
          vec3 vDir = normalize(cameraPosition - worldPos);
          // Steep cliff face triplanar-like UV projection so cracks stay sharp even on non-UV rock massifs
          vec2 baseUv = abs(worldN.y) > 0.72 ? worldPos.xz * 0.28 : vec2((worldPos.x + worldPos.z) * 0.28, worldPos.y * 0.42);
          vec2 p = vDir.xz * (uPomScale / max(0.35, abs(dot(vDir, worldN))));
          vec2 deltaUv = p / float(${stepCount});
          vec2 curUv = baseUv;
          float layerDepth = 1.0 / float(${stepCount});
          float curLayer = 0.0;
          float mapH = 1.0 - texture2D(uPomHeightMap, curUv).r;
          for (int i = 0; i < ${stepCount}; i++) {
            if (curLayer >= mapH) break;
            curUv -= deltaUv;
            mapH = 1.0 - texture2D(uPomHeightMap, curUv).r;
            curLayer += layerDepth;
          }
          float hFinal = texture2D(uPomHeightMap, curUv).r;
          float fade = 1.0 - smoothstep(uPomMaxDist * 0.65, uPomMaxDist, camDist);
          return mix(1.0, 0.66 + hFinal * 0.38, fade);
        }`
      )
      .replace(
        '#include <dithering_fragment>',
        `float pomFactor = evalPomOcclusion(vPomWorldPos, normalize(vPomWorldNormal));
        gl_FragColor.rgb *= pomFactor;
        #include <dithering_fragment>`
      )
  }

  material.needsUpdate = true
  return material
}
