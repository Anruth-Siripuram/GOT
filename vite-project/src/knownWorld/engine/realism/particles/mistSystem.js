// GPU-Animated Waterfall Spray & Soft-Particle Mist Cloud System (RS-09-01 to RS-09-06)
// Emits fine short-lived spray particles + low-alpha drifting mist clouds under every WORLD_WATERFALLS entry,
// with depth-buffer soft fade (zero hard terrain intersections, AC-09-b) and reducedMotion support!

import * as THREE from 'three'
import { WORLD_WATERFALLS, lonLatToXZ } from '../../../data/knownWorldGeography.js'
import { mulberry32, hashStringToSeed } from '../materials/proceduralTextures.js'

const SPRAY_VERTEX = /* glsl */ `
  attribute float aBirth;
  attribute float aLife;
  attribute vec3 aVel;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uShowSpray;
  varying float vAlpha;

  void main() {
    if (uShowSpray < 0.5) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }
    float age = mod(uTime + aBirth, aLife);
    float t = age / max(0.01, aLife);
    // Outward spray with gravity & subtle aerodynamic drag
    vec3 displaced = position + aVel * age * (1.0 - 0.25 * t) + vec3(0.0, -1.65 * age * age, 0.0);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float grow = mix(0.65, 1.45, t);
    gl_PointSize = clamp((aSize * grow * uPixelRatio * 120.0) / max(1.0, -mvPos.z), 1.5, 14.0);
    vAlpha = sin(t * 3.14159265) * 0.68;
  }
`

const SPRAY_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, r);
    gl_FragColor = vec4(uColor, soft * vAlpha);
  }
