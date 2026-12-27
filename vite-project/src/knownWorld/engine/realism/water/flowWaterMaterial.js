// Two-Phase Valve Flow-Map River Water Shader with Rapids, Pier & Waterfall Lip Foam (RS-08-02, RS-08-03, AC-08-c)
// Uses two half-cycle-offset advection phases blended by a triangle wave so flow loops smoothly with zero visible reset pop!

import * as THREE from 'three'
import { WORLD_WIDTH, WORLD_DEPTH, WORLD_RIVERS, WORLD_WATERFALLS, lonLatToXZ } from '../../../data/knownWorldGeography.js'

const MAX_FOAM_POINTS = 28

export function collectRiverFoamPoints() {
  const pts = []
  for (const wf of WORLD_WATERFALLS || []) {
    const xz = lonLatToXZ(wf.lon, wf.lat)
    pts.push(new THREE.Vector3(xz.x, xz.z, 1.35))
  }
  for (const r of WORLD_RIVERS || []) {
    for (const [bLon, bLat] of r.bridges || []) {
      const xz = lonLatToXZ(bLon, bLat)
      pts.push(new THREE.Vector3(xz.x, xz.z, 0.85))
    }
  }
  while (pts.length < MAX_FOAM_POINTS) {
    pts.push(new THREE.Vector3(9999, 9999, 0))
  }
  return pts.slice(0, MAX_FOAM_POINTS)
}

export function createFlowWaterMaterial(flowTexture, baseWaterTex, { foamOnly = false } = {}) {
  const foamPoints = collectRiverFoamPoints()

  const uniforms = {
    uFlowMap: { value: flowTexture },
    uBaseMap: { value: baseWaterTex },
    uTime: { value: 0 },
    uWorldSize: { value: new THREE.Vector2(WORLD_WIDTH, WORLD_DEPTH) },
    uSunDir: { value: new THREE.Vector3(-0.55, 0.72, 0.42).normalize() },
    uSunColor: { value: new THREE.Color('#fff0d4') },
    uDeepColor: { value: new THREE.Color('#0c2c42') },
    uShallowColor: { value: new THREE.Color('#276d92') },
    uFoamColor: { value: new THREE.Color('#e2f3fc') },
    uFoamPoints: { value: foamPoints },
    uFoamOnly: { value: foamOnly ? 1.0 : 0.0 },
  }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uFlowMap;
      uniform sampler2D uBaseMap;
      uniform float uTime;
      uniform vec2 uWorldSize;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uFoamColor;
      uniform vec3 uFoamPoints[${MAX_FOAM_POINTS}];
      uniform float uFoamOnly;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float rippleSample(vec2 p) {
        return vnoise(p * 3.8) * 0.65 + vnoise(p * 8.4 + 2.1) * 0.35;
      }

      void main() {
        // Sample world-space flow field (RG = downstream direction, B = speed)
        vec2 flowUv = (vWorldPos.xz + uWorldSize * 0.5) / uWorldSize;
        vec4 flowData = texture2D(uFlowMap, clamp(flowUv, 0.001, 0.999));
        vec2 flowDir = flowData.rg * 2.0 - 1.0;
        float flowLen = length(flowDir);
        if (flowLen > 0.05) flowDir /= flowLen;
        else flowDir = vec2(1.0, 0.0);
        float speed = max(0.25, flowData.b);

        // Two-phase Valve advection — triangle blend eliminates cycle reset pop (AC-08-c)
        float cycle = uTime * (0.28 + speed * 0.34);
        float phase0 = fract(cycle);
        float phase1 = fract(cycle + 0.5);
        float flowBlend = abs(2.0 * phase0 - 1.0);

        vec2 worldTile = vWorldPos.xz * 0.72;
        vec2 adv0 = worldTile - flowDir * (phase0 * 1.45);
        vec2 adv1 = worldTile - flowDir * (phase1 * 1.45);

        float r0 = rippleSample(adv0);
        float r1 = rippleSample(adv1);
        float rMix = mix(r0, r1, flowBlend);

        // Perturbed normal from advected ripple gradient
        float rX = mix(rippleSample(adv0 + vec2(0.08, 0.0)), rippleSample(adv1 + vec2(0.08, 0.0)), flowBlend);
        float rZ = mix(rippleSample(adv0 + vec2(0.0, 0.08)), rippleSample(adv1 + vec2(0.0, 0.08)), flowBlend);
        vec3 normal = normalize(vec3((rMix - rX) * 1.8, 1.0, (rMix - rZ) * 1.8));

        // Bank-to-center bathymetry across river ribbon (vUv.y = 0..1)
        float bankEdge = abs(vUv.y - 0.5) * 2.0;
        vec3 baseCol = mix(uDeepColor, uShallowColor, 0.35 + (1.0 - bankEdge) * 0.45);

        if (uFoamOnly > 0.5) {
          vec3 texCol = texture2D(uBaseMap, vec2(vUv.x - uTime * 0.14, vUv.y)).rgb;
          baseCol = mix(baseCol, texCol, 0.75);
        }

        // Specular glint & Fresnel sheen
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 sunDir = normalize(uSunDir);
        vec3 halfVec = normalize(sunDir + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 64.0) * 0.42;
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0) * 0.24;

        // RS-08-03: Rapids foam + Bridge pier & waterfall lip foam
        float rapidsFoam = smoothstep(0.56, 0.88, speed * (0.68 + rMix * 0.58)) * 0.62;
        float bankFoam = smoothstep(0.78, 0.98, bankEdge) * smoothstep(0.45, 0.75, rMix) * 0.42;
        float obstacleFoam = 0.0;
        for (int i = 0; i < ${MAX_FOAM_POINTS}; i++) {
          float rad = uFoamPoints[i].z;
          if (rad <= 0.01) continue;
          float d = length(vWorldPos.xz - uFoamPoints[i].xy);
          float wake = (1.0 - smoothstep(0.08, rad, d)) * (0.55 + 0.45 * rMix);
          obstacleFoam = max(obstacleFoam, wake);
        }
        float foam = clamp(rapidsFoam + bankFoam + obstacleFoam * 0.85, 0.0, 0.88);

        vec3 col = baseCol * (0.72 + 0.36 * max(dot(normal, sunDir), 0.25));
        col += uSunColor * (spec + fresnel * 0.45);
        col = mix(col, uFoamColor, foam);

        float alpha = mix(0.86, 0.96, foam);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })

  return mat
}
