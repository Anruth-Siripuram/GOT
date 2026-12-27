// Percentage-Closer Soft Shadows (PCSS) GLSL Chunk Injector (RS-05-01 to RS-05-04)
// Injects contact-hardening stratified blocker search + variable-radius Poisson-disk PCF
// via onBeforeCompile on shadow-receiving materials (terrain, bridges, settlements, landmarks).
// Adapted for Three.js 0.187.0 WebGL2 hardware `sampler2DShadow` (SHADOWMAP_TYPE_PCF).

const POISSON_DISK_GLSL = /* glsl */ `
const vec2 PCSS_POISSON[25] = vec2[25](
  vec2(-0.978698, -0.088412), vec2(-0.841121, 0.521165), vec2(-0.717460, -0.503220),
  vec2(-0.702933, 0.903134), vec2(-0.663198, 0.154820), vec2(-0.495102, -0.232887),
  vec2(-0.364238, -0.961791), vec2(-0.345866, -0.564379), vec2(-0.325663, 0.640370),
  vec2(-0.182714, 0.321329), vec2(-0.142613, -0.022736), vec2(-0.056428, -0.367290),
  vec2(-0.018585, 0.918882), vec2(0.038178, -0.728996), vec2(0.165990, 0.093112),
  vec2(0.253639, 0.719535), vec2(0.369549, -0.655019), vec2(0.423627, 0.429975),
  vec2(0.530747, -0.364971), vec2(0.566027, -0.940489), vec2(0.639332, 0.028412),
  vec2(0.652089, 0.669668), vec2(0.773797, 0.345012), vec2(0.968871, 0.840449),
  vec2(0.991882, -0.657338)
);

#if defined( SHADOWMAP_TYPE_PCF )
float pcssShadowFilterHW(sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowRadius, vec4 shadowCoord) {
  vec2 uv = shadowCoord.xy;
  float zReceiver = shadowCoord.z;
  vec2 texelSize = vec2(1.0) / shadowMapSize;
  float phi = interleavedGradientNoise(gl_FragCoord.xy) * 6.2831853;
  float s = sin(phi);
  float c = cos(phi);
  mat2 rot = mat2(c, -s, s, c);

  // 1. Stratified blocker-distance search on WebGL2 hardware sampler2DShadow (RS-05-02)
  // Distinguishes contact blockers (close to zReceiver -> sharp shadow) from elevated
  // blockers (far from zReceiver -> wide soft penumbra).
  vec2 searchRadius = max(2.2, shadowRadius * 2.1) * texelSize;
  float occNear = 0.0;
  float occMid = 0.0;
  float occFar = 0.0;
  for (int i = 0; i < PCSS_BLOCKER_SAMPLES; i++) {
    vec2 off = (rot * PCSS_POISSON[i]) * searchRadius;
    occNear += 1.0 - texture(shadowMap, vec3(uv + off * 0.45, zReceiver - 0.0005));
    occMid  += 1.0 - texture(shadowMap, vec3(uv + off,        zReceiver - 0.0032));
    occFar  += 1.0 - texture(shadowMap, vec3(uv + off * 1.4,  zReceiver - 0.0110));
  }
  float invB = 1.0 / float(PCSS_BLOCKER_SAMPLES);
  occNear *= invB;
  occMid  *= invB;
  occFar  *= invB;

  if (occNear + occMid + occFar < 0.002) return 1.0;

  // Contact-hardening penumbra radius: narrow when only near-contact occluders exist,
  // expanding smoothly when mid/far blockers dominate.
  float farRatio = (occMid * 0.45 + occFar * 1.15) / max(0.05, occNear + occMid + occFar);
  float penumbraPx = clamp(0.65 + farRatio * 7.8 * max(0.75, shadowRadius), 0.65, 9.5);
  vec2 filterRadius = texelSize * penumbraPx;

  // 2. Variable-radius Poisson-disk hardware PCF (4 hardware bilinear taps per call)
  float sum = 0.0;
  for (int i = 0; i < PCSS_PCF_SAMPLES; i++) {
    vec2 off = (rot * PCSS_POISSON[i]) * filterRadius;
    sum += texture(shadowMap, vec3(uv + off, zReceiver));
  }
  return sum / float(PCSS_PCF_SAMPLES);
}
#endif
`

export function applyPcssToMaterial(material, { blockerSamples = 16, pcfSamples = 25 } = {}) {
  if (!material || blockerSamples <= 0 || pcfSamples <= 0) return material
  if (material.userData?._pcssApplied) return material

  const bCount = Math.min(25, Math.max(4, Math.floor(blockerSamples)))
  const pCount = Math.min(25, Math.max(8, Math.floor(pcfSamples)))
  const prevCompile = material.onBeforeCompile
  const prevKey = material.customProgramCacheKey

  material.userData = { ...(material.userData || {}), _pcssApplied: true }
  material.customProgramCacheKey = () => {
    const base = typeof prevKey === 'function' ? prevKey.call(material) : ''
    return `${base}|pcss_hw_${bCount}_${pCount}`
  }

  material.onBeforeCompile = (shader, renderer) => {
    if (typeof prevCompile === 'function') prevCompile.call(material, shader, renderer)

    const defines = `
#define PCSS_BLOCKER_SAMPLES ${bCount}
#define PCSS_PCF_SAMPLES ${pCount}
${POISSON_DISK_GLSL}
`
    // Patch Three.js 0.187.0 shadowmap_pars_fragment hardware PCF branch with contact-hardening PCSS
    const anchor = 'float getShadow( sampler2DShadow shadowMap'
    if (shader.fragmentShader.includes(anchor) && !shader.fragmentShader.includes('pcssShadowFilterHW')) {
      shader.fragmentShader = shader.fragmentShader.replace(anchor, `${defines}\n${anchor}`)
      shader.fragmentShader = shader.fragmentShader.replace(
        /shadow = \(\s*texture\( shadowMap,[\s\S]*?\) \* 0\.2;/,
        `shadow = pcssShadowFilterHW( shadowMap, shadowMapSize, shadowRadius, shadowCoord );`
      )
    }
  }
  material.needsUpdate = true
  return material
}
