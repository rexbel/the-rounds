# Authored clinician review

## Why
The previous procedural body retained an artificial silhouette despite substantial improvements to head, lighting, and locomotion. A sequence of locally rendered art experiments established that visually credible garment topology must precede optimization and integration. The approved direction uses the MIT Microsoft Rocketbox medical asset as an authored donor, combined with the original playable face and hair. No stock purchase or proprietary marketplace asset is involved.

## What
One separately selected clinician, with a full 80-joint donor skin, white coat, real V-neck scrub chest, and generic ID badge. The native asset occupies approximately 1.64 MiB, with 21,641 triangles and 13,031 split vertices. Other NPCs continue to use their original rigs and models. All Golden Entrance art, menus, guided routes, collision and map interactions remain in their accepted state. This is a private visual iteration, not a 90% concept-fidelity claim.

## How
See [asset provenance and isolated rebuild](../assets/rocketbox/README.md), [source/rig integration](rocketbox-hero-runtime.md), and tests. The independent geometry oracle uses actual skinned eye and shoe material vertices and the production selection/constructor, rather than relying on the controller's declared heading or support lists. The 30/60/120 Hz test exercises actual skin contact. Separate inversion controls must reject every inverted actor, only an inverted player, and only an inverted rounds clinician respectively. Production KCC tests exercise reverse, collision recovery, and guided egress. All 11 independent release gates plus core tests and build succeeded with the exact model and runtime; a source hash is not proof that an optional asset mounted.

The native combined verifier additionally requires actual rendered intro and world model identities, 80 true joints, the distinct authored coat and actual support measurements, prior four NPCs and Golden scene geometry/textures, all 48 unique named workflow checks, and the source-bound trace. Missing/malformed and late optional asset faults are evaluated separately; a fallback must continue to work but must never count as the authored-hero success. Native review, not Blender portrait lighting or automated scores alone, determines whether the body and skin motion look acceptable. No claim of pixel fidelity or physical mobile testing.

The first browser rendering revealed charcoal cloth from omitted glTF metallic factors (the glTF default is metallic 1). A source correction explicitly set all five donor dielectric materials to zero metalness. The revised GLB hash is `5849f5c3fc1f06c3104792d777eb2173f4c426729298cd71952699ba55957b0e`; its complete binary chunk (1,662,652 bytes, SHA256 `02e659f61f56dc1e59d8e99d99e48af83112eb4d1f186eddd454decfe79a6d93`) is identical to the pre-correction asset. Only JSON material properties changed. A runtime guard rejects missing/metallic donor cloth, skin, rubber and leather, without altering bronze/gold badge materials. Native report hashes and the actual mounted five material properties are required, separately from source hashes. Corrected asset, runtime guard, core tests, all independent gates, and production build passed again.

## Native run
[Actual matched body comparison](screenshots/rocketbox-matched-body.png) · [Warm actual portrait](screenshots/rocketbox-warm.png) · [Arrival kiosk](screenshots/rocketbox-intro.png) · [Courtyard game view](screenshots/rocketbox-game.png) · [Sampled walking/turning pose contact sheet](screenshots/rocketbox-stride-contact.png). These are actual native browser renders, not concept renders. The authored clothing drape and relaxed pose are a substantial improvement. At close inspection the neckline transition is still angular, and the scrub chest appears dark green/olive under warm dusk lighting. The face retains its prior stylization and no architecture changes were included.

The Mac mini's M4 Pro Metal browser passed 48/48 named workflow checks with actual 80-joint hero in introduction and game plus 4 original other actors. 6,984 actual simulation records: player 15.21895m, rounds 13.41898m and consultant 6.42813m, each 100% direction-aligned travel and zero backward distance. Actual plantar support was 0.083m at the planted foot, 0.003m above the ground, across 3,731 planted foot samples. Render submission cadence during High segments ranged ~40–60/s (p95 ~17.6–21.9ms), Auto High ~60/s; Low intentionally throttled ~8.5/s. This is renderer submission timing, not compositor FPS nor GPU utilization.

Actual same-hash 404 hero fallback preserved the prior premium avatar (24,064 vertices, 13 actual joints) in both scenes. Both independently failed the release verifier, as should stale report source hash and mutated donor metalness proof. Wrong-role 200, malformed 200, delayed actual 200 beyond six-second decision, early context loss during loading, 747×933 direct physical kiosk at visible (22,515) and 390×844 planned map/resume flow all passed native UI testing; physical phone not tested.

Evidence files and exact collector are in `qa/`. To replay:
```sh
gzip -dc qa/evidence/rocketbox-native-motion-telemetry.json.gz >/tmp/rocketbox-native-motion.json
npm run qa:rocketbox-release -- /tmp/rocketbox-native-motion.json
```
