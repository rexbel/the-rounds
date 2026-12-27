# Public V21 release — clinician motion and garden wayfinding

## Why
An immersive portfolio needs a natural, collision-safe clinician gait and a clear choice of routes. Improvements address the previously wide, outward foot stance, apparent crouch, visible shoulder jerk and arm stiffness, while preserving actual gameplay and the public source/fictional content boundary.

## What changed
The garden authoring contract removes only 198 exact obsolete teal/bronze wayfinding triangles after the existing 84-face zebra retirement succeeds. Both geometry roles preflight ordered source signatures before either is changed; commit fault or mount failure rolls back, and missing/mismatching source retains the existing visual. Recessed lit branch, medallion, retained hospital guide, actual world paths/collision, map/tours and progress are unchanged.

The clinician uses the existing exact 80-bone Rocketbox model. Measured collision-resolved distance and existing foot support still own phase; no source root motion. The M1 source capture contributes small upper pose and lateral pelvis traces. M2 corrects actual bind shoe toe-out (about ±13° to mild ±5–6°), narrows ankle placement (steady median 260→177mm, neutral273→200mm), extends stance knee (P5 21.7→10.7°, median35.6→26.4°), and uses source-derived swing timing, clearance and bounded pitch (peak flex68.5°). M3 fits existing upper capture to a periodic three-harmonic smooth waveform, soft-caps rotations, and bounds above-hip-parent spine follow to 27mm without changing actual lower geometry, root or phase.

## Source/provenance
Open Motion Project by ACCAD / The Ohio State University, [MoCap System and Data](https://accad.osu.edu/research/motion-lab/mocap-system-and-data), [CC BY 3.0 Unported](https://creativecommons.org/licenses/by/3.0/). Official Male1 BVH archive SHA256 1cd26aeac2ee7f20e3c0fe5082e633201bb136a714ae8f684a4f34c4421f4627; selected Male1_B3_Walk.bvh SHA256 5acbd06ab7f5f0dcaa5b70c1caeba3e972e1472050ab92f9b8846ac1c8cd034e, actual 183 frames at 30Hz. Upper loop frames47–81 (1.133s, 1.486m source stride); normalized source parent-local rotations and pelvis side waveform, actual source left/right swing portions65–81/48–64 into trajectory/pitch curves. Existing derivative only in code, no raw donor, source model, extra texture, new audio, or runtime dependencies. Motion capture source and license are credited in experience settings; no camera/performance claim or production clinical claim.

## Verification
Existing actual model tests plus explicit rear and upper semantic comparisons on both desktop/mobile meshes and 30/60/120 Hz. The old wide V gait and shoulder jerk are deliberate negative controls. Independent matched actual weighted-vertex steady 1.13m/s 60Hz diagnostics reduce shoulder/forearm/hand acceleration peak 51.6→27.5 / 60.3→27.7 / 84.2→27.8m/s². Torso residual peak43.5 remains because lower pose and actual support are preserved. All measured lower hip/knee/ankle and support vertices identical in the upper-only comparison; whole character envelope delta≤26.21mm and coat edge difference≤11.6mm. Measurements are finite-difference source pose quantities, not physiology, performance or universal phone smoothness. The owner accepted overall gait improvement on physical iPhone as a subjective judgement; the exact public hosted candidate needs separate validation. No independent full set of physically tested public phone routes or frame-rate claims.

## Published release and exact artifact
- Hosted public source commit `007c1dc4fad29ca1a02fea92c121698f886d6cc9`, parent V20 `3e41ac1379a4f211c0e2e00258849fbd6beae602`.
- Public URL: https://the-rounds-portfolio.rexbelgarde.chatgpt.site/ ; published December 27, 2026.
- 64 static files, 251,234,867 bytes (+17,847 versus V20); all 61 others retain exact hashes, including all 57 rendered art/audio assets, three launch assets and CSS. The roof chunk's only difference is its dependency filename.
- Main bundle index-BZ2IGrSK.js SHA256 bb42c0cedd665ee723f00696db2e34896ca152f75114e19c4166756bb3ada588. Anonymous live HTML, main JS, roof chunk, CSS and share card verified. [Static manifest](public-v21-static-manifest.json).
- All 68 release scripts and production build returned exit 0. Independent security review confirmed the public-safe boundary, unchanged CSP and no new network behavior except two optional source credit links.
- Native Mac Chrome hosted smoke: compact 393 × 643, desktop 1920 × 963. Begin Rounds, physical joystick forward/reverse/turn, desktop keyboard forward/reverse, and Guide navigation into actual library Enlace plaque passed. No console errors. Visible pose faces motion in inspected snapshots. No native frame cadence reported because public production profiling is disabled. Physical iPhone V54 visual judgement applies to the same motion module, not an independently profiled public browser session.
- Source archive deliberately contains scoped text only, not the full hosted build or restricted asset redistribution. Exact source files in [public-v21-source](public-v21-source/). Prior native campus screenshots remain accurately labeled V19 and share card V20.

## Visual comparison
![Public V20 versus V21 actual model diagnostic](screenshots/v21-public-gait-comparison.png)

Matched camera rear/side pose sheet. Original public GLB identical in both versions, SHA256 5849f5c3fc1f06c3104792d777eb2173f4c426729298cd71952699ba55957b0e. Actual Three.js skinned geometry re-rendered offline in CPU Blender with original textures; no private environment or native gameplay claim. Sheet SHA256 fac289aedd77b09bb6683c738c0013992f73f15b1de419155e3a77994e012525.
