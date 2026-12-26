# D2 scanned wet slate, verified material source release

> **Historical exact D2 source qualification:** This evidence belongs to the [D2 release archive](https://github.com/rexbel/the-rounds/tree/release/d2-paving). Later public source changes require their own source-bound native evidence.

Exact accepted D1b baseline: main `6566cce5…`, lookdev `055b4313…`, court optics `5e8b7259…`. D2 changes only `lookdev.js`, `golden-lighting.js`, and adds one derived CC0 data atlas `public/environment/d2-slate-scan.png`. Court optics, scene, geometry/rig/controller/guide and all original textures remain byte identical. Final `lookdev.js` SHA 3af0c6bb27a2fd31e377280a94530bf361d90f19d7a9fd8c3c2e6f7954353620; golden-lighting SHA 7f081274d73b8c84fbc849f16b34bcac531a43de1437ac1a370719b64b16d6d9; atlas 15ff092b70203dad10e013d440929541a3679370246831632544011bfe2a6e9e (1,001,381 bytes).

Actual GLB source retains 936 separate modeled slabs, 1872 horizontal triangles, as verified in both base and optional completed campus. D2 matches the actual staggered grid dimensions as local shader coordinates, with physical slab edge mask feathered inside each slab to keep planar reflection out of the original grout. Each cell deterministically selects one of six padded seam-free scan patches. Actual packed RGB is tangent XY/roughness, alpha neutral scanned luminance (not opacity). Flips invert the respective normal sign; all original albedo, original atlas and court contact remain. Approved final bounded dampening .16 micro-normal and .27 minimum wet roughness. Existing reflection still uses original real low-resolution mirrored scene and selective refresh. D2 changes localized wet breakup, not new geometry or global lighting. No vegetation changes. Optional scan is deferred, validates actual 768x512 raster, failure retains original shader branch and original texture. No paid assets.

Source/license: official Poly Haven slate_floor https://polyhaven.com/a/slate_floor CC0 https://polyhaven.com/license. `assets/d2/` contains exact source download/checksum record, original crop/channel generator and final manifest; generator output `d2-slate-scan-atlas.png` is copied verbatim to runtime filename `d2-slate-scan.png`. Original map files can be retrieved from verified manifest URLs and hashes. Reproduce using Blender Python as documented in `assets/d2/README.md`. Included foliage alpha audit is planning only, not an applied modification.

Native matched art: actual 1440×810 CSS viewport, 1612×907 framebuffer, High, same camera/pose/projection/exposure/asset readiness except new atlas. Reduced motion; simulation timestamps differ, documented. Three matches arrival/orbit/threshold. Test-only camera stage after actual entrance guide, then immediately restores live actor. Independent art review passes readable modeled joints, irregular broken reflections, warm threshold and no scene palette change. It remains a game shader, not photoreal render. The matched visual benchmark was isolated from the accepted runtime before integration.

Verification: `node test-d1b-material.mjs` retains exact baseline all unrelated protected programs (D1b paver 0 fingerprint deliberately updated to exact D2 program; charcoal edge preserved original old paver fingerprint). `node test-d2-slate.mjs` asserts all 936 exact centers and dimensions in each actual GLB, exact new texture hash and dimensions, targeted six material roles, actual generated shader/reflector and negative asphalt/charcoal edge/indoor/glass/vegetation. Native test-only collector separately measures actual active compiled paver program and reflector uniforms, runtime actual new texture and geometry; missing scan test must preserve original fallback and route. No diagnostics shipped.

## Verified native result

[Matched actual full frames](screenshots/d2-native-matched-full.png) · [100% pixel crops](screenshots/d2-native-target-crops.png) · [Camera and source metadata](../qa/d2-native-matched-metadata.json)

The independent scoped native art gate passed after a single bounded highlight damping correction. Actual native High, Auto, Low and portrait workflows passed: 48 original + 30 campus checks, 17 missing-campus fallback checks, and 4 each when the optional scan was missing (HTTP404) or delivered as a valid PNG with incorrect dimensions. Source-bound replay verifies all 40 input hashes, 6,267 actual motion samples, six real compiled paver materials, actual loaded 768×512 data texture and reflection masks, 936 modeled slabs, 1,872 actual top triangles; 4/24 retained ceiling/fascia triangles and 2 dielectric glass instances; 13 unit shader fingerprints. Native responsive visible kiosk and guided ward interactions retained. Actual renderer submission cadence project routes about 55–58/s; not compositor FPS or physical phone benchmarking. No unexpected shader/link/console errors observed.

Replay the exact verified D2 source:

```sh
npm ci
npm test
npm run build
gzip -dc qa/evidence/native-d2-final.json.gz > /tmp/rounds-d2-motion.json
npm run qa:d2-release -- /tmp/rounds-d2-motion.json
```

The release gate refuses stale atlas identity, missing actual slab, omitted material role, stale compiled program, wrong texture dimensions, incorrect targeted roles, removed reflection seam mask, lost D1b glass transparency, fallback or missing scan submitted as successful core, duplicate fallback evidence, and healthy scan submitted as fallback. All twelve actual negative controls failed as intended. Actual fallback preserves prior material shading and existing gameplay; missing scan and wrong-dimension reports are separate captures. This generated data atlas is optional and not a requirement for Start. No diagnostics in production. The source qualification is separate from any Site deployment; no foliage changes.

## Independent source release replay

A clean isolated Mac checkout independently reproduced all twelve negative controls and checked each expected assertion, not merely a nonzero exit. [Replay script](../qa/replay-d2-negative-controls.py) and [summary](../qa/d2-independent-negative-replay-summary.json) are retained. From the repository root, after `npm ci`:

```sh
OUT=$(mktemp -d)
gzip -dc qa/evidence/native-d2-final.json.gz > "$OUT/motion.json"
python3 qa/replay-d2-negative-controls.py "$OUT"
```

This mutation harness writes temporary copies only; the recorded raw evidence and runtime source remain unchanged.
