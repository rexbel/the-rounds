# Public V25 · Exact project visibility optimization

## Why measure first
The accepted V24 visual release was already optimized for room model transport. Native compact profiling found a repeatable interaction-specific CPU cost: near a physical library exhibit, HUD update p95 rose to 21–24 ms even though the scene GPU work was only about 5 ms; backing away about two metres eliminated the prompt and reduced HUD cost to ~0.3 ms. A QA-only split of the existing HUD timing attributed almost all excess time to two actual geometry visibility raycasts rather than DOM writes (DOM p95 0.4–0.5 ms).

The original Three.js recursive raycast could traverse large merged static meshes and collect hit objects even though the interaction needs only a clear/blocked boolean. Removing that work, while preserving the original geometric and material predicates, was preferable to reducing visual quality, skipping occlusion checks or caching a potentially stale interaction decision.

## What changed
A conservative short-segment broad phase partitions eligible static indexed mesh triangles into contiguous blocks, stores each block's local bounding box in a WeakMap keyed by geometry, prunes only blocks disjoint from the finite ray segment's AABB with floating point tolerance, and performs the same exact triangle intersection and world-distance check for remaining blocks. Early return on the first qualifying opaque blocker; no cached visibility decision. Fresh world transform, near/far, material side, visibility, opacity, alpha-test, layers, recursive traversal and non-propagation semantics remain. Unavailable/unsupported/custom raycast, non-indexed, morph, skinned, instanced, batched, material-array paths fall back to original Three behavior. The optimization is a site-specific boolean counterpart, not a drop-in replacement for arbitrary sorted-hit consumers.

Cache invalidates on index/position attribute identity or version or draw range changes. Supported geometry follows Three's standard buffer-update contract: when mutating coordinates/index data mark the appropriate attribute `needsUpdate` and recompute original bounding volumes as necessary. Direct unversioned mutation is not covered; explicitly excluding dynamic usage is a useful future-proofing step rather than a measured current issue. No eager startup cache or persistent scene reference, and no GPU buffer, new download, external dependency, telemetry or extra render pass.

## Matched native A/B
Native Mac Chrome M4 Pro, exact public V24 baseline and isolated public pilot with same assets and production helper plus local split instrumentation only. Three 90-draw windows near the same library exhibit, matched render tier/viewport, geometry counts, and actual gameplay: Guide reached destination, prompt visible, tap/E opened correct exhibit; actual retreat rejected interaction and removed rays, camera orbit worked. Public pilot source had the same geometry and 64 unchanged static assets. Owner subsequently accepted the equivalent private optimization on physical iPhone. Values are measured native Mac viewport intervals, not instrumented iPhone FPS.

| Matched scene | V24 p95 (ms) | Pilot p95 (ms) |
| --- | ---: | ---: |
| Compact two visibility rays | 23.7 / 21.1 / 20.5 | 1.2 / 1.2 / 1.2 |
| Compact total HUD | 24.4 / 21.5 / 21.0 | 1.7 / 1.8 / 1.6 |
| Desktop total HUD | 19.6 / 18.4 / 21.9 | 1.2 / 1.2 / 1.2 |
| Desktop library draw interval | 35.2 / 34.8 / 35.1 | 18.3 / 18.3 / 18.3 |
| Compact draw interval | ~50 | ~50 |
| Compact out-of-range HUD | ~0.3 | ~0.3 |

Compact visibility ray p95 improved about 94–95%; desktop library interval about 48% shorter, not an overall campus speed claim. Compact library measured 140 draws/130,614 triangles; desktop 143/130,898, unchanged in matched windows. Compact local first-playable next-rAF proxy 765.8→767.8 ms and same 26,260,692 pre-click bytes: essentially unchanged. Local server fresh-origin measurements are not production network speed. Reflection strength varied in desktop comparison, so no separate GPU causal improvement is inferred.

