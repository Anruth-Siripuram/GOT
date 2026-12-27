// Back-Lit Leaf Translucency Shader Injection (RS-X5-01 to RS-X5-03)
// Adds warm green-gold forward scattering when viewing foliage toward the sun without shifting noon diffuse color.

import * as THREE from 'three'

export function applyLeafTranslucency(material, { power = 3.2, strength = 0.42 } = {}) {
  if (!material || material.userData?._leafTranslucency) return material

  const uniforms = {
    uTransSunDir: { value: new THREE.Vector3(-0.55, 0.72, 0.42).normalize() },
    uTransTint: { value: new THREE.Color('#9ec458') },
    uTransPower: { value: power },
    uTransStrength: { value: strength },
  }

  const prevCompile = material.onBeforeCompile
  const prevKey = material.customProgramCacheKey
  material.userData = { ...(material.userData || {}), _leafTranslucency: true, translucencyUniforms: uniforms }

  material.customProgramCacheKey = () => {
    const base = typeof prevKey === 'function' ? prevKey.call(material) : ''
    return `${base}|leaf_trans`
  }

  material.onBeforeCompile = (shader, renderer) => {
    if (typeof prevCompile === 'function') prevCompile.call(material, shader, renderer)
    Object.assign(shader.uniforms, uniforms)

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vTransWorldPos;\nvarying float vTransThickness;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vTransThickness = clamp(0.4 + uv.y * 0.6, 0.25, 1.0);
        vec4 transWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          transWp = instanceMatrix * transWp;
        #endif
        vTransWorldPos = (modelMatrix * transWp).xyz;`
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uTransSunDir;
        uniform vec3 uTransTint;
        uniform float uTransPower;
        uniform float uTransStrength;
        varying vec3 vTransWorldPos;
        varying float vTransThickness;`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 transView = normalize(cameraPosition - vTransWorldPos);
        float transBack = pow(clamp(dot(transView, -normalize(uTransSunDir)), 0.0, 1.0), uTransPower);
        // Zero shift at noon overhead viewing; warm backlit glow when sun is behind canopy (RS-X5-03)
        float lowSunGate = smoothstep(0.92, 0.25, normalize(uTransSunDir).y);
        gl_FragColor.rgb += diffuseColor.rgb * uTransTint * (transBack * vTransThickness * uTransStrength * (0.35 + 0.65 * lowSunGate));
        #include <dithering_fragment>`
      )
  }

  material.needsUpdate = true
  return material
}
