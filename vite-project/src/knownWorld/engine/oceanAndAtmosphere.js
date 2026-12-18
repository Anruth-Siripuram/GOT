// Planar Atmospheric Environment — NO GLOBE.
// Provides dynamic Day/Dusk/Night directional sunlight & soft moving shadows,
// reflective ocean sheen, drifting layered planar clouds, and a subtle dark-stone/brass map table border.

import * as THREE from 'three'
import { WORLD_WIDTH, WORLD_DEPTH } from '../data/knownWorldGeography'
import { generatePlanarCloudTexture } from './heightmapGenerator'

export const LIGHTING_MODES = {
  day: {
    label: 'Golden Day',
    sunPos: new THREE.Vector3(-85, 115, 78),
    sunColor: new THREE.Color('#fff2d8'),
    sunIntensity: 2.45,
    hemiSky: new THREE.Color('#95b9d9'),
    hemiGround: new THREE.Color('#2c241b'),
    hemiIntensity: 0.95,
    rimColor: new THREE.Color('#d4b263'),
    rimIntensity: 0.45,
    bgColor: new THREE.Color('#07111a'),
    fogColor: new THREE.Color('#0b1620'),
  },
  dusk: {
    label: 'Amber Dusk',
    sunPos: new THREE.Vector3(-135, 58, 92),
    sunColor: new THREE.Color('#ffaa5e'),
    sunIntensity: 2.35,
    hemiSky: new THREE.Color('#6a7b96'),
    hemiGround: new THREE.Color('#241712'),
    hemiIntensity: 0.72,
    rimColor: new THREE.Color('#e0813b'),
    rimIntensity: 0.65,
    bgColor: new THREE.Color('#0b0b10'),
    fogColor: new THREE.Color('#121015'),
  },
  night: {
    label: 'Long Night',
    sunPos: new THREE.Vector3(90, 95, -80),
    sunColor: new THREE.Color('#9cc4ea'),
    sunIntensity: 1.4,
    hemiSky: new THREE.Color('#2b4464'),
    hemiGround: new THREE.Color('#0c1016'),
    hemiIntensity: 0.62,
    rimColor: new THREE.Color('#6292c4'),
    rimIntensity: 0.55,
    bgColor: new THREE.Color('#04080e'),
    fogColor: new THREE.Color('#060c14'),
  },
}

