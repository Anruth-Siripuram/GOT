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
