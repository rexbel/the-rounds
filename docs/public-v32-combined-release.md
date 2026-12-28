# Public V31–V32: optional R2 streaming, reliable startup, stable basement framing

Published December 28, 2026 UTC at [rounds.nextrex.health](https://rounds.nextrex.health), also available at the original [public hosted address](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).

## Why

The mobile startup work in V30 reduced transfer size, but a simulated network stall revealed a subtle problem: the idle watchdog aborted the whole preferred model instead of recovering to the exact uncompressed original. The older hospital ultimately appeared, with missing campus detail. Separately, the garden's rowhouse joins contained narrow visible gaps, and the general camera selected a different azimuth when the tight basement constrained its boom. That made directional swipes feel unpredictable.

## V31: public R2 pilot (optional)

The pilot uses a single immutable, licensed public mobile basement GLB, crediting Bilal Erraji's Metric Lab (CC BY 4.0, existing attribution retained). The object is pinned to 9,370,156 bytes and SHA-256 `06c6cae43d8545aab17f6e6bebf321c8946eb189cc13c9f619c518a70bfddb8a`. An explicit `?r2B1=1` on one of the two approved HTTPS public origins enables the pilot only when the compact mobile route requests the basement. Desktop and normal visits retain prior local delivery. No remote preload, credentials, redirects, external resource URIs, or extra model objects. Exact URL, length, GLB structure and hash are checked before parsing. Remote failures fall back first to the bit-identical local compact model and then to the existing original. The same public-only origin policy and exact-path CSP remain in V32. CORS allows the two portfolio origins, not arbitrary origins; it is not authentication. No local assets removed, no claimed storage or startup gain from the R2 pilot itself.

## V32: three combined refinements

- **Startup:** Each wire attempt owns its own idle watchdog. A stalled compressed response is aborted before the one original-model attempt starts. The parent's cancellation, absolute 90-second request ceiling and 125-second queue boundary remain. Existing eight public gzip companions remain unchanged, with exact hash and byte-length checks. If both preferred forms fail and the older hospital is used, the interface explicitly reports that some details are unavailable.
- **Skyline:** Adjacent existing scenic rowhouse transforms align depth and widen the authored modules horizontally by 4.5%. No new materials, textures, meshes, draw calls or playable obstacles. Existing Brooklyn attribution retained.
- **Camera:** The real active basement state selects a dedicated camera-only orbit. It never changes requested azimuth to gain boom length, protects the body framing and handles the source-certified opaque trim. The strict solver remains at 67° compact / 64° desktop; display FOV is widened to 78° compact / 72° desktop. No collision/physics change, no change to other floor cameras. The camera still has an overhead perspective in tight spaces; this is a modest optical reframing, not restored unrestricted third-person movement.

## Verification

| Test | Result |
| --- | --- |
| Full public regression | 88 commands passed |
| Skyline source triangle rays | 157 prior misses → 0 misses / 315 |
| Basement camera proxy coverage | 50,004 samples passed |
| Motion continuity | 43,758 forward/reverse samples at 30/60/120 Hz |
| Actual source rays / optical projection | 936 / 1,404 passed |
| Native compact orbit | four 255px forward swipes each about +1.02 rad, reverse −1.02 rad; stable 1.4m radius and 2.9m rise at lift |
| Native interaction | actual Brief opened, basement route and return to atrium passed |
| Native 18 s midstream stall | first 32,768 compressed bytes, aborted idle at ~15s; exact original requested once, full campus retained; ready 15.544s, Begin 0.783s |
| Native double404 | gzip → original → legacy once each; degraded status truthful; ready 0.707s, Begin 0.696s, movement works |
| Independent security/privacy | 76 static files, 43 existing approved web URLs, all assets/license hashes unchanged; passed |
| Hosted checks | both public addresses root and opt-in identify exact V32; main JS, local compact basement and representative gzip response hashes matched; R2 CORS allowed only approved public origins in tests |

Actual live public compact smoke: normal URL requested the exact local optimized B1 model and no remote object. The explicit opt-in URL loaded upper campus in 3.651s and Begin to HUD in 0.970s; no B1/R2 request occurred during startup. Selecting B1 Load & Guide requested only the pinned remote object; readiness upper bound 0.319s with cache state uncertain, not a performance comparison. Three directional drags, actual Brief interaction and elevator return passed. No error except the pre-existing Rapier warning.

Timing measurements are controlled native Mac Chrome values, not predictions of iPhone performance or a guarantee of network speed. The corresponding owner-review camera, skyline and startup refinements passed device acceptance on the physical iPhone before public promotion. The wider camera and exact public candidate were checked with native gameplay. This public release is not a claim that every possible room view is unobstructed.

## Actual canvas evidence

| Garden | Basement |
| --- | --- |
| ![Continuous garden rowhouses](screenshots/v32-native-garden.png) | ![Wider basement framing](screenshots/v32-native-basement.png) |

393 × 643 PNGs exported from native Mac Chrome actual gameplay, after rebuilding exact public source and matching the production main hash, then using an isolated QA-only capture control. The export excludes HTML HUD; no concept generation, no donor binaries or hidden discovery content. Garden SHA-256 `1bdccfb1ffea56d8a484daa3d0fcc3f11490c91896725982d43131de1015c840` (386,093 bytes); basement SHA-256 `07d2de3fc85d3fa34246eb875b7cee2f87b3d845d1eec8fed0ace5413a019e16` (312,420 bytes).

## Immutable release fingerprints

Public V31: 76 files, 264,180,277 bytes. Main `index-C_ODZ7gX.js` SHA-256 `5eca1dca8732114e93c7f9910eb6157e58765b382ad32871eacd815f1ec008dc`. Static manifest SHA-256 `42d5aee5fcc19d4bda584e4b21371442256747e1126ecc043b9e6bf7fe4f953b`.

Public V32: 76 files, 264,183,683 bytes (+3,406 bytes); 73 pre-existing paths byte-identical, all original art and audio retained. Main `index-ZsJgbwyb.js` SHA-256 `f0da2d6b5b56c49209b5304d56eecb5bef1e4d26094fdb1d8dca9bf9ce6fdb78`. Static manifest SHA-256 `dfea49b3daa1146009726210bc69e6cf177f1719cf85464f8a0e4a0769af8f68`. Exact artifact validated before publication. No new asset downloads or R2 uploads.

## Next step

Evaluate remote-first lazy delivery under controlled failure and slow connections while retaining the exact local compact fallback. Only then consider reclaiming that local duplicate, retaining the full original fallback; further asset migration requires provenance and independent verification. Reception seating (CC0) and attributed atrium ceiling are candidates for a subsequent wave. This report does not authorize removal or transfer of additional assets.

[Scoped source and regression references](public-v32-source/).
