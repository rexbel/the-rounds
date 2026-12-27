# Public V28 — Project Library and Teaching Ward immersion

Released December 27, 2026. [Explore The Rounds live](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).

## Why

The 3D campus's library and clinical teaching ward were comparatively sparse beside the richer authored basement and rooftop. Owner feedback also identified the rear media-wall plaque intersecting the projected mezzanine rail. The objective was a more credible environment with stronger material hierarchy and visual storytelling, while preserving navigation, project interactions, mobile behavior and the earlier performance improvements.

The concept references were design targets, not rendered gameplay. Implementation retained the existing authored room plans, licensed art and geometry roles. A 1.40 m sign lift was rejected because it clipped near the top of a compact gameplay view; the calibrated 0.75 m lift was accepted after native visual testing and physical iPhone testing of the corresponding owner review release.

## What changed

- **Library:** warm walnut acoustic slats, restrained satin bronze trim, dark recessed media-screen bezels, additional book detail and neutral satin tile. The complete rear title board and raised lettering were moved 0.75 m together; the existing sign and its border are retained. The new upper/lower wall finish bands clear the title. 1,624 source header faces selected, 2,292 merged trim/book detail triangles, no additional material draws for this library refinement.
- **Teaching Ward:** distinguishable functional ceramic recess (93 mm below the previous flat top), brushed steel fixtures, soap and towel dispensers, acoustic/clinical panel seams, more believable vinyl, curtain and linen finishes, and warmer existing practical illumination. The modification retires 404 exact old faces and adds 3,378 triangles across eight material batches (net 2,974 triangles). No extra shadow/reflection pass. A resident 128 × 128 RGBA texture generates subtle floor grain locally rather than fetching another asset.
- **Preserved:** source models, material roles, existing links, clinical exercise content, physical prompts, room layouts, navigation, guide routes, camera behavior, startup loading and access levels. The scope is visual, not a new clinical functionality claim.

## How

Both finish modules certify the existing source roles before applying changes. They select precisely bounded indexed faces and validate signatures, clone/merge replacement surfaces into existing geometry or bounded new material batches, preserve nonselected vertices and original marker positions, and retain rollback/fallback behavior on invalid source. Recomputed geometry bounds prevent stale culling. The library title board and its text are moved as one design unit; all other labels remain unchanged.

The [four exact scoped source/test snapshots](public-v28-source/) are preserved as technical references, not a standalone hosted runtime. The original-art edition at the repository root remains independently runnable. The complete hosted asset pack is not redistributed.

## Verification

- Exact public release source passed 81 regression commands and production build, including certified library and ward roles, negative source/signature controls, rollback, nonselected vertex preservation, bowl depth, 72 physical ward bearings per applicable source variant, and the unaffected legacy fallback.
- Native desktop and compact Mac Chrome QA used the exact public built payload. Both rooms rendered with the intended changes, including title clearance; actual Guide and physical Enlace/Crowd Dx interactions worked. In the matched ordinary desktop library route, p95 draw interval was 17.3 ms both before and after. The compact ward observed its usual 50 ms p95 draw interval with no console errors. These are bounded measurements, not a general frame-rate improvement or a measured physical iPhone result. The owner confirmed the corresponding private review version on an actual iPhone before promotion.
- Independent source and compiled security review verified unchanged 59 asset/license hashes, three launch assets and 42 approved URLs; no new private links, data transfers, storage, telemetry, permission changes or external GLB references.
- Exact static output: 67 files, 255,163,125 bytes (+21,935 bytes versus V27); 64 of the 67 files are byte identical, with only HTML and the main/roof chunk references changing. The 59 original asset/license and three launch files match the preceding release. No new asset download.
- Publication confirmed public V28 with anonymous root returning the expected new bundle and exact served main JS, roof chunk and meshopt decoder SHA-256. Private review edition remained protected.

### Native captures

| Capture | Resolution | SHA-256 |
| --- | --- | --- |
| [Teaching Ward](screenshots/v28-native-ward.png) | 1920 × 963 | `260eacd3c48088f6da9eddeab410023646d3c621f24b82ee2cdfbd9bf2d6fe26` |
| [Project Library](screenshots/v28-native-library.png) | 1920 × 963 | `d060786a96176fefd54f0eb6dbbfe25946674ee146ad443f9c9f97434ffbbb22` |

Actual native WebGL canvases from the exact public V28 candidate, captured by an isolated QA-only explicit-next-draw exporter at the first paused ward cinematic chapter and second library chapter angle. No generated art, UI overlays, review-only content or hidden discoveries. The capture tool is not part of the deployed application.

### Release fingerprints

- Public source commit: `46fd0ae3bc39fb1f5510d04fe32c0757b5ac1976` (preceding public source `6f7f98ed533075f3b471f3a3f6803f2c36bc1934`).
- Static artifact manifest SHA-256: `46ba0deb0248b986d35eea388b14563896aa687aeb1e5dab039f9c8999af03f7`.
- Served main `assets/index-Cdu0UHvO.js` SHA-256: `b86374d2e301a3391906e870ecd0f4b8d36f2350d03efea0ceb8eeac20f4b883`.
- Scoped verification source hashes are listed in [source README](public-v28-source/README.md).
