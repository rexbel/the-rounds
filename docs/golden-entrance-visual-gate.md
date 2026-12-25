# Golden Entrance, first visual benchmark

## Why

The approved Blue Hour concept is a cinematic art target, not a photographed or render-engine ground truth. B2.1 has strong interaction and motion QA but visibly flatter lighting, repetitive materials, less detailed architecture and angular vegetation. The entry scene is now our benchmark before expanding rooms or the cast. This candidate is a directional improvement, not completion of the 90% aspiration.

## Comparable evidence

The actual B2 baseline and actual candidate use a test-only 1440×810 CSS camera lock, 1612×907 framebuffer, 66° FOV, exposure 1, identical camera position, quaternion, view and projection matrices, fixed target, High quality and spawn. Native simulation time is matched within 0.0005 s. All original atlases, sky/environment, court field, new slate albedo/detail and real Golden geometry were ready. The normal playable frame (unlocked) is included as a separate view. No reference image, screenshot overlay, artificial camera still, or diagnostic probes are shipped. `npm run qa:visual` verifies 18 source/asset hashes plus matched camera/viewport/time/readiness; a camera-shift negative control rejects the mismatched comparison. It does not assign aesthetic scores.

- [Locked baseline](screenshots/golden-baseline-locked.png)
- [Locked candidate](screenshots/golden-candidate-locked.png)
- [Playable baseline](screenshots/golden-baseline-normal.png)
- [Playable candidate](screenshots/golden-candidate-normal.png)
- [Independent static Blender geometry proof](screenshots/Golden_Entrance_Art_Review.jpg) (different renderer/lighting/actor orientation; not native gameplay evidence)

## Human review rubric

Score each dimension 0 absent, 1 crude, 2 recognizable, 3 convincing but notable mismatch, 4 near target, 5 reference grade. These are subjective anchored review points, not a calibrated percentage of image similarity. Engineering owner compared the locked frames against the original concept:

| Category | Weight | Before / 5 | After / 5 | Before points | After points |
|---|---:|---:|---:|---:|---:|
| Camera and composition | 15 | 3 | 3 | 9 | 9 |
| Architecture and spatial depth | 20 | 3 | 3 | 12 | 12 |
| Lighting and contact | 25 | 2 | 3 | 10 | 15 |
| Materials and reflections | 20 | 2 | 3 | 8 | 12 |
| Foliage and streetscape | 10 | 2 | 3 | 4 | 6 |
| Character and environment scale | 10 | 3 | 3 | 6 | 6 |
| **Total directional review points** | **100** | | | **49** | **60** |

Frontend's independent initial assessment was 45→60. The 11-point engineering review gain comes from cooler darker slate, more plausible warm spill, stronger porch bronze and reflected contrast, actual overhead foliage and additional planting/trim. An intermediate overregular wavy reflection artifact was rejected and corrected rather than shipped. The current entrance still looks game stylized and the new floor can read too mirror-like across its broad foreground. Architecture and character scores did not improve. Do not interpret 60 points as 60% pixel similarity or the original 90% target.

## Next high-impact work

1. Rebuild deeper atrium and facade massing, vertical entrance scale, lit rooms, architectural framing and street edges from original modeled geometry: reference's three-dimensional interior is visible beyond glass.
2. Develop per-stone roughness and reflectance, microtexture/normal detail, irregular wetness, and physically plausible diffuse/contact lighting. Temper the overly polished planar reflection and bright repeated specular spots.
3. Use less angular, scale-accurate foliage, texture leaf structure, and make shadows believable, preserving collision-safe clearance. Refine hero garment proportions later.

Keep the real player camera/navigation, accessible controls, native motion gates, performance and actual art identity as separate release requirements. Re-score only on comparable captured browser frames and human review; no purely numerical or pixel-level threshold substitutes for art direction.

## Technical signoff

All original core tests, all ten independent motion gates and the new strict art/runtime tests pass; production build is clean. Native M4 Pro ANGLE Metal run passed 45/45 gameplay checks; High 60 render submissions/sec on arrival/reception/Enlace (p95 19.4/18.7/19.0 ms), Auto 60.1, Low intentional 8.5. This is renderer cadence, not compositor FPS or GPU utilization. The native performance viewport differs slightly from B2.1 (1920×907 CSS versus 1920×963), so compare directionally. Direct K1 kiosk click at actual visible rendered face (22,510) in fresh 747×933 arrival opens live map and preserves résumé focus; old annotation off-face (147,489) correctly misses at different orbit. Real wrong-role and delayed Golden assets use old canopy without a late replacement; actual art and both slate maps deliberately 404 preserve gameplay and older materials.

The exact 30-source/asset hash native motion trace records 6,999 actual samples; new rounds material identity and original actor identities retained on every sample. Player 15.2206m, rounds 13.4081m, consultant 6.4279m, 100% aligned and no backwards travel. Native actual scene identity independently measures nine visible Golden meshes (25,854 triangles), correct bound textures (six ready, Golden albedo and normal/detail, brick/window, baked court field and HDRI) and original hero/consultant/new rounds meshes. Actual deliberate 404 fallback has the same disk hashes but zero Golden geometry and old/1×1 slate bindings, so it must fail release. A source hash alone is not proof optional art loaded.

Reproduce: `npm ci; npm test; npm run build`, `gzip -dc qa/evidence/native-golden-final.json.gz >/tmp/golden-motion.json`, then `npm run qa:golden-release -- /tmp/golden-motion.json`. The gate requires 30-input actual motion, 18-input visual comparison, same-build companion measured nine meshes and all six texture bindings, and the 45-check report. Actual negative: `npm run qa:golden-release -- /tmp/golden-motion.json qa/golden-native-fallback-identity.json` must fail, and did fail specifically at slateAlbedo readiness. Camera shift, geometry flag and texture detail flag mutations also rejected. The included test-only collector scripts reproduce captures separately, not in the shipping app; all eight shipping GLBs have embedded assets only. Practical physical mobile hardware remains unverified. Independent QA and security approved this source delta for isolated owner-only review, not a public/stable promotion and not a completed art target.