## Cold and cache tradeoffs
Actual mounted source separate-fresh-root offline benchmark, then 80 repetitions: mobile first eye 38.81→34.53 ms; desktop first eye 5.55→22.25 ms due to lazy cache build on that particular cold measurement. Mobile warmed eye p95 16.55→1.22 ms, camera 9.90→0.31; desktop 9.73→1.18 and 15.86→1.38. The exact first prompt latency was not independently isolated on native browser; one-time cold cost is explicitly not concealed. Cache diagnostic: first two terminal rays 27 geometry entries/41,568 typed-array bytes; diverse rays 39/80,208 bytes; conservative all-eligible upper 294,528 bytes in measured scene roots, excludes small object overhead. WeakMap permits discarded geometry to be collected.

## Validation
952 exact old-vs-new boolean comparisons on actual desktop/mobile mounted sources, varied origins/segments, inserted/removed real prompt blocker, material/visibility/layers/sides, transforms, index/position version changes, draw ranges, unsupported instanced/material-array/non-indexed and custom traversal behavior. Actual physical project prompt disappeared when obstructed and restored identical identity after removal. Full public **77** regression commands and production build EXIT 0. A [reusable generic synthetic test](public-v25-source/test-ray-parity.mjs) also passes 26 comparisons without any model assets. It is a subset of the actual-source verification, not a substitute.

Public source `a8fc7d891c0e0c66fba91ba513641d1f5c5033bb`, parent `e930df01cc45fecbf47e484931c7fb321056b20b`. Published Dec 27, 2026 to https://the-rounds-portfolio.rexbelgarde.chatgpt.site/. 67 files, 255,136,245 bytes (+3,331 from V24). All prior art/licensing/launch files are byte-identical; independent privacy review verified 42 existing approved web URLs, no private content or new external requests. Owner-only edition/gallery remain protected; anonymous access rejected. Full public log SHA256 `117110af28d8734287348bdb4c0638fcad19dd99542f5af2750eaa9b5bd8b0e3`, build `0f3598c9d3d03682bd4eaaf7450644fded62b535fb739c8676bd533e7f6514ad`. Anonymous deployed root HTTP 200 points to exact new main SHA256 `8ae1a7a9b2cf98fb38740c7f8d894d03397c0e683b5a6ae6afc8de0b009a0403`, roof `e7d10d1c0f4e1c7decc2507c1865199f07a0d1d5c7608aa48adcc1e8278b08ba` (normalized import unchanged), decoder `23a35c07a384fe272f48117f2df905c6d42bcc46f0d089e74ae7693d4d16bc62`. Exact deployment gzip digest `c6dc71a5543e35f9027d7367c42fc632bc9a6e9ff673aa97ed21cc213fff0db0`.

## Rejected separate pacing experiment
Compact p95 ~50 ms also appeared in rooms where GPU work was <3 ms. Native timestamp diagnostics found actual 33 ms browser callback gaps and subsequent phase-locked short catch-up frames, not a pure geometry or GPU problem. A narrow nominal-60 Hz minimum-interval gate resembled a promising fix in recorded trace replay (p95 50→35 ms with near-constant rate), but actual native A/B rejected it:

| Active compact scene | Baseline submissions/s | Candidate | p95 |
| --- | ---: | ---: | ---: |
| B1 | 29.71–30.01 | 26.06–26.38 | ~50 ms unchanged |
| Library retreat | 29.72 | 25.96 | ~50 ms unchanged |

It removed many short follow-on intervals but lowered submissions ~12–13%, outside ±3% acceptance and without p95 improvement. Actual movement and reduced-motion/guide/lift controls survived, but speed gate failed. **Not shipped**, no change to V25 pacer. This is why trace replay alone is not a release gate. Next investigate avoidable downloads/critical startup stages or actual callback scheduling in a controlled experiment, not just altering render quality.

## Reproduction boundary
[Exact generic boolean visibility helper, synthetic parity tests and usage](public-v25-source/) are scoped public source. The full model inventory, detailed hidden marker positions, raw third-party assets, private source and exact model-dependent tests are intentionally omitted. The repository root is an independently runnable original-art edition, not the full hosted build. V24 native screenshots remain labeled as the last visual release; no new art is asserted for V25.
