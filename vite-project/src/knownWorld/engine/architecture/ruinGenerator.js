// Reusable Ancient Ruin & Structural Weathering Generator
// Builds recognizable architectural remains with configurable damage levels
// ('pristine' | 'damaged' | 'ruined' | 'cataclysm') so ancient fortresses and cities
// keep their authentic silhouette rather than turning into generic stone piles.

import * as THREE from 'three'
import { addPart } from './architecturePrimitives.js'

export function addBrokenTower(g, m, x, y, z, radius, fullHeight, mat, stage = 0.3, opts = {}) {
  const damage = opts.damage ?? 0.55 // 0 = intact, 1 = heavily shattered
  const tiltX = opts.rx ?? (damage > 0.3 ? (opts.tiltSign || 1) * 0.09 * damage : 0)
  const tiltZ = opts.rz ?? (damage > 0.3 ? -(opts.tiltSign || 1) * 0.11 * damage : 0)
  const remainingH = Math.max(0.24, fullHeight * (1 - damage * 0.42))

  // Lower intact masonry shaft
  addPart(
    g,
    new THREE.CylinderGeometry(radius * (0.94 - damage * 0.08), radius * 1.08, remainingH, opts.sides || 8),
    mat,
    x,
    y + remainingH * 0.5,
    z,
    stage,
    { rx: tiltX, rz: tiltZ }
  )

  // Jagged fractured parapet tooth segments around the broken rim
  const teeth = opts.teeth || 3
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2 + (opts.seed || 0)
    const th = 0.14 + ((i * 37) % 10) * 0.018
    addPart(
      g,
      new THREE.BoxGeometry(radius * 0.55, th, radius * 0.34),
      mat,
      x + Math.cos(a) * radius * 0.58,
      y + remainingH + th * 0.35,
      z + Math.sin(a) * radius * 0.58,
      stage + 0.06,
      { ry: -a, rx: tiltX * 1.2, rz: tiltZ * 1.2, detailLevel: 'fine' }
    )
  }

  // Fallen masonry blocks at the tower's base
  if (damage >= 0.4) {
    addRubbleField(g, m, x + radius * 1.1, y + 0.04, z + radius * 0.65, radius * 1.15, mat, stage + 0.08, 3)
  }
}

export function addCollapsedArch(g, m, x, y, z, span, height, mat, stage = 0.3, opts = {}) {
  const ry = opts.ry || 0
  const half = span * 0.42
  const cos = Math.cos(ry)
  const sin = Math.sin(ry)

  // Two surviving stone piers
  addPart(
    g,
    new THREE.BoxGeometry(0.16, height, 0.16),
    mat,
    x - cos * half,
    y + height * 0.5,
    z + sin * half,
    stage,
    { ry }
  )
  addPart(
    g,
    new THREE.BoxGeometry(0.16, height * 0.78, 0.16),
    mat,
    x + cos * half,
    y + height * 0.39,
    z - sin * half,
    stage + 0.03,
    { ry, rz: -0.09 }
  )

  // Broken cantilever lintel / half-arch jutting out over the gap
  addPart(
    g,
    new THREE.BoxGeometry(span * 0.52, 0.11, 0.18),
    mat,
    x - cos * (half * 0.45),
    y + height + 0.03,
    z + sin * (half * 0.45),
    stage + 0.06,
    { ry, rz: -0.14 }
  )
}

export function addRubbleField(g, _m, x, y, z, radius, mat, stage = 0.28, count = 4) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + x * 2.1
    const r = radius * (0.35 + ((i * 53) % 10) * 0.065)
    const sx = 0.1 + ((i * 29) % 7) * 0.025
    const sy = 0.06 + ((i * 19) % 5) * 0.022
    const sz = 0.09 + ((i * 41) % 6) * 0.025
    addPart(
      g,
      new THREE.DodecahedronGeometry(Math.max(sx, sy, sz) * 0.72, 0),
      mat,
      x + Math.cos(a) * r,
      y + sy * 0.45,
      z + Math.sin(a) * r,
      stage + i * 0.02,
      { rx: i * 0.4, ry: a, rz: (i % 2 ? 1 : -1) * 0.35, detailLevel: 'fine' }
    )
  }
}

export function addFallenStatue(g, m, x, y, z, mat, stage = 0.36, ry = 0.4) {
  // Broken stone pedestal
  addPart(g, new THREE.BoxGeometry(0.24, 0.16, 0.24), mat, x, y + 0.08, z, stage, { ry, detailLevel: 'fine' })
  // Toppled weathered figure / dragon monolith lying beside pedestal
  addPart(
    g,
    new THREE.CylinderGeometry(0.065, 0.095, 0.44, 6),
    mat,
    x + Math.cos(ry) * 0.26,
    y + 0.08,
    z + Math.sin(ry) * 0.26,
    stage + 0.04,
    { rx: Math.PI * 0.46, ry: ry + 0.3, detailLevel: 'fine' }
  )
}

export function addOvergrownVines(g, m, x, y, z, radius, stage = 0.45, count = 3) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + z
    addPart(
      g,
      new THREE.DodecahedronGeometry(0.11 + (i % 2) * 0.04, 0),
      m.greenery,
      x + Math.cos(a) * radius,
      y + 0.08,
      z + Math.sin(a) * radius,
      stage,
      { detailLevel: 'fine' }
    )
  }
}

export function addVolcanicFissure(g, m, x, y, z, length, ry = 0, stage = 0.2, glowing = true) {
  addPart(
    g,
    new THREE.BoxGeometry(length, 0.045, 0.11),
    glowing ? m.lava : m.obsidian,
    x,
    y + 0.025,
    z,
    stage,
    { ry, isTorch: glowing, noShadow: glowing }
  )
}
