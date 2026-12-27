// Volumetric Smoke & Fire Plume Module (C-08: FR-C-080 through FR-C-083)
// Purpose: Renders 3D raymarched noise volumetric smoke inside a bounding box at ultra (64 steps)
// and high (32 steps, early exit at opacity > 0.95), soft depth-faded particle billboards at
// medium, and off at low. Strictly activates ONLY on fire/destruction events (FR-C-083).
// Tier: ultra (64 steps), high (32 steps), medium (billboards), low (off).
// Dependencies: three, knownWorldGeography.js.

import * as THREE from 'three'
import { lonLatToXZ } from '../../data/knownWorldGeography'

const VOL_VERT = `
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

function buildVolFrag(steps) {
  return `
    uniform float uTime;
    uniform float uDensity;
    uniform vec3 uSmokeColor;
    uniform vec3 uEmberColor;
    varying vec3 vWorldPos;
    varying vec3 vLocalPos;

    float hash3(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise3(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
            mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
            mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }

    void main() {
      vec3 rayDir = normalize(vWorldPos - cameraPosition);
      vec3 p = vLocalPos;
      float stepSize = 1.6 / ${steps.toFixed(1)};
      vec4 accum = vec4(0.0);

      for (int i = 0; i < ${steps}; i++) {
        if (accum.a > 0.95) break; // FR-C-081 early exit
        vec3 sampleP = p + rayDir * (float(i) * stepSize * 0.45);
        float radial = length(sampleP.xz) * 1.45;
        float heightFade = smoothstep(0.65, -0.45, sampleP.y) * smoothstep(-0.6, -0.1, sampleP.y);
        float shape = max(0.0, (1.0 - radial) * heightFade);
        if (shape > 0.02) {
          float n = noise3(sampleP * 2.8 - vec3(0.0, uTime * 0.65, 0.0));
          float d = shape * n * uDensity * 0.22;
          vec3 col = mix(uSmokeColor, uEmberColor, smoothstep(0.3, -0.45, sampleP.y) * n);
          accum.rgb += (1.0 - accum.a) * col * d;
          accum.a += (1.0 - accum.a) * d;
        }
      }
      if (accum.a < 0.01) discard;
      gl_FragColor = vec4(accum.rgb, min(0.76, accum.a));
    }
  `
}

export function createVolumetricSmokeSystem() {
  const group = new THREE.Group()
  group.name = 'realism-volumetric-smoke'
  group.visible = false

  let activeMesh = null
  let billboards = []
  let enabled = false
  let boundCtx = null
  let isFireActive = false
  let fireWorldPos = new THREE.Vector3()

  function enable(ctx, tier = 'high') {
    disable()
    if (tier === 'low' || !ctx?.scene) return
    boundCtx = ctx
    enabled = true
    ctx.scene.add(group)

    if (tier === 'ultra' || tier === 'high') {
      const steps = tier === 'ultra' ? 64 : 32 // FR-C-081
      const geo = new THREE.BoxGeometry(4.8, 4.2, 4.8)
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDensity: { value: 1.0 },
          uSmokeColor: { value: new THREE.Color('#1f1917') },
          uEmberColor: { value: new THREE.Color('#ea580c') },
        },
        vertexShader: VOL_VERT,
        fragmentShader: buildVolFrag(steps),
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
      })
      activeMesh = new THREE.Mesh(geo, mat)
      group.add(activeMesh)
    } else if (tier === 'medium') {
      // Soft particle billboards (FR-C-082)
      const geo = new THREE.PlaneGeometry(2.6, 2.6)
      const mat = new THREE.MeshBasicMaterial({
        color: '#2a2220',
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Mesh(geo, mat)
        b.userData.offset = i
        group.add(b)
        billboards.push(b)
      }
    }
  }

  // FR-C-083: Strictly driven by active historical fire/destruction state; zero smoke when no fire
  function syncFromHistory(histState) {
    if (!enabled) return
    const ev = histState?.active ? histState.currentEvent : null
    if (!ev) {
      isFireActive = false
      group.visible = false
      return
    }
    const isDoom = ev.id?.startsWith('doom-')
    const isBurning =
      isDoom ||
      (ev.castleStates || []).some((c) => c.state === 'burning' || c.state === 'destroyed') ||
      (histState.worldState?.activeRuins || []).some((r) => r.id === ev.locationId && r.state === 'DESTROYED')

    if (!isBurning) {
      isFireActive = false
      group.visible = false
      return
    }

    isFireActive = true
    group.visible = true
    // Anchor at active location (or Valyria for Doom events)
    const loc = histState.worldState?.structures?.[ev.locationId]
    const xz = isDoom
      ? lonLatToXZ(22.8, -11.4)
      : loc
        ? lonLatToXZ(loc.lon ?? 0, loc.lat ?? 0)
        : lonLatToXZ(0, 0)
    fireWorldPos.set(xz.x, 2.1, xz.z)
    group.position.copy(fireWorldPos)

    if (activeMesh?.material?.uniforms) {
      const isWildfire = ev.id === 'wot5k-blackwater' || ev.id === 'return-cersei-sept-daenerys-sails'
      activeMesh.material.uniforms.uEmberColor.value.set(isWildfire ? '#22c55e' : '#ea580c')
      activeMesh.material.uniforms.uDensity.value = isDoom ? 1.35 : 0.92
    }
  }

  function update(timeSec, camera) {
    if (!enabled || !isFireActive) return
    if (activeMesh?.material?.uniforms) {
      activeMesh.material.uniforms.uTime.value = timeSec
    }
    if (billboards.length > 0 && camera) {
      for (const b of billboards) {
        const i = b.userData.offset
        const cyc = (timeSec * 0.25 + i / billboards.length) % 1
        b.position.set(Math.sin(i * 2.1 + timeSec * 0.4) * 1.1, cyc * 3.4 - 0.8, Math.cos(i * 1.7) * 1.1)
        b.scale.setScalar(0.6 + cyc * 1.1)
        b.quaternion.copy(camera.quaternion)
      }
    }
  }

  function disable() {
    enabled = false
    isFireActive = false
    group.visible = false
    if (activeMesh) {
      group.remove(activeMesh)
      activeMesh.geometry?.dispose?.()
      activeMesh.material?.dispose?.()
      activeMesh = null
    }
    if (billboards.length > 0) {
      billboards[0].geometry?.dispose?.()
      billboards[0].material?.dispose?.()
      for (const b of billboards) group.remove(b)
      billboards = []
    }
    if (boundCtx?.scene) boundCtx.scene.remove(group)
    boundCtx = null
  }

  return {
    enable,
    syncFromHistory,
    update,
    disable,
    getActiveFirePosition: () => (isFireActive ? fireWorldPos : null),
    isEnabled: () => enabled,
    dispose: disable,
  }
}
