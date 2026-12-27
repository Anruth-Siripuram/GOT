// Planar Atmospheric Environment — Game of Thrones Opening Sequence Edition (NO GLOBE).
// Features:
// 1. Dynamic Day / Dusk / Night sunlight with crisp moving shadows & warm brass bounce rim light.
// 2. Iconic HBO-inspired Clockwork Astrolabe Sun with 4 counter-rotating engraved brass armillary rings.
// 3. Custom Animated GLSL Ocean Shader with multi-octave swells, sparkling sun glints,
//    bathymetric coastal shallows, subtle rhumb-line engravings & animated lapping shoreline surf foam.
// 4. Carved obsidian & antique-brass war-table frame with rotating corner gears & 3D compass rose.
// 5. Layered drifting planar cloud sheets that fade out cleanly before close architectural zoom.

import * as THREE from 'three'
import { WORLD_WIDTH, WORLD_DEPTH } from '../data/knownWorldGeography'
import { generatePlanarCloudTexture } from './heightmapGenerator'

export const LIGHTING_MODES = {
  day: {
    label: 'Golden Day',
    sunPos: new THREE.Vector3(-85, 112, 76),
    sunColor: new THREE.Color('#fff0d4'),
    sunIntensity: 1.72,
    ambientColor: new THREE.Color('#8ba6be'),
    ambientIntensity: 0.36,
    hemiSky: new THREE.Color('#b2cfe8'),
    hemiGround: new THREE.Color('#4c3f30'),
    hemiIntensity: 0.68,
    rimColor: new THREE.Color('#e0bc78'),
    rimIntensity: 0.42,
    fillColor: new THREE.Color('#9cb8d4'),
    fillIntensity: 0.38,
    envIntensity: 0.56,
    exposure: 1.0,
    bgColor: new THREE.Color('#09131c'),
    fogColor: new THREE.Color('#101d28'),
    seaDeep: new THREE.Color('#071d2e'),
    seaShallow: new THREE.Color('#1a536d'),
    seaFoam: new THREE.Color('#c8dfe8'),
    astrolabeGlow: new THREE.Color('#f0be64'),
    astrolabeIntensity: 1.15,
  },
  dusk: {
    label: 'Amber Dusk',
    sunPos: new THREE.Vector3(-138, 62, 88),
    sunColor: new THREE.Color('#f5a862'),
    sunIntensity: 1.48,
    ambientColor: new THREE.Color('#7d6f7c'),
    ambientIntensity: 0.36,
    hemiSky: new THREE.Color('#8c9fc0'),
    hemiGround: new THREE.Color('#463226'),
    hemiIntensity: 0.58,
    rimColor: new THREE.Color('#e89c56'),
    rimIntensity: 0.52,
    fillColor: new THREE.Color('#8299bd'),
    fillIntensity: 0.42,
    envIntensity: 0.5,
    exposure: 1.0,
    bgColor: new THREE.Color('#0d0c13'),
    fogColor: new THREE.Color('#18151e'),
    seaDeep: new THREE.Color('#0a1626'),
    seaShallow: new THREE.Color('#2c445c'),
    seaFoam: new THREE.Color('#dfc0a0'),
    astrolabeGlow: new THREE.Color('#eb8a42'),
    astrolabeIntensity: 1.35,
  },
  night: {
    label: 'Long Night',
    sunPos: new THREE.Vector3(92, 96, -80),
    sunColor: new THREE.Color('#a8cef0'),
    sunIntensity: 0.92,
    ambientColor: new THREE.Color('#547090'),
    ambientIntensity: 0.42,
    hemiSky: new THREE.Color('#5a80ad'),
    hemiGround: new THREE.Color('#26303d'),
    hemiIntensity: 0.56,
    rimColor: new THREE.Color('#82aee0'),
    rimIntensity: 0.48,
    fillColor: new THREE.Color('#6c90b8'),
    fillIntensity: 0.46,
    envIntensity: 0.48,
    exposure: 0.98,
    bgColor: new THREE.Color('#060b14'),
    fogColor: new THREE.Color('#0b1422'),
    seaDeep: new THREE.Color('#051220'),
    seaShallow: new THREE.Color('#143a56'),
    seaFoam: new THREE.Color('#88b2cf'),
    astrolabeGlow: new THREE.Color('#74a5d6'),
    astrolabeIntensity: 0.85,
  },
}

