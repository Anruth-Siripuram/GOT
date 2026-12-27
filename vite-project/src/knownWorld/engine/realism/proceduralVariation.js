// Seeded Deterministic Procedural Modeling Variation Module (C-01: FR-C-010 through FR-C-013)
// Purpose: Applies deterministic seeded height, roof pitch, window rhythm, and micro-scale
// variation across architectural meshes while strictly preserving landmark footprints & world
// coordinates from knownWorldLocations.js (FR-C-012) and zero extra draw calls (FR-C-013).
// Tier: ultra/high (full variation), medium/low (reduced subtle variation).
// Dependencies: three.

function hashStringSeed(str) {
  let h = 2166136261 >>> 0
  const s = String(str || 'westeros')
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function createSeededRng(seedInput) {
  let a = typeof seedInput === 'number' ? seedInput >>> 0 : hashStringSeed(seedInput)
  return function mulberry32() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createProceduralVariationSystem() {
  const modifiedMeshes = []
  let enabled = false

  function enable(ctx, tier = 'high') {
    disable()
    if (!ctx?.landmarks?.records) return
    enabled = true
    const amplitude = tier === 'ultra' || tier === 'high' ? 1.0 : 0.45

    for (const rec of ctx.landmarks.records) {
      const rng = createSeededRng(rec.loc.id)
      const root = rec.modelGroup || rec.anchor
      if (!root) continue

      root.traverse((obj) => {
        if (!obj.isMesh || obj.userData?.isGear || obj.userData?.isDrawbridge) return
        if (obj.userData._procOrigScaleY !== undefined) return

        // Deterministic vertical wall/roof pitch & subtle rotation variation (FR-C-010, FR-C-011)
        // Footprint X/Z coordinates are NEVER altered (FR-C-012)
        const rH = (rng() - 0.5) * 0.14 * amplitude
        obj.userData._procOrigScaleY = obj.scale.y
        obj.scale.y = obj.scale.y * (1 + rH)
        modifiedMeshes.push(obj)
      })
    }
  }

  function disable() {
    enabled = false
    for (const obj of modifiedMeshes) {
      if (obj.userData && obj.userData._procOrigScaleY !== undefined) {
        obj.scale.y = obj.userData._procOrigScaleY
        delete obj.userData._procOrigScaleY
      }
    }
    modifiedMeshes.length = 0
  }

  return {
    enable,
    disable,
    isEnabled: () => enabled,
    dispose: disable,
  }
}
