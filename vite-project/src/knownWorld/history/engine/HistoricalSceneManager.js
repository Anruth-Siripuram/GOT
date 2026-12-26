// Upgraded Geographically Anchored 3D Castle States & Phase-Synchronized Environmental FX
// - Multi-tongue spreading fire & emerald wildfire detonation flash
// - Rising smoke columns & glowing cinder sparks
// - Post-siege scorched ruin rings & blackened debris markers emerging in conclusion phase
// - Rising Wall ice blocks (construction) & shattering ice shards (Eastwatch breach)
// - Winterfell fire trench rings during the Battle of Winterfell
// - Sacred weirwood crimson glow & floating pale motes
// - Non-locking active scene spotlight beacon

import * as THREE from 'three'
import { lonLatToXZ } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'
import { FACTIONS } from '../historicalTerritories.js'
import { getLocationCoordsById } from '../historicalTimeline.js'

function disposeTree(obj) {
  obj.traverse((c) => {
    if (c.isMesh || c.isPoints || c.isLine) {
      c.geometry?.dispose?.()
      if (Array.isArray(c.material)) c.material.forEach((m) => m?.dispose?.())
      else c.material?.dispose?.()
    }
  })
}

export function createHistoricalSceneManager(parentGroup, budgets = null) {
  const group = new THREE.Group()
  group.name = 'historical-scene-effects'
  group.visible = false
  parentGroup.add(group)

  const isLowEnd = budgets?.maxParticleScale && budgets.maxParticleScale < 0.6
  let animatedItems = []
  let localFxTime = 0

  // Non-locking golden pulsing spotlight ring at the active scene's primary location
  const spotGroup = new THREE.Group()
  const spotRingGeo = new THREE.RingGeometry(1.75, 2.28, 36)
  spotRingGeo.rotateX(-Math.PI / 2)
  const spotRingMat = new THREE.MeshBasicMaterial({
    color: '#f5d07a',
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const spotRing = new THREE.Mesh(spotRingGeo, spotRingMat)
  const spotBeamGeo = new THREE.CylinderGeometry(0.16, 0.72, 6.2, 12, 1, true)
  spotBeamGeo.translate(0, 3.1, 0)
  const spotBeamMat = new THREE.MeshBasicMaterial({
    color: '#e6c56f',
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const spotBeam = new THREE.Mesh(spotBeamGeo, spotBeamMat)
  spotGroup.add(spotRing, spotBeam)
  spotGroup.visible = false
  group.add(spotGroup)

  let spotTargetLoc = null

  function clearSceneObjects() {
    for (const item of animatedItems) {
      group.remove(item.root)
      disposeTree(item.root)
    }
    animatedItems = []
    spotTargetLoc = null
    spotGroup.visible = false
  }

  function addCastleStateEffect(entry, fx = {}) {
    const loc = getLocationCoordsById(entry.locationId)
    if (!loc) return
    const xz = lonLatToXZ(loc.lon, loc.lat)
    const faction = FACTIONS[entry.faction] || FACTIONS.independent

    const root = new THREE.Group()
    root.position.set(xz.x, 0.35, xz.z)
    group.add(root)

    // Faction allegiance ring
    const ringGeo = new THREE.RingGeometry(1.05, 1.5, 28)
    ringGeo.rotateX(-Math.PI / 2)
    const ringMat = new THREE.MeshBasicMaterial({
      color: faction.color,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.position.y = 0.08
    root.add(ring)

    // Raised heraldic faction standard pole + pennant
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 2.35, 6),
      new THREE.MeshStandardMaterial({ color: '#d4b46b', metalness: 0.65, roughness: 0.35 })
    )
    pole.position.set(1.15, 1.18, 0)
    root.add(pole)

    const pennant = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 0.56),
      new THREE.MeshStandardMaterial({
        color: faction.color,
        emissive: faction.color,
        emissiveIntensity: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.45,
      })
    )
    pennant.position.set(1.65, 1.98, 0)
    root.add(pennant)

    let fxMesh = null
    let secondaryFlames = null
    let smokePuffs = null
    let ruinDisc = null
    let iceShards = null
    let fireTrench = null

    if (entry.state === 'burning' || entry.state === 'destroyed' || entry.state === 'wildfire') {
      const isWildfire = entry.state === 'wildfire'
      const flameColor = isWildfire ? '#22c55e' : '#ff5a14'
      const coreColor = isWildfire ? '#86efac' : '#fde047'

      const flameGeo = new THREE.ConeGeometry(0.95, 2.7, 8, 1, true)
      flameGeo.translate(0, 1.35, 0)
      const flameMat = new THREE.MeshBasicMaterial({
        color: flameColor,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      fxMesh = new THREE.Mesh(flameGeo, flameMat)
      root.add(fxMesh)

      // Multi-tongue spreading flames around burning cities/castles
      if (!isLowEnd) {
        secondaryFlames = []
        const subGeo = new THREE.ConeGeometry(0.45, 1.6, 6, 1, true)
        subGeo.translate(0, 0.8, 0)
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + 0.4
          const subMat = new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? coreColor : flameColor,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
          const sf = new THREE.Mesh(subGeo, subMat)
          sf.position.set(Math.cos(ang) * 0.82, 0.05, Math.sin(ang) * 0.82)
          root.add(sf)
          secondaryFlames.push({ mesh: sf, phase: i * 1.4 })
        }

        // Rising heavy smoke plumes
        smokePuffs = []
        const puffGeo = new THREE.SphereGeometry(0.52, 7, 7)
        const puffCount = fx.heavySmoke ? 6 : 4
        for (let i = 0; i < puffCount; i++) {
          const puffMat = new THREE.MeshBasicMaterial({
            color: isWildfire ? '#14532d' : '#1f1b18',
            transparent: true,
            opacity: 0.48,
            depthWrite: false,
          })
          const puff = new THREE.Mesh(puffGeo, puffMat)
          puff.position.set(Math.sin(i * 2.1) * 0.4, 1.2 + i * 0.65, Math.cos(i * 1.9) * 0.4)
          root.add(puff)
          smokePuffs.push({ mesh: puff, phase: i / puffCount })
        }
      }

      // Post-siege scorched ruin disc emerging as the battle concludes
      const ruinGeo = new THREE.CircleGeometry(1.75, 24)
      ruinGeo.rotateX(-Math.PI / 2)
      const ruinMat = new THREE.MeshBasicMaterial({
        color: isWildfire ? '#064e3b' : '#171311',
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
      ruinDisc = new THREE.Mesh(ruinGeo, ruinMat)
      ruinDisc.position.y = 0.05
      root.add(ruinDisc)
    } else if (entry.state === 'constructing' || entry.state === 'frozen' || entry.state === 'breached') {
      const iceGeo = new THREE.ConeGeometry(0.88, 2.85, 6)
      iceGeo.translate(0, 1.42, 0)
      const iceMat = new THREE.MeshStandardMaterial({
        color: entry.state === 'breached' ? '#38bdf8' : '#bae6fd',
        emissive: '#0284c7',
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.18,
        transparent: true,
        opacity: 0.84,
      })
      fxMesh = new THREE.Mesh(iceGeo, iceMat)
      root.add(fxMesh)

      // Shattering outward ice shards for the Fall of the Wall at Eastwatch!
      if (entry.state === 'breached' && !isLowEnd) {
        iceShards = []
        const shardGeo = new THREE.OctahedronGeometry(0.28, 0)
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2
          const shardMat = new THREE.MeshStandardMaterial({
            color: '#7dd3fc',
            emissive: '#0ea5e9',
            emissiveIntensity: 0.7,
            roughness: 0.18,
            transparent: true,
            opacity: 0.85,
          })
          const shard = new THREE.Mesh(shardGeo, shardMat)
          root.add(shard)
          iceShards.push({ mesh: shard, ang, speed: 1.4 + (i % 3) * 0.45, phase: i * 0.12 })
        }
      }
    } else if (entry.state === 'weirwood') {
      const crownGeo = new THREE.SphereGeometry(0.92, 12, 9)
      const crownMat = new THREE.MeshStandardMaterial({
        color: '#b91c1c',
        emissive: '#991b1b',
        emissiveIntensity: 0.65,
        roughness: 0.55,
      })
      fxMesh = new THREE.Mesh(crownGeo, crownMat)
      fxMesh.position.y = 1.72
      root.add(fxMesh)
    }

    // Battle of Winterfell defensive fire trench ring
    if (fx.fireTrenches && entry.locationId === 'winterfell') {
      const trenchGeo = new THREE.RingGeometry(1.75, 2.1, 36)
      trenchGeo.rotateX(-Math.PI / 2)
      const trenchMat = new THREE.MeshBasicMaterial({
        color: '#f97316',
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      fireTrench = new THREE.Mesh(trenchGeo, trenchMat)
      fireTrench.position.y = 0.12
      root.add(fireTrench)
    }

    animatedItems.push({
      root,
      loc,
      ring,
      pennant,
      fxMesh,
      secondaryFlames,
      smokePuffs,
      ruinDisc,
      iceShards,
      fireTrench,
      state: entry.state,
      phase: Math.random() * Math.PI * 2,
    })
  }

  function addBattleShockwave(marker, fx = {}) {
    const loc = getLocationCoordsById(marker.locationId)
    if (!loc) return
    const xz = lonLatToXZ(loc.lon, loc.lat)
    const root = new THREE.Group()
    root.position.set(xz.x, 0.4, xz.z)
    group.add(root)

    const col = fx.wildfireBlast ? '#22c55e' : marker.color || '#ef4444'
    const waveGeo = new THREE.RingGeometry(1.1, 1.72, 32)
    waveGeo.rotateX(-Math.PI / 2)
    const waveMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const wave = new THREE.Mesh(waveGeo, waveMat)
    root.add(wave)

    animatedItems.push({
      root,
      loc,
      wave,
      intensity: (marker.intensity || 1) * (fx.restrainedSomber ? 0.55 : 1),
      state: 'battle-wave',
      phase: Math.random() * Math.PI * 2,
    })
  }

  function setEvent(event, choreography = null, enabled = true) {
    clearSceneObjects()
    group.visible = Boolean(enabled && event)
    if (!group.visible) return

    const fx = choreography?.effects || {}
    const primaryLoc = getLocationCoordsById(event.locationId)
    if (primaryLoc) {
      spotTargetLoc = primaryLoc
      const xz = lonLatToXZ(primaryLoc.lon, primaryLoc.lat)
      spotGroup.position.set(xz.x, 0.45, xz.z)
      spotGroup.visible = true
    }

    for (const cs of event.castleStates || []) addCastleStateEffect(cs, fx)
    for (const bm of event.battleMarkers || []) addBattleShockwave(bm, fx)
  }

  function update(dt, dispScale, _timeSec, reducedMotion = false, phaseInfo = null) {
    if (!group.visible) return

    const animDt = Math.min(0.05, Math.max(0.001, dt))
    if (!reducedMotion) {
      localFxTime += animDt
    }
    const timeSec = localFxTime

    const sp = typeof phaseInfo?.sceneProgress === 'number' ? phaseInfo.sceneProgress : 0.5
    const isConcluding = phaseInfo?.phase === 'SCENE_CONCLUSION'
    // Fire & clash intensity ramps smoothly up from intro into engagement, then cools gently in conclusion
    const actionIntensity = isConcluding
      ? Math.max(0.35, 1 - (phaseInfo?.phaseProgress || 0) * 0.55)
      : Math.min(1, 0.25 + sp * 1.15)

    if (spotTargetLoc && spotGroup.visible) {
      const y = sampleSurfaceY(spotTargetLoc.lat, spotTargetLoc.lon, dispScale) + 0.36
      spotGroup.position.y = y
      const s = reducedMotion ? 1 : 0.94 + Math.sin(timeSec * 2.0) * 0.1
      spotRing.scale.set(s, s, s)
      spotBeamMat.opacity = (reducedMotion ? 0.2 : 0.16 + Math.sin(timeSec * 1.8) * 0.06) * (isConcluding ? 0.55 : 1)
    }

    for (const item of animatedItems) {
      const baseY = sampleSurfaceY(item.loc.lat, item.loc.lon, dispScale) + 0.24
      item.root.position.y = baseY

      if (item.state === 'battle-wave' && item.wave) {
        const cycle = reducedMotion ? 0.45 : (timeSec * 0.52 + item.phase) % 1
        const sc = 0.72 + cycle * 2.45 * item.intensity
        item.wave.scale.set(sc, sc, sc)
        item.wave.material.opacity = (1 - cycle) * 0.76 * actionIntensity
        continue
      }

      if (item.pennant && !reducedMotion) {
        item.pennant.rotation.y = Math.sin(timeSec * 2.6 + item.phase) * 0.24
      }

      if (item.fxMesh) {
        if (item.state === 'burning' || item.state === 'destroyed' || item.state === 'wildfire') {
          const flick = reducedMotion ? 1 : 0.88 + Math.sin(timeSec * 4.6 + item.phase) * 0.1 + Math.sin(timeSec * 7.1 + item.phase * 1.7) * 0.05
          const scaleY = flick * (0.48 + actionIntensity * 0.82)
          item.fxMesh.scale.set(0.82 + actionIntensity * 0.32, scaleY, 0.82 + actionIntensity * 0.32)
        } else if (item.state === 'constructing') {
          const rise = reducedMotion ? 1 : Math.min(1.15, 0.22 + sp * 1.05)
          item.fxMesh.scale.set(1, rise, 1)
        } else if (item.state === 'breached') {
          const shatter = reducedMotion ? 0.8 : Math.max(0.22, 1.15 - sp * 0.85)
          item.fxMesh.scale.set(1 + sp * 0.25, shatter, 1 + sp * 0.25)
        } else if (item.state === 'weirwood') {
          const pulse = reducedMotion ? 1 : 0.94 + Math.sin(timeSec * 1.8 + item.phase) * 0.08
          item.fxMesh.scale.setScalar(pulse)
        }
      }

      if (item.secondaryFlames) {
        for (const sf of item.secondaryFlames) {
          const spread = Math.max(0, (sp - 0.18) / 0.82)
          const flick = reducedMotion ? 1 : 0.86 + Math.sin(timeSec * 5.2 + sf.phase) * 0.14
          sf.mesh.scale.set(0.6 + spread * 0.65, Math.max(0.05, spread * flick * actionIntensity), 0.6 + spread * 0.65)
        }
      }

      if (item.ruinDisc) {
        item.ruinDisc.material.opacity = sp > 0.45 ? Math.min(0.62, (sp - 0.45) * 1.15) : 0
      }

      if (item.iceShards) {
        for (const sh of item.iceShards) {
          const cyc = reducedMotion ? 0.5 : (timeSec * 0.68 + sh.phase) % 1
          const r = 0.4 + cyc * 2.3 * sh.speed * Math.min(1, sp * 1.6)
          sh.mesh.position.set(Math.cos(sh.ang) * r, 2.2 * (1 - cyc * cyc) + 0.15, Math.sin(sh.ang) * r)
          sh.mesh.rotation.set(timeSec * 1.8, sh.ang, timeSec * 1.2)
          sh.mesh.material.opacity = (1 - cyc) * 0.85
        }
      }

      if (item.fireTrench) {
        const pulse = reducedMotion ? 0.75 : 0.64 + Math.sin(timeSec * 4.2) * 0.14
        item.fireTrench.material.opacity = sp > 0.15 ? pulse * actionIntensity : 0.2
      }

      if (item.smokePuffs) {
        for (const p of item.smokePuffs) {
          const cyc = reducedMotion ? 0.5 : (timeSec * 0.3 + p.phase) % 1
          p.mesh.position.y = 1.0 + cyc * 4.2
          const sc = 0.55 + cyc * 1.5
          p.mesh.scale.setScalar(sc)
          p.mesh.material.opacity = (1 - cyc) * 0.46 * Math.max(0.45, actionIntensity)
        }
      }
    }
  }

  function dispose() {
    clearSceneObjects()
    parentGroup.remove(group)
    spotRingGeo.dispose()
    spotRingMat.dispose()
    spotBeamGeo.dispose()
    spotBeamMat.dispose()
  }

  return { setEvent, update, dispose }
}