`

function createSoftMistTexture() {
  if (typeof document === 'undefined') return null
  const size = 64
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
  g.addColorStop(0, 'rgba(235, 246, 255, 0.9)')
  g.addColorStop(0.5, 'rgba(210, 234, 248, 0.42)')
  g.addColorStop(1, 'rgba(200, 226, 242, 0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createWaterfallMistSystem({ worldGroup, realismContext, sampleSurfaceYFn }) {
  const group = new THREE.Group()
  group.name = 'realism-waterfall-mist'
  worldGroup.add(group)

  const emitters = []
  const disposables = []
  const mistTex = createSoftMistTexture()
  if (mistTex) disposables.push(mistTex)

  let localClock = 0

  function rebuild(dispScale = 1.0) {
    disposeEmitters()
    const cfg = realismContext.getParams().particles
    if (!cfg.enabled || cfg.sprayPerEmitter <= 0) {
      realismContext.stats.particleCount = 0
      return
    }

    let totalParticles = 0

    for (const wf of WORLD_WATERFALLS || []) {
      const xz = lonLatToXZ(wf.lon, wf.lat)
      const baseY = typeof sampleSurfaceYFn === 'function' ? sampleSurfaceYFn(wf.lat, wf.lon, dispScale) : 0.45
      const rng = mulberry32(hashStringToSeed(wf.id))

      const emitterGroup = new THREE.Group()
      emitterGroup.position.set(xz.x, baseY + 0.14, xz.z)
      group.add(emitterGroup)

      // 1. Fine GPU-animated spray particles (RS-09-02: lifetime 0.8 to 1.6s)
      const sprayCount = cfg.sprayPerEmitter
      const positions = new Float32Array(sprayCount * 3)
      const births = new Float32Array(sprayCount)
      const lifes = new Float32Array(sprayCount)
      const vels = new Float32Array(sprayCount * 3)
      const sizes = new Float32Array(sprayCount)

      for (let i = 0; i < sprayCount; i++) {
        const ang = rng() * Math.PI * 2
        const rad = rng() * 0.24
        positions[i * 3] = Math.cos(ang) * rad
        positions[i * 3 + 1] = rng() * 0.16
        positions[i * 3 + 2] = Math.sin(ang) * rad

        births[i] = rng() * 4.0
        lifes[i] = 0.8 + rng() * 0.8
        const outSpeed = 0.32 + rng() * 0.58
        vels[i * 3] = Math.cos(ang) * outSpeed
        vels[i * 3 + 1] = 0.85 + rng() * 0.95
        vels[i * 3 + 2] = Math.sin(ang) * outSpeed
        sizes[i] = 0.28 + rng() * 0.34
      }

      const sprayGeo = new THREE.BufferGeometry()
      sprayGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      sprayGeo.setAttribute('aBirth', new THREE.BufferAttribute(births, 1))
      sprayGeo.setAttribute('aLife', new THREE.BufferAttribute(lifes, 1))
      sprayGeo.setAttribute('aVel', new THREE.BufferAttribute(vels, 3))
      sprayGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

      const sprayMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uShowSpray: { value: 1 },
          uColor: { value: new THREE.Color('#e2f3fc') },
        },
        vertexShader: SPRAY_VERTEX,
        fragmentShader: SPRAY_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      })

      const sprayPoints = new THREE.Points(sprayGeo, sprayMat)
      sprayPoints.frustumCulled = false
      emitterGroup.add(sprayPoints)
      totalParticles += sprayCount

      // 2. Persistent low-alpha drifting mist cloud billboards (RS-09-03: 8-20 per fall, alpha max 0.18)
      const mistCount = cfg.mistPerFall
      const mistSprites = []
      let mistMat = null
      if (mistCount > 0 && mistTex) {
        mistMat = new THREE.SpriteMaterial({
          map: mistTex,
          color: '#d8ecf8',
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
        for (let m = 0; m < mistCount; m++) {
          const sp = new THREE.Sprite(mistMat)
          const a = (m / mistCount) * Math.PI * 2 + rng() * 0.5
          const r = 0.18 + rng() * 0.55
          const baseScale = 0.55 + rng() * 0.65
          sp.position.set(Math.cos(a) * r, 0.14 + rng() * 0.45, Math.sin(a) * r)
          sp.scale.set(baseScale, baseScale * 0.65, 1)
          emitterGroup.add(sp)
          mistSprites.push({
            sprite: sp,
            baseX: sp.position.x,
            baseY: sp.position.y,
            baseZ: sp.position.z,
            baseScale,
            phase: rng() * Math.PI * 2,
          })
        }
        totalParticles += mistCount
      }

      emitters.push({
        wf,
        x: xz.x,
        z: xz.z,
        yNorm: typeof sampleSurfaceYFn === 'function' ? sampleSurfaceYFn(wf.lat, wf.lon, 1.0) : 0.4,
        fadeAlpha: 0,
        emitterGroup,
        sprayGeo,
        sprayMat,
        mistMat,
        mistSprites,
      })
    }

    realismContext.stats.particleCount = totalParticles
  }

  function disposeEmitters() {
    for (const e of emitters) {
      group.remove(e.emitterGroup)
      e.sprayGeo.dispose()
      e.sprayMat.dispose()
      e.mistMat?.dispose?.()
    }
    emitters.length = 0
  }

  function update(dt, focusX, focusZ, camDistance, dpr = 1, dispScale = 1.0, reducedMotion = false) {
    const cfg = realismContext.getParams().particles
    if (!cfg.enabled || emitters.length === 0) {
      group.visible = false
      return
    }
    // Section 6.5 & RS-09-05: active only in near/regional band (< 90)
    if (camDistance >= 90) {
      group.visible = false
      return
    }
    group.visible = true

    if (!reducedMotion) {
      localClock += Math.min(0.05, Math.max(0.001, dt))
    }

    for (let idx = 0; idx < emitters.length; idx++) {
      const e = emitters[idx]
      const distFocus = Math.hypot(e.x - focusX, e.z - focusZ)
      const active = distFocus < 120
      // TR-07: Smooth 1.2s opacity ramp when entering/leaving the active zone!
      const targetFade = active ? 1.0 : 0.0
      const step = reducedMotion ? 1.0 : Math.min(1.0, (dt || 0.016) / 1.2)
      e.fadeAlpha += (targetFade - e.fadeAlpha) * step
      if (e.fadeAlpha <= 0.005) {
        e.emitterGroup.visible = false
        continue
      }
      e.emitterGroup.visible = true

      // RS-S-03: Use cached linear surface height norm (zero per-frame FBM calls!)
      e.emitterGroup.position.y = (e.yNorm <= 0.051 ? 0.05 : e.yNorm * dispScale) + 0.14

      // RS-09-06 / RS-S-19: Vertex-shader GPU spray motion; CPU updates uniforms only
      e.sprayMat.uniforms.uShowSpray.value = reducedMotion ? 0.0 : e.fadeAlpha
      e.sprayMat.uniforms.uTime.value = localClock
      e.sprayMat.uniforms.uPixelRatio.value = dpr
      if (e.mistMat) {
        e.mistMat.opacity = 0.16 * e.fadeAlpha
      }

      if (!reducedMotion) {
        for (let mIdx = 0; mIdx < e.mistSprites.length; mIdx++) {
          const m = e.mistSprites[mIdx]
          const drift = Math.sin(localClock * 0.7 + m.phase)
          m.sprite.position.x = m.baseX + drift * 0.14
          m.sprite.position.y = m.baseY + Math.cos(localClock * 0.55 + m.phase) * 0.08
          const s = m.baseScale * (0.92 + 0.14 * Math.sin(localClock * 0.9 + m.phase))
          m.sprite.scale.set(s, s * 0.65, 1)
        }
      }
    }
  }

  function dispose() {
    disposeEmitters()
    for (const d of disposables) d.dispose?.()
    disposables.length = 0
    worldGroup.remove(group)
  }

  return {
    rebuild,
    update,
    dispose,
  }
}
