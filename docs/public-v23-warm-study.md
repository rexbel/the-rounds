# Public V23 · Warm Study, Garden Terrace and grounded player shadow

## Why
The owner reported an artificial long shadow at the entrance and asked for a more cohesive, immersive hospital campus. The approved Warm Study direction preserves the existing blue-hour arrival, adds warm focal light to library materials, and enriches the planted garden boundary without another large download. The owner confirmed improved visuals on mobile in the equivalent review build.

## What changed
- Seven certified library material roles (four book-spine batches, walnut, stone and plaster) gain a local smooth warm treatment, respecting existing fixtures. Protected signage, glass, screens, flooring, doors, walking routes and markers are unchanged.
- Reused authored planting cards form a two-tier garden bed: 15 leaf and 12 flower cards, two staggered masonry courses. Geometry grows from 7,872 to 9,708 foreground triangles, in the same five draws; scenic geometry remains 6,276 triangles in six draws. No new lights, passes or download requests.
- Replace a fixed traced silhouette with a shorter feathered light-directed projection sharing the existing radial contact texture. Keep independent contact under the feet; fade the directional plane across the entrance and out of campus floors, and update at spawn, transition, reset and frame tick.

## How and why it is safe
The scoped source and tests are in [public-v23-source](public-v23-source/). Warm material changes use exact mesh role signatures before touching vertex colors, certify original geometry and material identity, isolate shared materials, and fail closed on mismatches. 226,080 bytes of resident vertex colors, not an extra download. Tested gains 0.9203–1.8939. Plant geometry fits existing solid wall/coping envelope; walkable paths, maps, tour, asset provenance and mobile room compression are unchanged.

The directional projection uses approximate existing courtyard lamp weighting, with continuous falloff and a separate unchanged foot contact. Tested 43,860 samples, 15,555 visible; maximum offset 0.2398m (previous ~0.805m), length 1.1071m (previous 2.25m), and material opacity 0.2468 (previous 0.63). Nine actual speed/rate trajectories, source-extracted synchronizer executing real Three objects, actor transform unchanged and floor hide/return pass. The prior silhouette fails the new bounds. This is a deliberately inexpensive approximate shadow, not a ray-traced physical model.

## Verification and release
- Public source `73f4b63e0168ff802740ae536111897f8af17f0c`; parent `71a889dbc5b64e433e445d7b0c578136e7afb946`. Public v23 deployed December 27, 2026 at https://the-rounds-portfolio.rexbelgarde.chatgpt.site/.
- All 71 regression invocations and production build exited 0. Actual model roles, four deliberate wrong-source controls, shared material isolation, both garden variants, existing collision and wayfinding, real actor rig/motion, and shadow controls passed. Full test log SHA256 `cbcb2d02a8bbb5548cb3716500f5cf227db9c1b6fe3d252c7a7d095fef8b6455`; build log SHA256 `1cd6b9a0181e868cc0d9d3eb91f047822f54e81022feae2d4cb4fcf7ea616f3b`.
- 67 static files, 255,125,912 bytes (243.31 MiB), +5,532 bytes from V22. All 64 unchanged paths including all existing art/audio, license, CSS, decoder and launch assets match exact hashes. Only main and roof chunk names plus HTML references changed; the roof content normalizes exactly by restoring its sole main import filename. Individual asset filenames and hashes are deliberately omitted from this public archive; aggregate counts and code hashes are retained.
- Independent security review passed: all 42 existing compiled web URLs in approved allowlist; no new external requests, private material, storage, telemetry, dependency or access-policy changes. Private campus/media remain access-restricted; anonymous requests rejected. The public audience remains unchanged.
- Anonymous hosted root HTTP 200 references the new main. Live main SHA256 `24e60fd0481dc344aa933992fd81bfe7cc9118d580d7a3e53f6669a3f9bdeda1`, roof `411e9e0b0686eb3348b59361787ca701193f6defe2a74f726592bc9dbd03fc25`, decoder `23a35c07a384fe272f48117f2df905c6d42bcc46f0d089e74ae7693d4d16bc62` match build. Hosted HTML includes provider-injected metadata, so only the reference and static JavaScript digests are asserted for live HTML. Immutable deployment gzip digest `44bcde9d89b5475df294c35b72167519247ace95d3a718296c7e0ea268dab08e`.

## Native hosted smoke (Mac Chrome)
The initial tab cached V22; ordinary reload switched to the exact new bundle, confirmed again desktop. At 393 × 643, Begin → joystick actual movement from 11 to 8 to 4m, warm entrance canopy and visible foot contact, no observed clipping. Guided physical West library arrival, actual colored shelf spines, warm floor pools and readable plaque. Restart → south → orbit Garden Terrace with planted cap, trees and skyline. Controls responded. At 1920 × 963, keyboard actual movement, warm entrance and contact shadow, guided physical library path and open portal, actual detailed shelves and plaque, then south to planted boundary. No console errors at either viewport. The outdoor environment remains stylized; this is not a photorealism or measured FPS claim. The owner accepted equivalent mobile visuals on a physical iPhone; this independent check used Mac Chrome, not an iPhone. The initial native tool had no portable export. A later isolated QA capture workflow successfully produced current V23 public canvas PNGs, described below; V19/V21 images remain explicitly historical.

## Native captures

After the live smoke, an isolated QA-only build from exact public V23 source commit `73f4b63e0168ff802740ae536111897f8af17f0c` and its public assets was run in native Mac Chrome. The unmodified build first matched the published main JS SHA and asset integrity. The capture-only change reuses the prior 20-line V19 canvas exporter: it exposes an explicit button, captures the next normal gameplay draw, and uses the ordinary browser PNG download. This is not a change to deployed V23. Actual native WebGL canvases only (no HUD), original 1920 × 963 PNGs, no private data or discovery cameos. All four were visually inspected, verified PNG CRCs and only IHDR/IDAT/IEND chunks; no embedded metadata, resizing, or image generation.

| Scene | Bytes | SHA-256 |
| --- | ---: | --- |
| [Hospital arrival](screenshots/v23-native-arrival.png) | 3,583,527 | `efe261a87e28d26cd8dea16c5d2674d01a55b528cb325e0a3142fa0a77156d95` |
| [Project Library approach](screenshots/v23-native-library-approach.png) | 1,835,538 | `9af19a30f03f4eb37134962cd7736c45708406a8aa4e5e93a4322588e9f87e51` |
| [Library interior](screenshots/v23-native-library-interior.png) | 857,181 | `909699d3c95f7a8d622122f006bdc183764289b2957bfafb0635fbc6c95388a8` |
| [Garden Terrace](screenshots/v23-native-garden-terrace.png) | 2,041,529 | `b55c6afc9fd1a0f34e856d8b5623ca1f575235d6bcddc10f169b66546b9948d1` |

## Reproduction boundary
This repository archives public-safe selected source, integration patches, tests and selected code hashes, not the separately hosted full application, complete asset manifest, or third-party model binaries. The runnable repository root is the earlier original-art edition. Exact model-dependent tests require the authorized V22 public source plus the original authorized assets, as documented previously. Integrate the scoped modules against that baseline only, using the documented hooks, then run the focused checks and existing regressions. No hidden discovery coordinates or private content should be redistributed.