// Regional Atmosphere Profiles: shape mood, shadow fill & color temperature per region
// WITHOUT shifting camera exposure or causing brightness jumps across the map.
export const REGIONAL_LIGHTING_PROFILES = {
  default: {
    sunMult: 1.0,
    ambientMult: 1.0,
    fillMult: 1.0,
    fogDensityMult: 0.9,
    sunTint: new THREE.Color('#fff2dc'),
    hemiTint: new THREE.Color('#b2cfe8'),
    fogTint: new THREE.Color('#101d28'),
    tintStrength: 0.0,
  },
  wall: {
    sunMult: 0.84,
    ambientMult: 0.96,
    fillMult: 1.04,
    fogDensityMult: 0.72,
    sunTint: new THREE.Color('#dceaf6'),
    hemiTint: new THREE.Color('#b0cce4'),
    fogTint: new THREE.Color('#152432'),
    tintStrength: 0.28,
  },
  north: {
    sunMult: 0.87,
    ambientMult: 0.98,
    fillMult: 1.05,
    fogDensityMult: 0.78,
    sunTint: new THREE.Color('#e6eff6'),
    hemiTint: new THREE.Color('#b4cadc'),
    fogTint: new THREE.Color('#14202b'),
    tintStrength: 0.24,
  },
  riverlands: {
    sunMult: 0.98,
    ambientMult: 1.0,
    fillMult: 1.0,
    fogDensityMult: 0.88,
    sunTint: new THREE.Color('#f7f2e4'),
    hemiTint: new THREE.Color('#b8d2df'),
    fogTint: new THREE.Color('#122026'),
    tintStrength: 0.16,
  },
  'kings-landing': {
    sunMult: 1.0,
    ambientMult: 1.0,
    fillMult: 1.0,
    fogDensityMult: 0.86,
    sunTint: new THREE.Color('#ffeed0'),
    hemiTint: new THREE.Color('#c6d8e6'),
    fogTint: new THREE.Color('#18222a'),
    tintStrength: 0.18,
  },
  dorne: {
    sunMult: 0.89,
    ambientMult: 0.96,
    fillMult: 1.02,
    fogDensityMult: 0.82,
    sunTint: new THREE.Color('#f8deb4'),
    hemiTint: new THREE.Color('#cfc6a2'),
    fogTint: new THREE.Color('#231d17'),
    tintStrength: 0.26,
  },
  braavos: {
    sunMult: 0.96,
    ambientMult: 1.16,
    fillMult: 1.24,
    fogDensityMult: 0.82,
    sunTint: new THREE.Color('#e2edf5'),
    hemiTint: new THREE.Color('#9ec0d8'),
    fogTint: new THREE.Color('#12202c'),
    tintStrength: 0.26,
  },
  'vaes-dothrak': {
    sunMult: 0.85,
    ambientMult: 0.98,
    fillMult: 1.05,
    fogDensityMult: 0.78,
    sunTint: new THREE.Color('#f5dbb0'),
    hemiTint: new THREE.Color('#c6c4a4'),
    fogTint: new THREE.Color('#201c16'),
    tintStrength: 0.25,
  },
  valyria: {
    sunMult: 1.0,
    ambientMult: 1.24,
    fillMult: 1.3,
    fogDensityMult: 0.9,
    sunTint: new THREE.Color('#f0c2a2'),
    hemiTint: new THREE.Color('#a4908a'),
    fogTint: new THREE.Color('#1f1716'),
    tintStrength: 0.28,
  },
}

export function resolveRegionalLightingKey(lat, lon, regionId = null, selectedId = null) {
  if (selectedId === 'the-wall' || selectedId === 'castle-black' || selectedId === 'eastwatch') return 'wall'
  if (selectedId === 'winterfell') return 'north'
  if (selectedId === 'braavos' || selectedId === 'titan-of-braavos') return 'braavos'
  if (selectedId === 'vaes-dothrak' || selectedId === 'horse-gate') return 'vaes-dothrak'
  if (selectedId === 'valyria' || selectedId === 'asshai') return 'valyria'
  if (selectedId === 'kings-landing' || selectedId === 'red-keep' || selectedId === 'oldtown' || selectedId === 'hightower') {
    return 'kings-landing'
  }
  if (regionId === 'beyond-the-wall' || regionId === 'always-winter') return 'wall'
  if (regionId === 'the-north') return 'north'
  if (regionId === 'riverlands' || regionId === 'the-vale' || regionId === 'the-neck') return 'riverlands'
  if (regionId === 'crownlands' || regionId === 'the-reach' || regionId === 'westerlands') return 'kings-landing'
  if (regionId === 'dorne' || regionId === 'red-waste' || regionId === 'slavers-bay' || regionId === 'qarth-region') return 'dorne'
  if (regionId === 'iron-islands' || regionId === 'stormlands') return 'braavos'
  if (regionId === 'dothraki-sea') return 'vaes-dothrak'
  if (regionId === 'valyria' || regionId === 'shadow-lands') return 'valyria'
  if (lat > 51 && lon < -18) return 'wall'
  if (lat > 35 && lon < -24) return 'north'
  if (lon > -20 && lon < 6 && lat > 26 && lat < 44) return 'braavos'
  if (lon > 28 && lon < 68 && lat > 12 && lat < 38) return 'vaes-dothrak'
  if (Math.hypot(lon - 22.8, lat + 11.4) < 11) return 'valyria'
  if (lat < 0 && lon < -24) return 'dorne'
  return 'default'
}

export const DEFAULT_DISPLAY_SETTINGS = {
  exposure: 1.0,
  ambient: 1.0,
  atmosphere: 1.0,
  bloom: 0.75,
  shadowQuality: 'soft',
}

function createBrassGearRing(innerR, outerR, teethCount, depth, material) {
  const shape = new THREE.Shape()
  const toothOuter = outerR + (outerR - innerR) * 0.42
  const segs = teethCount * 4
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2
    const phase = i % 4
    const r = phase === 1 || phase === 2 ? toothOuter : outerR
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  const hole = new THREE.Path()
  const holeSegs = 40
  for (let i = 0; i <= holeSegs; i++) {
    const a = (i / holeSegs) * Math.PI * 2
    const x = Math.cos(a) * innerR
    const y = Math.sin(a) * innerR
    if (i === 0) hole.moveTo(x, y)
    else hole.lineTo(x, y)
  }
  shape.holes.push(hole)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 1,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -depth * 0.5, 0)
  return { mesh: new THREE.Mesh(geo, material), geo }
}