export function createPlanarAtmosphere(scene, quality = 'high', budgets = null) {
  const disposables = []

  // 1. Directional Sunlight with Crisp Shadows Across the Flat Relief Map
  const sunLight = new THREE.DirectionalLight('#fff2d8', 2.45)
  sunLight.position.copy(LIGHTING_MODES.day.sunPos)
  sunLight.castShadow = budgets ? budgets.enableShadows : quality !== 'low'
  if (sunLight.castShadow) {
    const mapSize = budgets?.shadowMapSize || (quality === 'ultra' ? 2048 : quality === 'high' ? 1024 : 512)
    sunLight.shadow.mapSize.set(mapSize, mapSize)
    sunLight.shadow.camera.near = 20
    sunLight.shadow.camera.far = 340
    const d = 135
    sunLight.shadow.camera.left = -d
    sunLight.shadow.camera.right = d
    sunLight.shadow.camera.top = d
    sunLight.shadow.camera.bottom = -d
    sunLight.shadow.bias = -0.0005
  }
  scene.add(sunLight)

  const hemiLight = new THREE.HemisphereLight('#95b9d9', '#2c241b', 0.95)
  scene.add(hemiLight)

  const rimLight = new THREE.DirectionalLight('#d4b263', 0.45)
  rimLight.position.set(110, 48, -90)
  scene.add(rimLight)

  // 2. Vast Surrounding Deep-Sea Apron + Reflective Water Surface Sheen
  const seaApronGeo = new THREE.PlaneGeometry(WORLD_WIDTH * 2.8, WORLD_DEPTH * 2.8)
  seaApronGeo.rotateX(-Math.PI / 2)
  const seaApronMat = new THREE.MeshStandardMaterial({
    color: '#081622',
    roughness: 0.42,
    metalness: 0.14,
  })
  const seaApron = new THREE.Mesh(seaApronGeo, seaApronMat)
  seaApron.position.y = -0.22
  seaApron.receiveShadow = true
  scene.add(seaApron)
  disposables.push(seaApronGeo, seaApronMat)

  const waterSheenGeo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH, 1, 1)
  waterSheenGeo.rotateX(-Math.PI / 2)
  const waterSheenMat = budgets?.simplifiedAtmosphere
    ? new THREE.MeshStandardMaterial({
        color: '#0d2638',
        transparent: true,
        opacity: 0.3,
        roughness: 0.24,
        metalness: 0.14,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: '#0d2638',
        transparent: true,
        opacity: 0.36,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16,
        depthWrite: false,
      })
  const waterSheen = new THREE.Mesh(waterSheenGeo, waterSheenMat)
  waterSheen.position.y = 0.12
  waterSheen.renderOrder = 1
  scene.add(waterSheen)
  disposables.push(waterSheenGeo, waterSheenMat)

  // 3. Carved Obsidian & Antique Brass Map Table Frame Framing the Known World Plane
  const frameGroup = new THREE.Group()
  const frameStoneMat = new THREE.MeshStandardMaterial({
    color: '#181512',
    roughness: 0.88,
    metalness: 0.15,
  })
  const frameBrassMat = new THREE.MeshStandardMaterial({
    color: '#9c7c38',
    roughness: 0.46,
    metalness: 0.68,
  })
  const borderW = 3.2
  const halfW = WORLD_WIDTH / 2
  const halfD = WORLD_DEPTH / 2

  const topBarGeo = new THREE.BoxGeometry(WORLD_WIDTH + borderW * 2, 1.4, borderW)
  const sideBarGeo = new THREE.BoxGeometry(borderW, 1.4, WORLD_DEPTH)
  const brassHGeo = new THREE.BoxGeometry(WORLD_WIDTH + 0.8, 0.16, 0.32)
  const brassVGeo = new THREE.BoxGeometry(0.32, 0.16, WORLD_DEPTH + 0.8)

  const topBar = new THREE.Mesh(topBarGeo, frameStoneMat)
  topBar.position.set(0, -0.35, -(halfD + borderW / 2))
  const botBar = new THREE.Mesh(topBarGeo, frameStoneMat)
  botBar.position.set(0, -0.35, halfD + borderW / 2)
  const leftBar = new THREE.Mesh(sideBarGeo, frameStoneMat)
  leftBar.position.set(-(halfW + borderW / 2), -0.35, 0)
  const rightBar = new THREE.Mesh(sideBarGeo, frameStoneMat)
  rightBar.position.set(halfW + borderW / 2, -0.35, 0)

  const brassTop = new THREE.Mesh(brassHGeo, frameBrassMat)
  brassTop.position.set(0, 0.36, -halfD - 0.25)
  const brassBot = new THREE.Mesh(brassHGeo, frameBrassMat)
  brassBot.position.set(0, 0.36, halfD + 0.25)
  const brassLeft = new THREE.Mesh(brassVGeo, frameBrassMat)
  brassLeft.position.set(-halfW - 0.25, 0.36, 0)
  const brassRight = new THREE.Mesh(brassVGeo, frameBrassMat)
  brassRight.position.set(halfW + 0.25, 0.36, 0)

  frameGroup.add(topBar, botBar, leftBar, rightBar, brassTop, brassBot, brassLeft, brassRight)
  scene.add(frameGroup)
  disposables.push(frameStoneMat, frameBrassMat, topBarGeo, sideBarGeo, brassHGeo, brassVGeo)

  // 4. Layered Drifting Planar Cloud Sheets (gently fade out when descending to Level 4–5)
  const cloudTex = generatePlanarCloudTexture(quality, budgets)
  const cloudGeo = new THREE.PlaneGeometry(WORLD_WIDTH * 1.15, WORLD_DEPTH * 1.15)
  cloudGeo.rotateX(-Math.PI / 2)
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudTex,
    transparent: true,
    opacity: 0.42,
    roughness: 0.96,
    metalness: 0,
    depthWrite: false,
  })
  const cloudLayer = new THREE.Mesh(cloudGeo, cloudMat)
  cloudLayer.position.y = 18
  cloudLayer.renderOrder = 3
  scene.add(cloudLayer)
  disposables.push(cloudTex, cloudGeo, cloudMat)

  let activeMode = 'day'

  function setLightingMode(modeKey) {
    activeMode = LIGHTING_MODES[modeKey] ? modeKey : 'day'
    const cfg = LIGHTING_MODES[activeMode]
    sunLight.position.copy(cfg.sunPos)
    sunLight.color.copy(cfg.sunColor)
    sunLight.intensity = cfg.sunIntensity
    hemiLight.color.copy(cfg.hemiSky)
    hemiLight.groundColor.copy(cfg.hemiGround)
    hemiLight.intensity = cfg.hemiIntensity
    rimLight.color.copy(cfg.rimColor)
    rimLight.intensity = cfg.rimIntensity
    scene.background = cfg.bgColor.clone()
    if (scene.fog) scene.fog.color.copy(cfg.fogColor)
  }

  function update(dt, distance, timeSec, reducedMotion) {
    if (!reducedMotion) {
      cloudTex.offset.x = (cloudTex.offset.x + dt * 0.0042) % 1
      cloudTex.offset.y = (cloudTex.offset.y + dt * 0.0014) % 1
      // Subtle sun breathing so shadows shift organically across valleys & castles
      const base = LIGHTING_MODES[activeMode].sunPos
      sunLight.position.x = base.x + Math.sin(timeSec * 0.08) * 14
      sunLight.position.z = base.z + Math.cos(timeSec * 0.06) * 10
    }
    // Fade planar clouds completely clear before Zoom Levels 4–5 so clouds never obscure rising castles
    cloudMat.opacity = THREE.MathUtils.clamp((distance - 30) / 52, 0, 0.42)
    cloudLayer.visible = cloudMat.opacity > 0.02

    // Subtle atmospheric fog scaling by zoom distance
    if (scene.fog) {
      scene.fog.density = THREE.MathUtils.lerp(0.0042, 0.0008, THREE.MathUtils.clamp((distance - 14) / 140, 0, 1))
    }
  }

  function dispose() {
    for (const d of disposables) d.dispose?.()
  }

  return {
    sunLight,
    setLightingMode,
    update,
    dispose,
  }
}
