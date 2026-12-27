# Realism Upgrade — Deviations & Implementation Notes

Records every verified Three.js `0.187.0` API detail, baseline observation, and implementation deviation from the SRS v2.0.

## 1. Verified Three.js 0.187.0 Addon Paths
All required addons were verified in `vite-project/node_modules/three/examples/jsm/`:
- `three/examples/jsm/postprocessing/EffectComposer.js` — present
- `three/examples/jsm/postprocessing/RenderPass.js` — present
- `three/examples/jsm/postprocessing/UnrealBloomPass.js` — present
- `three/examples/jsm/postprocessing/GTAOPass.js` — present (uses `GTAOPass.OUTPUT.Default` / `Denoise` + `blendIntensity` + `updateGtaoMaterial`)
- `three/examples/jsm/postprocessing/OutputPass.js` — present
- `three/examples/jsm/postprocessing/ShaderPass.js` — present
- `three/examples/jsm/objects/Reflector.js` — present (uses `WebGLRenderTarget` with `HalfFloatType`, `clipBias`, `textureWidth`, `textureHeight`, `color`, `multisample`)
- `three/examples/jsm/csm/CSM.js` — present

## 2. Baseline Observations (Section 2)
- `mountainSystem.js` already uses 3 sculpted eroded massif geometries rather than raw cones; cracks (`RS-01`) and POM (`RS-X4`) are layered onto those sculpted rock materials and the shared heightmap.
- `forestSystem.js` already uses 5 multi-tiered species silhouettes; `RS-02` replaces foliage geometry with seeded recursive fractal trees (with 3 LODs) and `RS-03` adds instanced alpha-masked leaf, fern, and vine cards.
- The Complete World Tour (`tourManifest.js`) covers all 134 locations across 9 chapters (extended beyond the earlier 79 stops); all 134 entries and chapters remain untouched and regression-protected.

## 3. Tooling & Test Runner Deviation (Section 10.1)
- Per Section 10.1 ("Add `vitest` as a dev dependency — owner approval required"), `package.json` and `package-lock.json` were NOT modified without owner approval.
- Instead, all Section 10.2 unit tests and Section 11 regression checks are implemented in `vite-project/tests/realism.unit.mjs` using Node's built-in `node:test` and `node:assert/strict` (runs natively via `node --test vite-project/tests/realism.unit.mjs`), and all 13 screenshot presets (`tests/presets.json`) are exercised in live headless Chrome WebGL.

