# D1b — native material-only optical proof

> **Historical D1b source qualification:** The exact D1b replay belongs to the [D1b archive branch](https://github.com/rexbel/the-rounds/tree/release/d1b-materials). D2 retains its scoped optics and integrates the additional scanned paving gate; see [current D2](d2-scanned-slate.md).
Matched baseline source main b4f9ca2386b5ce50123345ae8848b1a50e3074bb, runtime main SHA 6566cce50b3e8ef6f19e74df3098c9229bf8cf7647da702a3ea5533505fc3dd5, campus mesh 5c09f712244c3322a5073d3ccf14fcbe00da5ed07f11b9ffab9dff3efb621f36. No geometry, collision, hero/rig, navigation, global lights/exposure, paving, foliage or other assets changed.

Two material source files only. `lookdev.js` targets exact named American walnut underside y3.48, x±8.4..12.4,z−17.75..−2.25 and Brushed brass fascia x±8.39..8.51,y3.42..3.88,same z; neutralizes periodic strength inside mask, attenuates high-frequency tone, satin roughness .74/.68. Other surfaces sharing these named materials remain original. All 12 independently captured non-target generated shader/cache fingerprints unchanged. `court-lighting.js` thin dielectric optical approximation for architectural glass: alpha .050 + .190·(1−facing)^3, roughness .16, nonmetal, envMap intensity .72, preserves transparency, depthWrite false, actual pane geometry and shadows/door. Not a ray-traced refraction claim. Existing glass was relatively clear; native improvement subtle. Ward severe actual moiré substantially removed; fascia repetitive white stripe replaced by smooth warm satin with residual soft authentic light. No broad relight.

Actual native matched proof uses 1440×810 CSS + framebuffer, High quality, reduced motion; actual play guides to three destinations. Test-only fixed camera quaternion/FOV/exposure, staged neutral actor at exact anchor, restored after each native frame. Deferred atlas/HDRI/court readiness verified. Actual sim clocks differ (recorded; reduced motion disables rain and ambient animation). Both baseline/alternative 43 input fingerprints compared, only two named files change. Images are actual browser frames, not offline art; 100% cropped comparisons unretouched. Full and crop comparison left accepted/right candidate, entrance/reception/ward.

Run `node test-d1b-material.mjs`: checks twelve normalized generated shader/cache fingerprints from exact accepted base; independent actual geometry 4 deck underside triangles /124m², 24 brass fascia triangles/36.1808m² in BOTH optional complete and legacy hospital meshes; glass properties/alpha formula/idempotence; wrong-role negative. Retain all accepted gates and native 48+30 workflow checks, actual 39-hash motion identity, fallback, responsive kiosk and portrait. Native render reports `actualD1b`: real mounted material instances, actual target triangle areas/counts, active program cache keys. Test instrumentation is retained for reproduction only and is not shipped in the production build.

## Verified native result

Actual native High/Auto/Low and portrait workflows: 48 original + 30 campus checks, 17 missing-campus fallback checks; 6,462 actual motion samples and 39 source fingerprints. The fallback uses the original hospital with the same corrected materials; all physical project stamps remain empty on fallback. Real 747×933 kiosk and 390×844 guided ward action verified. Native render submissions during the project guides were approximately 55–58/s. No unexpected shader/link/console errors were observed. Physical phone performance and additional hardware were not tested. No geometry, layout, collision or actor changes.

Replay:

```sh
npm ci
npm test
npm run build
gzip -dc qa/evidence/native-d1b-final.json.gz > /tmp/rounds-d1b-motion.json
npm run qa:d1b-release -- /tmp/rounds-d1b-motion.json
```

The combined verifier requires actual mounted target geometry and cache keys for two material masks, two glass instances, the full retained campus gate, protected generated shader fingerprints and the separately passing original-mesh fallback. Actual compiled material program keys required in core, project and fallback captures. Negative mutation controls rejected stale source hashes, missing target triangles, old glass identity, lost transparency, changed protected material, missing compiled shader evidence, and the actual fallback substituted for campus success. No test-only probes are included in the production output. This is a narrow material correction, not an overall reference similarity score.

[Matched actual whole frames](screenshots/d1b-native-matched-full.png) · [Actual 100% target crops](screenshots/d1b-native-target-crops.png) · [Matched camera and source metadata](../qa/d1b-native-matched-metadata.json).