const OCEAN_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Gentle rolling 3D sea swell displacement
    float swell =
      sin(pos.x * 0.24 + uTime * 0.85) * 0.032 +
      cos(pos.z * 0.31 - uTime * 0.72) * 0.026 +
      sin((pos.x + pos.z) * 0.16 + uTime * 0.55) * 0.02;
    pos.y += swell;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const OCEAN_FRAGMENT_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  uniform sampler2D uHeightMap;
  uniform float uHasHeightMap;
  uniform float uZoomFactor;
  uniform float uSpecularScale;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float waveHeight(vec2 p, float t) {
    float w = 0.0;
    w += sin(p.x * 0.65 + p.y * 0.35 + t * 1.15) * 0.35;
    w += cos(p.x * 1.15 - p.y * 0.85 - t * 0.92) * 0.25;
    w += (noise(p * 0.75 + vec2(t * 0.28, -t * 0.21)) - 0.5) * 0.55;
    w += (noise(p * 2.15 - vec2(t * 0.42, t * 0.35)) - 0.5) * 0.28;
    return w;
  }

  void main() {
    float landMask = 0.0;
    float coastNear = 0.0;
    float coastWide = 0.0;

    if (uHasHeightMap > 0.5) {
      landMask = texture2D(uHeightMap, vUv).r;
      // Discard inland ocean sheet cleanly so rivers/lakes on terrain stay unobstructed
      if (landMask > 0.115) discard;

      // Sample neighboring texels to detect shoreline proximity for coastal foam & shallow water
      vec2 stepNear = vec2(0.0038, 0.0052);
      vec2 stepWide = vec2(0.0115, 0.0155);

      float n1 = texture2D(uHeightMap, vUv + vec2(stepNear.x, 0.0)).r;
      float n2 = texture2D(uHeightMap, vUv - vec2(stepNear.x, 0.0)).r;
      float n3 = texture2D(uHeightMap, vUv + vec2(0.0, stepNear.y)).r;
      float n4 = texture2D(uHeightMap, vUv - vec2(0.0, stepNear.y)).r;
      coastNear = max(max(n1, n2), max(n3, n4));

      float w1 = texture2D(uHeightMap, vUv + vec2(stepWide.x, stepWide.y)).r;
      float w2 = texture2D(uHeightMap, vUv - vec2(stepWide.x, stepWide.y)).r;
      float w3 = texture2D(uHeightMap, vUv + vec2(stepWide.x, -stepWide.y)).r;
      float w4 = texture2D(uHeightMap, vUv - vec2(stepWide.x, -stepWide.y)).r;
      coastWide = max(max(w1, w2), max(w3, w4));
    }

    vec2 wp = vWorldPos.xz;
    float hC = waveHeight(wp, uTime);
    float hX = waveHeight(wp + vec2(0.32, 0.0), uTime);
    float hZ = waveHeight(wp + vec2(0.0, 0.32), uTime);
    vec3 normal = normalize(vec3((hC - hX) * 0.42, 1.0, (hC - hZ) * 0.42));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDir);
    vec3 halfVec = normalize(sunDir + viewDir);

    // Bathymetry shallow turquoise blend near coastlines
    float shallowMix = smoothstep(0.03, 0.14, max(coastWide, landMask * 1.15));
    vec3 baseColor = mix(uDeepColor, uShallowColor, shallowMix);

    // Subtle shifting ocean currents & caustic sheen
    float current = noise(wp * 0.14 + vec2(uTime * 0.06, uTime * 0.03));
    baseColor += uShallowColor * (current - 0.45) * 0.18;

    // Controlled Fresnel sky reflection & subtle sun specular (never clips into glare)
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.4);
    float specBroad = pow(max(dot(normal, halfVec), 0.0), 46.0) * 0.28 * uSpecularScale;
    float specSparkle = pow(max(dot(normal, halfVec), 0.0), 180.0) * 0.52 * uSpecularScale;
    float diffuse = max(dot(normal, sunDir), 0.28);

    vec3 col = baseColor * (0.66 + diffuse * 0.42);
    col += uSunColor * (specBroad + specSparkle) * (0.55 + 0.45 * (1.0 - shallowMix));
    col += mix(uShallowColor, uSunColor, 0.28) * fresnel * 0.22;

    // Animated lapping coastal surf foam bands hugging Westeros & Essos shores
    float shoreDist = smoothstep(0.025, 0.13, coastNear);
    float wavePulse = sin(shoreDist * 14.0 - uTime * 2.5 + hC * 3.5);
    float foamBand = shoreDist * smoothstep(0.18, 0.78, wavePulse * 0.5 + 0.5);
    float innerEdge = smoothstep(0.07, 0.125, max(coastNear, landMask));
    float foam = clamp(foamBand * 0.46 + innerEdge * 0.42, 0.0, 0.74);
    col = mix(col, uFoamColor, foam);

    // Subtle engraved antique cartographic rhumb / lat-lon lines at high overview zoom
    float gridX = abs(fract(vUv.x * 16.0) - 0.5);
    float gridY = abs(fract(vUv.y * 10.0) - 0.5);
    float gridLine = (1.0 - smoothstep(0.488, 0.498, gridX)) + (1.0 - smoothstep(0.488, 0.498, gridY));
    col += vec3(0.55, 0.43, 0.22) * clamp(gridLine, 0.0, 1.0) * 0.08 * uZoomFactor * (1.0 - shallowMix);

    float alpha = mix(0.76, 0.92, clamp(foam + shallowMix * 0.4, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`

export function createPlanarAtmosphere(scene, quality = 'high', budgets = null) {
  const disposables = []

  // 1. Physically Balanced 4-Point Atmospheric Lighting + Procedural PMREM Sky Environment Map
  const sunLight = new THREE.DirectionalLight('#fff0d4', LIGHTING_MODES.day.sunIntensity)
  sunLight.position.copy(LIGHTING_MODES.day.sunPos)
  sunLight.castShadow = budgets ? budgets.enableShadows : quality !== 'low'
  if (sunLight.castShadow) {
    const mapSize = budgets?.shadowMapSize || (quality === 'ultra' ? 2048 : quality === 'high' ? 1024 : 512)
    sunLight.shadow.mapSize.set(mapSize, mapSize)
    sunLight.shadow.camera.near = 20
    sunLight.shadow.camera.far = 360
    const d = 140
    sunLight.shadow.camera.left = -d
    sunLight.shadow.camera.right = d
    sunLight.shadow.camera.top = d
    sunLight.shadow.camera.bottom = -d
    sunLight.shadow.bias = -0.00045
    sunLight.shadow.normalBias = 0.03
    sunLight.shadow.radius = 2.6
  }
  scene.add(sunLight)

  const ambientLight = new THREE.AmbientLight('#8ba6be', LIGHTING_MODES.day.ambientIntensity)
  scene.add(ambientLight)

  const hemiLight = new THREE.HemisphereLight('#b2cfe8', '#4c3f30', LIGHTING_MODES.day.hemiIntensity)
  scene.add(hemiLight)

  const rimLight = new THREE.DirectionalLight('#e0bc78', LIGHTING_MODES.day.rimIntensity)
  rimLight.position.set(112, 52, -92)
  scene.add(rimLight)

  // Secondary cross-fill directional light ensures shaded stone & bronze details remain legible in 360° orbit
  const fillLight = new THREE.DirectionalLight('#9cb8d4', LIGHTING_MODES.day.fillIntensity)
  fillLight.position.set(-96, 56, -102)
  scene.add(fillLight)

  let envRenderTarget = null
  let boundRenderer = null

  // Generate a balanced procedural PMREM Sky/Warm-Horizon Environment Map (controlled luminance so bronze gleams without blowing out)
  function initEnvironmentMap(renderer) {
    if (!renderer || envRenderTarget) return
    boundRenderer = renderer
    try {
      const pmrem = new THREE.PMREMGenerator(renderer)
      pmrem.compileEquirectangularShader()
      const envScene = new THREE.Scene()

      const domeGeo = new THREE.SphereGeometry(20, 24, 16)
      const domeCanvas = document.createElement('canvas')
      domeCanvas.width = 256
      domeCanvas.height = 128
      const ctx = domeCanvas.getContext('2d')
      const grad = ctx.createLinearGradient(0, 0, 0, 128)
      grad.addColorStop(0.0, '#52769c')
      grad.addColorStop(0.38, '#9bb3c8')
      grad.addColorStop(0.5, '#d6bf96')
      grad.addColorStop(0.62, '#7c694e')
      grad.addColorStop(1.0, '#24303c')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 256, 128)
      // Soft solar patch for sculptural bronze specular reflections (controlled peak so metal never clips white)
      const sunGrad = ctx.createRadialGradient(78, 52, 2, 78, 52, 34)
      sunGrad.addColorStop(0, 'rgba(255, 240, 205, 0.72)')
      sunGrad.addColorStop(0.5, 'rgba(235, 198, 134, 0.36)')
      sunGrad.addColorStop(1, 'rgba(235, 198, 134, 0)')
      ctx.fillStyle = sunGrad
      ctx.fillRect(0, 0, 256, 128)

      const domeTex = new THREE.CanvasTexture(domeCanvas)
      domeTex.colorSpace = THREE.SRGBColorSpace
      const domeMat = new THREE.MeshBasicMaterial({ map: domeTex, side: THREE.BackSide })
      envScene.add(new THREE.Mesh(domeGeo, domeMat))

      envRenderTarget = pmrem.fromScene(envScene, 0.04)
      scene.environment = envRenderTarget.texture
      scene.environmentIntensity = LIGHTING_MODES[activeMode]?.envIntensity ?? 0.56
      domeGeo.dispose()
      domeMat.dispose()
      domeTex.dispose()
      pmrem.dispose()
    } catch {
      // Fallback gracefully if PMREM fails on legacy WebGL1 GPUs
    }
  }

  // 2. Vast Surrounding Deep-Sea Apron + Custom Animated GLSL Ocean Surface
  const seaApronGeo = new THREE.PlaneGeometry(WORLD_WIDTH * 2.8, WORLD_DEPTH * 2.8)
  seaApronGeo.rotateX(-Math.PI / 2)
  const seaApronMat = new THREE.MeshStandardMaterial({
    color: '#061522',
    roughness: 0.36,
    metalness: 0.18,
  })
  const seaApron = new THREE.Mesh(seaApronGeo, seaApronMat)
  seaApron.position.y = -0.24
  seaApron.receiveShadow = true
  scene.add(seaApron)
  disposables.push(seaApronGeo, seaApronMat)

  const oceanSegX = budgets?.simplifiedAtmosphere ? 32 : quality === 'ultra' ? 96 : 64
  const oceanSegZ = Math.round(oceanSegX * (WORLD_DEPTH / WORLD_WIDTH))
  const waterSheenGeo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH, oceanSegX, oceanSegZ)
  waterSheenGeo.rotateX(-Math.PI / 2)

  const oceanUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: LIGHTING_MODES.day.sunPos.clone().normalize() },
    uSunColor: { value: LIGHTING_MODES.day.sunColor.clone() },
    uDeepColor: { value: LIGHTING_MODES.day.seaDeep.clone() },
    uShallowColor: { value: LIGHTING_MODES.day.seaShallow.clone() },
    uFoamColor: { value: LIGHTING_MODES.day.seaFoam.clone() },
    uHeightMap: { value: null },
    uHasHeightMap: { value: 0 },
    uZoomFactor: { value: 1 },
    uSpecularScale: { value: 0.75 },
  }

  const waterSheenMat = new THREE.ShaderMaterial({
    vertexShader: OCEAN_VERTEX_SHADER,
    fragmentShader: OCEAN_FRAGMENT_SHADER,
    uniforms: oceanUniforms,
    transparent: true,
    depthWrite: false,
  })

  const waterSheen = new THREE.Mesh(waterSheenGeo, waterSheenMat)
  waterSheen.position.y = 0.14
  waterSheen.renderOrder = 1
  scene.add(waterSheen)
  disposables.push(waterSheenGeo, waterSheenMat)

  // 3. Carved Obsidian & Antique Brass Map Table Frame + Rotating Corner Clockwork Gears + Compass Rose
  const frameGroup = new THREE.Group()
  const frameStoneMat = new THREE.MeshStandardMaterial({
    color: '#171411',
    roughness: 0.86,
    metalness: 0.18,
  })
  const frameBrassMat = new THREE.MeshStandardMaterial({
    color: '#b08c3e',
    roughness: 0.36,
    metalness: 0.78,
  })
  const frameDarkBrassMat = new THREE.MeshStandardMaterial({
    color: '#755c28',
    roughness: 0.44,
    metalness: 0.72,
  })

  const borderW = 3.8
  const halfW = WORLD_WIDTH / 2
  const halfD = WORLD_DEPTH / 2

  const topBarGeo = new THREE.BoxGeometry(WORLD_WIDTH + borderW * 2, 1.5, borderW)
  const sideBarGeo = new THREE.BoxGeometry(borderW, 1.5, WORLD_DEPTH)
  const brassHGeo = new THREE.BoxGeometry(WORLD_WIDTH + 1.0, 0.2, 0.36)
  const brassVGeo = new THREE.BoxGeometry(0.36, 0.2, WORLD_DEPTH + 1.0)

  const topBar = new THREE.Mesh(topBarGeo, frameStoneMat)
  topBar.position.set(0, -0.36, -(halfD + borderW / 2))
  const botBar = new THREE.Mesh(topBarGeo, frameStoneMat)
  botBar.position.set(0, -0.36, halfD + borderW / 2)
  const leftBar = new THREE.Mesh(sideBarGeo, frameStoneMat)
  leftBar.position.set(-(halfW + borderW / 2), -0.36, 0)
  const rightBar = new THREE.Mesh(sideBarGeo, frameStoneMat)
  rightBar.position.set(halfW + borderW / 2, -0.36, 0)

  const brassTop = new THREE.Mesh(brassHGeo, frameBrassMat)
  brassTop.position.set(0, 0.42, -halfD - 0.28)
  const brassBot = new THREE.Mesh(brassHGeo, frameBrassMat)
  brassBot.position.set(0, 0.42, halfD + 0.28)
  const brassLeft = new THREE.Mesh(brassVGeo, frameBrassMat)
  brassLeft.position.set(-halfW - 0.28, 0.42, 0)
  const brassRight = new THREE.Mesh(brassVGeo, frameBrassMat)
  brassRight.position.set(halfW + 0.28, 0.42, 0)

  frameGroup.add(topBar, botBar, leftBar, rightBar, brassTop, brassBot, brassLeft, brassRight)
  disposables.push(frameStoneMat, frameBrassMat, frameDarkBrassMat, topBarGeo, sideBarGeo, brassHGeo, brassVGeo)

  // Rotating Antique-Brass Corner Clockwork Cogs on the War-Table Frame
  const cornerGears = []
  const corners = [
    [-halfW - borderW * 0.45, -halfD - borderW * 0.45, 1],
    [halfW + borderW * 0.45, -halfD - borderW * 0.45, -1],
    [-halfW - borderW * 0.45, halfD + borderW * 0.45, -1],
    [halfW + borderW * 0.45, halfD + borderW * 0.45, 1],
  ]
  for (const [cx, cz, dir] of corners) {
    const outer = createBrassGearRing(1.5, 2.35, 16, 0.22, frameBrassMat)
    outer.mesh.position.set(cx, 0.48, cz)
    const inner = createBrassGearRing(0.55, 1.15, 10, 0.28, frameDarkBrassMat)
    inner.mesh.position.set(cx, 0.56, cz)
    frameGroup.add(outer.mesh, inner.mesh)
    cornerGears.push({ outer: outer.mesh, inner: inner.mesh, dir })
    disposables.push(outer.geo, inner.geo)
  }

  // Ornate 3D Brass Compass Rose Anchored in the Southwestern Sunset Sea
  const compassGroup = new THREE.Group()
  compassGroup.position.set(-halfW + 17, 0.26, halfD - 16)
  const compOuter = createBrassGearRing(4.2, 4.9, 24, 0.14, frameBrassMat)
  const compInnerGeo = new THREE.RingGeometry(1.1, 3.85, 32)
  compInnerGeo.rotateX(-Math.PI / 2)
  const compInnerMat = new THREE.MeshStandardMaterial({
    color: '#6b5324',
    roughness: 0.48,
    metalness: 0.68,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  })
  const compInner = new THREE.Mesh(compInnerGeo, compInnerMat)
  compInner.position.y = 0.04
  compassGroup.add(compOuter.mesh, compInner)
  disposables.push(compOuter.geo, compInnerGeo, compInnerMat)

  const needleGeo = new THREE.ConeGeometry(0.55, 4.1, 4)
  needleGeo.rotateX(Math.PI / 2)
  disposables.push(needleGeo)
  for (let p = 0; p < 8; p++) {
    const ang = (p / 8) * Math.PI * 2
    const isMajor = p % 2 === 0
    const needle = new THREE.Mesh(needleGeo, isMajor ? frameBrassMat : frameDarkBrassMat)
    needle.scale.set(isMajor ? 1.0 : 0.62, 0.3, isMajor ? 1.0 : 0.68)
    needle.rotation.y = ang
    needle.position.set(Math.sin(ang) * (isMajor ? 2.1 : 1.45), 0.1, Math.cos(ang) * (isMajor ? 2.1 : 1.45))
    compassGroup.add(needle)
  }
  frameGroup.add(compassGroup)
  scene.add(frameGroup)

  // 4. Iconic HBO Game of Thrones Clockwork Astrolabe Sun Suspended Above the Known World
  const astrolabeGroup = new THREE.Group()
  astrolabeGroup.position.set(8, 72, -18)

  const sunCoreGeo = new THREE.SphereGeometry(4.4, 24, 18)
  const sunCoreMat = new THREE.MeshStandardMaterial({
    color: '#ffe8a3',
    emissive: '#ffbd4a',
    emissiveIntensity: 1.9,
    roughness: 0.25,
    metalness: 0.15,
  })
  const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat)
  astrolabeGroup.add(sunCore)

  const coronaGeo = new THREE.SphereGeometry(6.3, 20, 16)
  const coronaMat = new THREE.MeshBasicMaterial({
    color: '#ffcf70',
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  })
  const corona = new THREE.Mesh(coronaGeo, coronaMat)
  astrolabeGroup.add(corona)
  disposables.push(sunCoreGeo, sunCoreMat, coronaGeo, coronaMat)

  const astrolabeRings = []
  const ringSpecs = [
    { r: 7.4, tube: 0.42, tiltX: 0.35, tiltZ: 0.15, speed: 0.22, mat: frameBrassMat },
    { r: 9.8, tube: 0.56, tiltX: -0.48, tiltZ: 0.32, speed: -0.16, mat: frameDarkBrassMat },
    { r: 12.6, tube: 0.46, tiltX: 0.72, tiltZ: -0.25, speed: 0.11, mat: frameBrassMat },
    { r: 15.6, tube: 0.32, tiltX: -0.22, tiltZ: -0.58, speed: -0.07, mat: frameDarkBrassMat },
  ]
  const rivetGeo = new THREE.BoxGeometry(0.65, 0.95, 0.45)
  disposables.push(rivetGeo)

  for (const spec of ringSpecs) {
    const pivot = new THREE.Group()
    pivot.rotation.set(spec.tiltX, 0, spec.tiltZ)
    const torusGeo = new THREE.TorusGeometry(spec.r, spec.tube, 8, 48)
    const torus = new THREE.Mesh(torusGeo, spec.mat)
    pivot.add(torus)
    disposables.push(torusGeo)

    // Engraved heraldic relief notches around each astrolabe ring
    const notchCount = 12
    for (let n = 0; n < notchCount; n++) {
      const a = (n / notchCount) * Math.PI * 2
      const notch = new THREE.Mesh(rivetGeo, frameBrassMat)
      notch.position.set(Math.cos(a) * spec.r, Math.sin(a) * spec.r, 0)
      notch.rotation.z = a
      pivot.add(notch)
    }

    astrolabeGroup.add(pivot)
    astrolabeRings.push({ pivot, speed: spec.speed })
  }
  scene.add(astrolabeGroup)

  // 5. Layered Drifting Planar Cloud Sheets (fade completely clear before Levels 4-5)
  const cloudTex = generatePlanarCloudTexture(quality, budgets)
  const cloudGeo = new THREE.PlaneGeometry(WORLD_WIDTH * 1.15, WORLD_DEPTH * 1.15)
  cloudGeo.rotateX(-Math.PI / 2)
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudTex,
    transparent: true,
    opacity: 0.4,
    roughness: 0.96,
    metalness: 0,
    depthWrite: false,
  })
  const cloudLayer = new THREE.Mesh(cloudGeo, cloudMat)
  cloudLayer.position.y = 19.5
  cloudLayer.renderOrder = 3
  scene.add(cloudLayer)
  disposables.push(cloudTex, cloudGeo, cloudMat)

  let activeMode = 'day'
  let activeRegionKey = 'default'
  const displaySettings = { ...DEFAULT_DISPLAY_SETTINGS }

  // Live smoothly interpolated lighting state (prevents sudden exposure/brightness jumps!)
  const live = {
    sunPos: LIGHTING_MODES.day.sunPos.clone(),
    sunColor: LIGHTING_MODES.day.sunColor.clone(),
    sunIntensity: LIGHTING_MODES.day.sunIntensity,
    ambientColor: LIGHTING_MODES.day.ambientColor.clone(),
    ambientIntensity: LIGHTING_MODES.day.ambientIntensity,
    hemiSky: LIGHTING_MODES.day.hemiSky.clone(),
    hemiGround: LIGHTING_MODES.day.hemiGround.clone(),
    hemiIntensity: LIGHTING_MODES.day.hemiIntensity,
    rimColor: LIGHTING_MODES.day.rimColor.clone(),
    rimIntensity: LIGHTING_MODES.day.rimIntensity,
    fillColor: LIGHTING_MODES.day.fillColor.clone(),
    fillIntensity: LIGHTING_MODES.day.fillIntensity,
    envIntensity: LIGHTING_MODES.day.envIntensity,
    exposure: LIGHTING_MODES.day.exposure,
    bgColor: LIGHTING_MODES.day.bgColor.clone(),
    fogColor: LIGHTING_MODES.day.fogColor.clone(),
    fogDensityMult: 0.9,
    seaDeep: LIGHTING_MODES.day.seaDeep.clone(),
    seaShallow: LIGHTING_MODES.day.seaShallow.clone(),
    seaFoam: LIGHTING_MODES.day.seaFoam.clone(),
    astrolabeGlow: LIGHTING_MODES.day.astrolabeGlow.clone(),
    astrolabeIntensity: LIGHTING_MODES.day.astrolabeIntensity,
  }
  const tmpSunColor = new THREE.Color()
  const tmpHemiSky = new THREE.Color()
  const tmpFogColor = new THREE.Color()

  function bindTerrainHeightMap(heightMap) {
    if (!heightMap) return
    oceanUniforms.uHeightMap.value = heightMap
    oceanUniforms.uHasHeightMap.value = 1
  }

  function applyShadowQuality(shadowQuality) {
    const allowShadows = budgets ? budgets.enableShadows : quality !== 'low'
    if (shadowQuality === 'off' || !allowShadows) {
      sunLight.castShadow = false
      if (boundRenderer) boundRenderer.shadowMap.enabled = false
      return
    }
    sunLight.castShadow = true
    if (boundRenderer) boundRenderer.shadowMap.enabled = true
    const maxBudgetSize = budgets?.shadowMapSize || (quality === 'ultra' ? 2048 : quality === 'high' ? 1024 : 512)
    const desiredSize = shadowQuality === 'crisp' ? Math.max(1024, maxBudgetSize) : Math.min(1024, maxBudgetSize)
    if (sunLight.shadow.mapSize.x !== desiredSize) {
      sunLight.shadow.mapSize.set(desiredSize, desiredSize)
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose()
        sunLight.shadow.map = null
      }
    }
    sunLight.shadow.radius = shadowQuality === 'crisp' ? 1.4 : 3.2
    sunLight.shadow.bias = shadowQuality === 'crisp' ? -0.00038 : -0.00055
  }

  function applyLiveLightingToScene() {
    const ambScale = THREE.MathUtils.clamp(displaySettings.ambient, 0.5, 1.6)
    const expScale = THREE.MathUtils.clamp(displaySettings.exposure, 0.65, 1.4)
    const bloomScale = THREE.MathUtils.clamp(displaySettings.bloom, 0, 1.5)

    sunLight.color.copy(live.sunColor)
    sunLight.intensity = live.sunIntensity
    ambientLight.color.copy(live.ambientColor)
    ambientLight.intensity = live.ambientIntensity * ambScale
    hemiLight.color.copy(live.hemiSky)
    hemiLight.groundColor.copy(live.hemiGround)
    hemiLight.intensity = live.hemiIntensity * (0.55 + ambScale * 0.45)
    rimLight.color.copy(live.rimColor)
    rimLight.intensity = live.rimIntensity
    fillLight.color.copy(live.fillColor)
    fillLight.intensity = live.fillIntensity * (0.65 + ambScale * 0.35)
    scene.environmentIntensity = live.envIntensity * (0.65 + ambScale * 0.35)

    if (boundRenderer) {
      boundRenderer.toneMappingExposure = live.exposure * expScale
    }
    if (!scene.background || !scene.background.isColor) {
      scene.background = live.bgColor.clone()
    } else {
      scene.background.copy(live.bgColor)
    }
    if (scene.fog) scene.fog.color.copy(live.fogColor)

    oceanUniforms.uSunColor.value.copy(live.sunColor)
    oceanUniforms.uDeepColor.value.copy(live.seaDeep)
    oceanUniforms.uShallowColor.value.copy(live.seaShallow)
    oceanUniforms.uFoamColor.value.copy(live.seaFoam)
    oceanUniforms.uSpecularScale.value = 0.55 + bloomScale * 0.45

    sunCoreMat.emissive.copy(live.astrolabeGlow)
    sunCoreMat.emissiveIntensity = live.astrolabeIntensity * (0.55 + bloomScale * 0.5)
    coronaMat.color.copy(live.astrolabeGlow)
    coronaMat.opacity = THREE.MathUtils.clamp(0.14 * (0.4 + bloomScale * 0.65), 0.03, 0.24)
  }

  function setLightingMode(modeKey, immediate = false) {
    activeMode = LIGHTING_MODES[modeKey] ? modeKey : 'day'
    if (immediate) {
      const cfg = LIGHTING_MODES[activeMode]
      live.sunPos.copy(cfg.sunPos)
      live.sunColor.copy(cfg.sunColor)
      live.sunIntensity = cfg.sunIntensity
      live.ambientColor.copy(cfg.ambientColor)
      live.ambientIntensity = cfg.ambientIntensity
      live.hemiSky.copy(cfg.hemiSky)
      live.hemiGround.copy(cfg.hemiGround)
      live.hemiIntensity = cfg.hemiIntensity
      live.rimColor.copy(cfg.rimColor)
      live.rimIntensity = cfg.rimIntensity
      live.fillColor.copy(cfg.fillColor)
      live.fillIntensity = cfg.fillIntensity
      live.envIntensity = cfg.envIntensity
      live.exposure = cfg.exposure
      live.bgColor.copy(cfg.bgColor)
      live.fogColor.copy(cfg.fogColor)
      live.seaDeep.copy(cfg.seaDeep)
      live.seaShallow.copy(cfg.seaShallow)
      live.seaFoam.copy(cfg.seaFoam)
      live.astrolabeGlow.copy(cfg.astrolabeGlow)
      live.astrolabeIntensity = cfg.astrolabeIntensity
      sunLight.position.copy(live.sunPos)
      oceanUniforms.uSunDir.value.copy(live.sunPos).normalize()
      applyLiveLightingToScene()
    }
  }

  function setDisplaySettings(next = {}) {
    if (typeof next.exposure === 'number') displaySettings.exposure = THREE.MathUtils.clamp(next.exposure, 0.65, 1.4)
    if (typeof next.ambient === 'number') displaySettings.ambient = THREE.MathUtils.clamp(next.ambient, 0.5, 1.6)
    if (typeof next.atmosphere === 'number') displaySettings.atmosphere = THREE.MathUtils.clamp(next.atmosphere, 0, 1.5)
    if (typeof next.bloom === 'number') displaySettings.bloom = THREE.MathUtils.clamp(next.bloom, 0, 1.5)
    if (next.shadowQuality && ['off', 'soft', 'crisp'].includes(next.shadowQuality)) {
      displaySettings.shadowQuality = next.shadowQuality
      applyShadowQuality(displaySettings.shadowQuality)
    }
    applyLiveLightingToScene()
  }

  function update(dt, distance, timeSec, reducedMotion, regionKey = 'default') {
    oceanUniforms.uZoomFactor.value = THREE.MathUtils.clamp((distance - 50) / 110, 0, 1)

    // Smoothly blend both Day/Dusk/Night transitions AND Regional Atmosphere profiles
    activeRegionKey = REGIONAL_LIGHTING_PROFILES[regionKey] ? regionKey : 'default'
    const cfg = LIGHTING_MODES[activeMode]
    const reg = REGIONAL_LIGHTING_PROFILES[activeRegionKey]
    // Regional tint applies softly as camera descends toward regional/city zoom (distance < 95)
    const regBlend = THREE.MathUtils.clamp((96 - distance) / 56, 0, 1)
    const sunMult = THREE.MathUtils.lerp(1, reg.sunMult, regBlend)
    const ambMult = THREE.MathUtils.lerp(1, reg.ambientMult, regBlend)
    const fillMult = THREE.MathUtils.lerp(1, reg.fillMult, regBlend)
    const fogMult = THREE.MathUtils.lerp(1, reg.fogDensityMult, regBlend)
    const tintW = reg.tintStrength * regBlend * (activeMode === 'night' ? 0.45 : 1.0)

    tmpSunColor.copy(cfg.sunColor).lerp(reg.sunTint, tintW)
    tmpHemiSky.copy(cfg.hemiSky).lerp(reg.hemiTint, tintW)
    tmpFogColor.copy(cfg.fogColor).lerp(reg.fogTint, tintW * 0.85)

    const k = reducedMotion ? 1 : Math.min(1, dt * 2.4)
    live.sunPos.lerp(cfg.sunPos, k)
    live.sunColor.lerp(tmpSunColor, k)
    live.sunIntensity = THREE.MathUtils.lerp(live.sunIntensity, cfg.sunIntensity * sunMult, k)
    live.ambientColor.lerp(cfg.ambientColor, k)
    live.ambientIntensity = THREE.MathUtils.lerp(live.ambientIntensity, cfg.ambientIntensity * ambMult, k)
    live.hemiSky.lerp(tmpHemiSky, k)
    live.hemiGround.lerp(cfg.hemiGround, k)
    live.hemiIntensity = THREE.MathUtils.lerp(live.hemiIntensity, cfg.hemiIntensity * (0.5 + ambMult * 0.5), k)
    live.rimColor.lerp(cfg.rimColor, k)
    live.rimIntensity = THREE.MathUtils.lerp(live.rimIntensity, cfg.rimIntensity, k)
    live.fillColor.lerp(cfg.fillColor, k)
    live.fillIntensity = THREE.MathUtils.lerp(live.fillIntensity, cfg.fillIntensity * fillMult, k)
    live.envIntensity = THREE.MathUtils.lerp(live.envIntensity, cfg.envIntensity * (0.7 + ambMult * 0.3), k)
    live.exposure = THREE.MathUtils.lerp(live.exposure, cfg.exposure, k)
    live.bgColor.lerp(cfg.bgColor, k)
    live.fogColor.lerp(tmpFogColor, k)
    live.fogDensityMult = THREE.MathUtils.lerp(live.fogDensityMult, fogMult, k)
    live.seaDeep.lerp(cfg.seaDeep, k)
    live.seaShallow.lerp(cfg.seaShallow, k)
    live.seaFoam.lerp(cfg.seaFoam, k)
    live.astrolabeGlow.lerp(cfg.astrolabeGlow, k)
    live.astrolabeIntensity = THREE.MathUtils.lerp(live.astrolabeIntensity, cfg.astrolabeIntensity, k)

    applyLiveLightingToScene()

    if (!reducedMotion) {
      oceanUniforms.uTime.value = timeSec
      cloudTex.offset.x = (cloudTex.offset.x + dt * 0.0044) % 1
      cloudTex.offset.y = (cloudTex.offset.y + dt * 0.0015) % 1

      // Gentle sun drift so shadows breathe across mountain ranges & citadels
      sunLight.position.set(
        live.sunPos.x + Math.sin(timeSec * 0.08) * 12,
        live.sunPos.y,
        live.sunPos.z + Math.cos(timeSec * 0.06) * 9
      )
      oceanUniforms.uSunDir.value.copy(sunLight.position).normalize()

      // Spin the GOT clockwork astrolabe rings & corner war-table cogs
      for (let i = 0; i < astrolabeRings.length; i++) {
        astrolabeRings[i].pivot.rotation.z += dt * astrolabeRings[i].speed
        astrolabeRings[i].pivot.rotation.y += dt * astrolabeRings[i].speed * 0.35
      }
      corona.scale.setScalar(1 + Math.sin(timeSec * 1.8) * 0.05)

      for (let i = 0; i < cornerGears.length; i++) {
        cornerGears[i].outer.rotation.y += dt * 0.14 * cornerGears[i].dir
        cornerGears[i].inner.rotation.y -= dt * 0.26 * cornerGears[i].dir
      }
      compOuter.mesh.rotation.y += dt * 0.045
    } else {
      sunLight.position.copy(live.sunPos)
      oceanUniforms.uSunDir.value.copy(live.sunPos).normalize()
    }

    // Keep astrolabe high above the table and out of the way when zooming tightly down onto castles
    astrolabeGroup.visible = distance < 140
    astrolabeGroup.position.y = THREE.MathUtils.lerp(56, 82, THREE.MathUtils.clamp((distance - 20) / 100, 0, 1))

    // Fade planar clouds completely clear before close architectural zoom so clouds never obscure castles
    const atmoScale = THREE.MathUtils.clamp(displaySettings.atmosphere, 0, 1.5)
    cloudMat.opacity = THREE.MathUtils.clamp((distance - 34) / 56, 0, 0.32) * atmoScale
    cloudLayer.visible = cloudMat.opacity > 0.015

    // Restrained distance-aware atmospheric fog: preserves horizon depth without ever obscuring landmarks or merging with snow
    if (scene.fog) {
      const baseFog = THREE.MathUtils.lerp(0.00055, 0.00175, THREE.MathUtils.clamp((distance - 14) / 135, 0, 1))
      scene.fog.density = baseFog * live.fogDensityMult * atmoScale
    }
  }

  function dispose() {
    if (envRenderTarget) {
      envRenderTarget.dispose()
      envRenderTarget = null
    }
    for (const d of disposables) d.dispose?.()
  }

  return {
    sunLight,
    ambientLight,
    hemiLight,
    rimLight,
    fillLight,
    initEnvironmentMap,
    bindTerrainHeightMap,
    setLightingMode,
    setDisplaySettings,
    getActiveRegionKey: () => activeRegionKey,
    getLiveLighting: () => ({
      sunPos: sunLight.position,
      sunColor: live.sunColor,
      fogColor: live.fogColor,
      activeMode,
      atmosphereScale: THREE.MathUtils.clamp(displaySettings.atmosphere, 0, 1.5),
    }),
    update,
    dispose,
  }
}