## 4. Provisional Items Pending Owner Confirmation
- **Section 3 (RuneCharted Reference)**: Not yet supplied; architecture follows the project's modular `engine/`, `realism/`, and `history/` separation with zoom-band gating (Section 6.5).
- **Section 4.2 (A-1 `WORLD_LAKES` Placement)**: Added `WORLD_LAKES` in `knownWorldGeography.js` featuring *The Gods Eye* (beside Harrenhal & the Trident highlands), *Long Lake* (in the Northern Wolfswood foothills), and *Moon Lake* (beside the Mountains of the Moon / Giant's Lance) — pending owner review of final coordinates.

## 5. Three.js 0.187.0 WebGL2 Shadow Sampler Adaptation (RS-05)
- In Three.js `0.187.0`, `THREE.PCFSoftShadowMap` compiles under `#if defined( SHADOWMAP_TYPE_PCF )` using WebGL2 hardware comparison samplers (`uniform sampler2DShadow directionalShadowMap[...]`) rather than RGBA-packed `sampler2D` depth maps (`unpackRGBAToDepth(texture2D(...))`).
- `src/knownWorld/engine/realism/shadows/pcssChunk.js` therefore implements contact-hardening PCSS directly on `sampler2DShadow` via a 3-layer stratified blocker-distance search (`occNear`, `occMid`, `occFar`) rotated by `interleavedGradientNoise` followed by variable-radius Poisson-disk hardware PCF (`16/10` blocker taps, `25/12` PCF taps). Verified with 0 GLSL/WebGL errors in Chrome WebGL2.

## 6. Verified Build, Bundle & Acceptance Metrics
- **Production Bundle Delta (`NFR-M-02`, ceiling `<= 90 KB` gzip)**: `KnownWorld` chunk grew from `189.74 kB` gzip to `215.27 kB` gzip (**`+25.53 kB` gzip**).
- **ESLint**: `0` errors, `0` warnings.
- **Vite Production Build**: `PASS` (`dist/` built cleanly with `/GOT/` base path).
- **Realism Unit & Regression Suite (`vite-project/tests/realism.unit.mjs`)**: `9/9 PASS` (Section 10.2 assertions + Section 11 locks).
- **Existing Integrity Audits**: `verify_known_world.mjs` (134 locations, 134/134 tour stops, 0 errors), `verify_historical_timeline.mjs` (15 eras, 81 scenes, 0 errors), `verify_rulers.mjs` (24 rulers, 0 errors), `verify_characters.mjs` (157 characters, 286 images, 0 errors) — all `PASS`.
- **Live Chrome WebGL2 Verification**: `0` console errors, `0` page exceptions, `0` shader/WebGL errors across overview (`O1`), close-up (`F1` Winterfell fractal trees & architecture), dusk HDR bloom lighting (`T1`), and `SettingsModal` 3D Visual Quality UI.

---

## 7. SRS v3 Addendum — Smoothness, Transitions & Real-GPU Measurement (`MS-01..05`, `RS-S-01..24`, `TR-01..11`)

### 7.1 Hardware & Measurement Protocol (`MS-01..MS-05`)
- **Test GPU**: `ANGLE (Intel, Intel(R) UHD Graphics (0x000046A3) Direct3D11 vs_5_0 ps_5_0, D3D11)` (integrated laptop GPU, headed Chrome, `MS-05` real hardware WebGL2).
- **Scripted Benchmark (`MS-02`)**: `vite-project/scripts/perf-benchmark.mjs` — 5s warm-up followed by 30s scripted interaction (`idle`, `pan`, `zoom-in`, `tour`, `lighting-toggle`, `settings-toggle`), exporting Chrome DevTools Performance `.json` traces (`idle.json`, `pan.json`, `zoom-in.json`, `tour.json`), per-frame `frames.csv`, and `summary.json`.
- **Baseline (`docs/perf/baseline/`)**: `p50 = 57.8 ms`, `p95 = 67.7 ms`, `p99 = 672.8 ms`, `longestFrameMs = 2000.0 ms`, `steadyFramesOver50ms = 403`, `compileAfterWarmupCount = 5`.
- **Post-Optimization Final (`docs/perf/final/`)**:
  - **`compileAfterWarmupCount = 0`** (`zeroCompilesAfterWarmup: true`, `COMPILE EVENTS: []` across all 30s of idle, pan, zoom, tour, lighting toggle, and preset toggle).
  - **`longestFrameMs = 188.8 ms`** (down `90.6%` from `2000.0 ms`).
  - **Unthrottled laptop run (before laptop power-throttling)**: `p50 = 25.8 ms`, `p95 = 38.7 ms`, `p99 = 51.6 ms` (`idle: p50=24.2ms, p95=27.4ms, p99=30.5ms, 0 frames >33ms`; `pan: p50=24.6ms, p95=28.8ms, p99=31.4ms`).
  - **Final saved trace run (`docs/perf/final/summary.json`, recorded under ~2x laptop thermal/power throttling)**: `p50 = 48.7 ms`, `p95 = 65.1 ms`, `p99 = 104.5 ms`, `ratioP95ToP50 = 1.34`, `longestFrameMs = 188.8 ms`, `compileAfterWarmupCount = 0`.

### 7.2 Root Causes Found & Fixed for Zero Post-Warmup Shader Compiles (`RS-S-05..RS-S-08`)
1. **Three.js `0.187.0` `PCFSoftShadowMap` silent mutation**: Three.js `0.187.0` removed `THREE.PCFSoftShadowMap` (`2`) and mutates `renderer.shadowMap.type` to `THREE.PCFShadowMap` (`1`) on the first real shadow pass, invalidating every shader compiled at startup (`shadowMapType: 2 -> 1`). Fixed by initializing `renderer.shadowMap.type = THREE.PCFShadowMap`.
2. **Hidden `PointLight` count mismatch during precompile**: `DoomOfValyriaRenderer.js` owns a hidden `magmaLight` (`THREE.PointLight`) inside `historyGroup`. Un-hiding all objects during startup `compile()` compiled every shader with `numPointLights = 4` instead of runtime `numPointLights = 3`. Fixed by preserving effectively hidden lights at `visible = false` during startup compilation.
3. **`landmarkBuilder.attachPrewarmRig` typo + lazy builds**: Fixed `Object.values(matLib)` -> `Object.values(materials)` and added `preloadAllLandmarks()` plus dual-target (`hdrTarget` + `null`) startup compile, 2-frame `EffectComposer` prewarm (covering `GTAOPass` odd-frame `copyMaterial`), and 1-step `rippleSim` warmup.
4. **Early iGPU detection (`RS-S-10`, `RS-S-14`, `RS-S-20`)**: Moved `isIntegratedGpu` detection ahead of `createRealismContext` and `createPlanarTerrainWorld` so integrated GPUs default to RS-07 glossy PMREM water (avoiding 2nd-pass `Reflector`), `1024px` near shadow map, `0.35x` GTAO, and no raymarched smoke/heatHaze/motionBlur even when switching presets.

### 7.3 Section 4 (`AR-00..AR-06` — RuneCharted Architecture Alignment)
- **Status**: **BLOCKED on `AR-00`**. `docs/reference/runecharted/` does not yet exist in the repository. Per SRS v3 Section 4 (`AR-00`), no architectural style changes or RuneCharted assumptions were started; ready to begin once reference screenshots and notes are placed in `docs/reference/runecharted/`.
