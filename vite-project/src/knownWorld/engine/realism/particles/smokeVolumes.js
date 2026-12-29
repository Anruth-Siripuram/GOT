// Volumetric Raymarched Smoke Volumes & Medium-Tier Billboard Fallback at Fire/Lava Sources (RS-X8-01 to RS-X8-04)
// Sources: Valyria / Fourteen Flames, Dragonstone volcanic forge, and active burning ruins from HistoricalWorldStateEngine.

import * as THREE from 'three'
import { lonLatToXZ } from '../../../data/knownWorldGeography.js'

const PERMANENT_FIRE_SOURCES = [
  { id: 'valyria-smoke', lon: 22.8, lat: -11.4, color: '#2b2422', density: 0.78, scale: 3.6 },
  { id: 'dragonstone-forge', lon: -30.5, lat: 15.8, color: '#3b3938', density: 0.42, scale: 1.7 },
  { id: 'harrenhal-ash', lon: -41.4, lat: 18.8, color: '#262426', density: 0.34, scale: 1.45 },
]

function buildVolumetricSmokeMaterial(steps) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSmokeColor: { value: new THREE.Color('#2d2725') },
      uEmberColor: { value: new THREE.Color('#d94d14') },
      uDensity: { value: 0.65 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSmokeColor;
      uniform vec3 uEmberColor;
      uniform float uDensity;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      float hash31(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i);
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        float nx00 = mix(n000, n100, f.x);
        float nx10 = mix(n010, n110, f.x);
        float nx01 = mix(n001, n101, f.x);
        float nx11 = mix(n011, n111, f.x);
        return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
      }

      void main() {
        const int STEPS = ${steps};
        vec3 rayDir = normalize(vWorldPos - cameraPosition);
        vec3 p = vLocalPos;
        float stepLen = 1.6 / float(STEPS);
        float accumAlpha = 0.0;
        vec3 accumColor = vec3(0.0);

        for (int i = 0; i < STEPS; i++) {
          // Tapered rising smoke plume inside [-0.5, 0.5] cube
          float hNorm = clamp(p.y + 0.5, 0.0, 1.0);
          float rad = length(p.xz) / max(0.18, 0.28 + hNorm * 0.34);
          if (rad < 1.0 && p.y >= -0.5 && p.y <= 0.5) {
            float n = noise3(p * 3.8 - vec3(0.0, uTime * 0.55, 0.0));
            float edge = (1.0 - rad * rad) * (1.0 - hNorm * 0.72);
            float d = clamp((n - 0.32) * edge * uDensity * stepLen * 3.2, 0.0, 0.4);
            vec3 c = mix(uEmberColor * 0.7, uSmokeColor, smoothstep(0.02, 0.38, hNorm));
            accumColor += (1.0 - accumAlpha) * c * d;
            accumAlpha += (1.0 - accumAlpha) * d;
            if (accumAlpha > 0.95) break; // RS-X8-01 early exit
          }
          p -= rayDir * stepLen;
        }

        if (accumAlpha <= 0.01) discard;
        gl_FragColor = vec4(accumColor / max(0.01, accumAlpha), accumAlpha * 0.78);
      }
    `,
  })
}

export function createSmokeVolumesSystem({ worldGroup, realismContext, sampleSurfaceYFn }) {
  const group = new THREE.Group()
  group.name = 'realism-smoke-volumes'
  worldGroup.add(group)

  const boxGeo = new THREE.BoxGeometry(1, 1.4, 1)
  boxGeo.translate(0, 0.7, 0)
  const billboardGeo = new THREE.PlaneGeometry(1.4, 1.8)
  billboardGeo.translate(0, 0.9, 0)

  let activePlumes = []
  let localClock = 0

  function clearPlumes() {
    for (const p of activePlumes) {
      group.remove(p.mesh)
      p.material.dispose()
    }
    activePlumes = []
  }

  function rebuild(extraFireSources = [], dispScale = 1.0) {
    clearPlumes()
    const cfg = realismContext.getParams().smoke
    if (!cfg.enabled) return

    const sources = [...PERMANENT_FIRE_SOURCES, ...(extraFireSources || [])].slice(0, 8)
    for (const src of sources) {
      const xz = typeof src.x === 'number' ? { x: src.x, z: src.z } : lonLatToXZ(src.lon, src.lat)
      const baseY =
        typeof sampleSurfaceYFn === 'function' && typeof src.lat === 'number'
          ? sampleSurfaceYFn(src.lat, src.lon, dispScale)
          : 0.55

      let mesh
      let material
      if (cfg.volumetric) {
        material = buildVolumetricSmokeMaterial(cfg.steps)
        material.uniforms.uSmokeColor.value.set(src.color || '#2c2624')
        material.uniforms.uDensity.value = src.density ?? 0.65
        mesh = new THREE.Mesh(boxGeo, material)
      } else {
        // RS-X8-02 medium tier billboard fallback
        material = new THREE.MeshBasicMaterial({
          color: src.color || '#36302d',
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
        mesh = new THREE.Mesh(billboardGeo, material)
      }

      const sc = src.scale || 2.0
      mesh.position.set(xz.x, baseY + 0.15, xz.z)
      mesh.scale.set(sc, sc * 1.15, sc)
      group.add(mesh)
      activePlumes.push({ src, x: xz.x, z: xz.z, mesh, material, volumetric: cfg.volumetric })
    }
  }

  // RS-S-18: Pre-allocated fire position pool & frustum scratch objects (zero per-frame allocations!)
  const _firePosPool = Array.from({ length: 8 }, () => new THREE.Vector3())
  const _firePosOut = []
  const _frustum = new THREE.Frustum()
  const _projScreen = new THREE.Matrix4()
  const _sphere = new THREE.Sphere()

  function update(dt, camera, camDistance, reducedMotion = false) {
    const cfg = realismContext.getParams().smoke
    if (!cfg.enabled || activePlumes.length === 0 || camDistance >= 52) {
      group.visible = false
      return
    }
    group.visible = true
    if (!reducedMotion) {
      localClock += Math.min(0.05, Math.max(0.001, dt))
    }
    if (camera) {
      _projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      _frustum.setFromProjectionMatrix(_projScreen)
    }
    for (let i = 0; i < activePlumes.length; i++) {
      const p = activePlumes[i]
      if (camera) {
        _sphere.center.set(p.x, p.mesh.position.y, p.z)
        _sphere.radius = (p.src.scale || 2.0) * 1.8
        p.mesh.visible = _frustum.intersectsSphere(_sphere)
        if (!p.mesh.visible) continue
      }
      if (p.volumetric) {
        p.material.uniforms.uTime.value = localClock
      } else if (camera) {
        p.mesh.lookAt(camera.position.x, p.mesh.position.y, camera.position.z)
      }
    }
  }

  function getActiveFireWorldPositions() {
    _firePosOut.length = 0
    for (let i = 0; i < activePlumes.length && i < _firePosPool.length; i++) {
      const p = activePlumes[i]
      _firePosPool[i].set(p.x, p.mesh.position.y + 0.6, p.z)
      _firePosOut.push(_firePosPool[i])
    }
    return _firePosOut
  }

  function dispose() {
    clearPlumes()
    boxGeo.dispose()
    billboardGeo.dispose()
    worldGroup.remove(group)
  }

  return {
    rebuild,
    update,
    getActiveFireWorldPositions,
    dispose,
  }
}
