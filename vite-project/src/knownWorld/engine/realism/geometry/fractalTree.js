// Deterministic Recursive Fractal Tree Geometry Generator with 3 LODs (RS-02-01 to RS-02-06)
// Uses ring-based tapered tubes (NOT TubeGeometry), pipe-model radii (r_parent^2 ~= sum(r_child^2)),
// strict per-LOD vertex caps (LOD0 <= 4000, LOD1 <= 600, LOD2 <= 120), and emits terminal leaf anchors for RS-03!

import * as THREE from 'three'
import { mulberry32 } from '../materials/proceduralTextures.js'

const SPECIES_PARAMS = {
  pine: { L0: 0.62, r0: 0.088, splits: 3, angleDeg: [26, 38], lengthRatio: 0.66, spreadUp: 0.88 },
  broadleaf: { L0: 0.56, r0: 0.1, splits: 2, angleDeg: [28, 40], lengthRatio: 0.68, spreadUp: 0.52 },
  weirwood: { L0: 0.54, r0: 0.115, splits: 3, angleDeg: [30, 42], lengthRatio: 0.68, spreadUp: 0.42 },
  cypress: { L0: 0.72, r0: 0.072, splits: 2, angleDeg: [18, 28], lengthRatio: 0.66, spreadUp: 0.96 },
  jungle: { L0: 0.76, r0: 0.095, splits: 3, angleDeg: [32, 44], lengthRatio: 0.68, spreadUp: 0.36 },
}

const LOD_VERTEX_CAPS = {
  0: 4000,
  1: 600,
  2: 120,
}

function appendTaperedTube(positions, normals, uvs, indices, start, end, r0, r1, sides, uvV0, uvV1) {
  const dir = new THREE.Vector3().subVectors(end, start)
  const len = dir.length()
  if (len < 1e-4) return
  dir.divideScalar(len)

  const up = Math.abs(dir.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
  const right = new THREE.Vector3().crossVectors(up, dir).normalize()
  const forward = new THREE.Vector3().crossVectors(dir, right).normalize()

  const baseIdx = positions.length / 3
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    const nx = right.x * ca + forward.x * sa
    const ny = right.y * ca + forward.y * sa
    const nz = right.z * ca + forward.z * sa
    const u = i / sides

    // Bottom ring vertex
    positions.push(start.x + nx * r0, start.y + ny * r0, start.z + nz * r0)
    normals.push(nx, ny, nz)
    uvs.push(u, uvV0)

    // Top ring vertex
    positions.push(end.x + nx * r1, end.y + ny * r1, end.z + nz * r1)
    normals.push(nx, ny, nz)
    uvs.push(u, uvV1)
  }

  for (let i = 0; i < sides; i++) {
    const a = baseIdx + i * 2
    const b = a + 1
    const c = a + 2
    const d = a + 3
    indices.push(a, c, b, b, c, d)
  }
}

export function buildFractalTreeGeometry({
  species = 'broadleaf',
  seed = 1001,
  depth = 5,
  lod = 0,
} = {}) {
  const rng = mulberry32(seed)
  const cfg = SPECIES_PARAMS[species] || SPECIES_PARAMS.broadleaf
  const maxVerts = LOD_VERTEX_CAPS[lod] ?? 4000

  // Effective recursion depth & radial segments scaled cleanly by LOD (RS-02-05)
  const effectiveDepth =
    lod === 2 ? 1 : lod === 1 ? Math.max(2, Math.min(3, depth - 2)) : Math.max(3, Math.min(6, depth))
  const baseSides = lod === 2 ? 5 : lod === 1 ? 5 : 6

  const positions = []
  const normals = []
  const uvs = []
  const indices = []
  const leafAnchors = []

  const stack = [
    {
      start: new THREE.Vector3(0, 0, 0),
      dir: new THREE.Vector3((rng() - 0.5) * 0.08, 1, (rng() - 0.5) * 0.08).normalize(),
      length: cfg.L0 * (0.9 + rng() * 0.2),
      radius: cfg.r0 * (0.92 + rng() * 0.16),
      level: 0,
      vCoord: 0,
    },
  ]

  while (stack.length > 0) {
    const seg = stack.pop()
    const sides = seg.level === 0 ? baseSides : Math.max(4, baseSides - (seg.level >= 2 ? 1 : 0))
    const neededVerts = (sides + 1) * 2
    if (positions.length / 3 + neededVerts > maxVerts) {
      // Emit leaf anchor even if capped at vertex budget
      leafAnchors.push({ pos: seg.start.clone(), dir: seg.dir.clone(), scale: Math.max(0.24, seg.length * 1.4) })
      continue
    }

    const end = seg.start.clone().addScaledVector(seg.dir, seg.length)
    const rTip = seg.radius * (seg.level + 1 >= effectiveDepth ? 0.42 : 0.76)
    appendTaperedTube(
      positions,
      normals,
      uvs,
      indices,
      seg.start,
      end,
      seg.radius,
      rTip,
      sides,
      seg.vCoord,
      seg.vCoord + seg.length * 2.5
    )

    if (seg.level + 1 >= effectiveDepth) {
      leafAnchors.push({
        pos: end.clone(),
        dir: seg.dir.clone(),
        scale: Math.max(0.26, seg.length * 1.65),
      })
      continue
    }

    // Determine split count (2 or 3) and pipe-model child radii: r_parent^2 ~= sum(r_child^2)
    const nChildren = seg.level === 0 && lod === 0 ? cfg.splits : seg.level >= 3 ? 2 : (rng() > 0.55 ? Math.min(3, cfg.splits) : 2)
    const childRadius = rTip / Math.sqrt(nChildren)
    const childLen = seg.length * cfg.lengthRatio

    const ref = Math.abs(seg.dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
    const basisA = new THREE.Vector3().crossVectors(ref, seg.dir).normalize()
    const basisB = new THREE.Vector3().crossVectors(seg.dir, basisA).normalize()
    const azBase = rng() * Math.PI * 2

    for (let c = 0; c < nChildren; c++) {
      const az = azBase + (c / nChildren) * Math.PI * 2 + (rng() - 0.5) * 0.55
      const minDeg = cfg.angleDeg[0]
      const maxDeg = cfg.angleDeg[1]
      const theta = THREE.MathUtils.degToRad(minDeg + rng() * (maxDeg - minDeg))

      const outRadial = basisA.clone().multiplyScalar(Math.cos(az)).addScaledVector(basisB, Math.sin(az))
      const childDir = seg.dir
        .clone()
        .multiplyScalar(Math.cos(theta))
        .addScaledVector(outRadial, Math.sin(theta))
      // Gentle upward phototropism
      childDir.y += cfg.spreadUp * 0.14
      childDir.normalize()

      stack.push({
        start: end.clone(),
        dir: childDir,
        length: childLen * (0.86 + rng() * 0.28),
        radius: Math.max(0.008, childRadius * (0.94 + rng() * 0.12)),
        level: seg.level + 1,
        vCoord: seg.vCoord + seg.length * 2.5,
      })
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)

  return {
    geometry,
    leafAnchors,
    vertexCount: positions.length / 3,
    lod,
    species,
    seed,
  }
}
