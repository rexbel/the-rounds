# Public V30 — lossless startup transport

Released December 27, 2026 (New York time). [Play The Rounds](https://rounds.nextrex.health).

## Why

On slower links, Begin Rounds waited for multiple model transfers and validation. A short desktop preferred-model deadline could expire even while bytes were arriving, triggering redundant downloads and an older campus appearance. The goal was to preserve the richer artwork and reduce the initial transfer cost, not downgrade rendering quality.

## What changed

- A bounded same-origin startup loader uses a renewable 15-second idle watchdog plus a fixed 90-second request deadline; the startup visual queue uses a 125-second budget and two concurrent optional transfers. Parent cancellation and late parser disposal preserve ownership.
- The Rocketbox clinician is validated first; the premium alternative is requested only if the preferred hero is unavailable or invalid. The neutral rig remains for existing staff behavior.
- Reception seating and the suspended atrium ceiling are deferred until a controllable frame and an idle background lane. The existing scene remains available if those optional replacements fail.
- Eight deterministic gzip companions for existing model files use exact byte lengths, SHA-256 checks before decompression, a bounded decoded body, and original GLB magic/hash checks before parsing. The original assets remain available for unsupported runtimes or a single serial recovery attempt. The public build omits a desktop landscape gzip companion to preserve capacity. No model, material, texture, collider, route, public content, navigation or authorization rules were removed or changed.
- The separate R2 asset delivery experiment was not integrated into this deployment.

## Controlled native verification

Mac Chrome, same no-store loopback fixture and a 10 Mbps model-transfer limit. These are controlled native desktop/mobile-size observations, not real-world network or physical iPhone timing claims.

| Measurement | V29 | V30 |
| --- | ---: | ---: |
| Desktop ready | 30.35 s, degraded campus | 23.68 s, correct complete campus |
| Compact ready | 24.46 s | 15.12 s |
| Compact model bytes at ready | 25,705,076 | 13,757,199 |
| Compact Begin to first presented frame | 805.1 ms | 762.1 ms |

Compact ready improved 38.2% and model transfer decreased 46.5%; desktop ready improved about 22% while preserving the correct full building and hero. Desktop ready measured 16 model requests / 21,771,774 bytes versus 22 / approximately 31.95 MB on the earlier degraded baseline. Desktop click to presented gameplay: 1,025.5 ms. Compact native walk, actual Metric Lab entry through the existing compressed room asset, and elevator return to the atrium succeeded. Forced HTTP 404 on the preferred compact campus gzip fetched the exact original completed-campus GLB once, did not request the legacy campus, preserved the remaining companions, and rendered the full scene. No new app/shader errors; existing Rapier deprecation remains. Physical iPhone acceptance was performed by the owner on the corresponding private release; no physical iPhone performance number is claimed.

All 85 public regression commands and the production build passed. Independent security review verified all 76 static files; eight gzip companions decompress byte for byte to the eight approved public originals; 68 runtime assets and three separate launch files match their manifests. All previous asset rows are unchanged. Existing public CSP, 42 approved URLs, public navigation, dependencies, content and access policy remain intact. No private assets, links, tracking, R2 code or new external endpoint. Current startup requests are scoped same-origin; explicit redirect rejection is a future defense-in-depth option.

## Deployment and provenance

- Exact static output: 76 files, 264,176,627 bytes (251.94 MiB); 3,210,253 bytes below the conservative 255 MiB cap. Eight companions total 8,755,568 bytes. 65 prior static files byte-identical. The underlying original model and licensing ledger remains intact; the companions are lossless transport derivatives, not newly licensed artwork.
- Deployment verified successful. Both public aliases served the new main bundle and representative mobile, desktop and library gzip assets with exact SHA-256 and no unsolicited Content-Encoding. Private access policy remained owner-only (anonymous HTTP 401, no-store).
- Public source commit `2c22a8c788c8c8be926f90b31c80df34678ac87e` (parent `d2d5e27257d2a44071eac14de721b1989e3993e9`).
- Static manifest SHA-256 `b386a31dee45a8de6c387b1d4f12b0abd38e56521a7c1b64f3db67fa0bf58aac`.
- Main `assets/index-Donwai90.js`, SHA-256 `d83145b544120801c0d65fc77cab87d8f75ee568fddd64d318c1209678129fc7`.

[Reusable transport source and asset-free synthetic verification](public-v30-source/). The complete hosted donor art is not redistributed in this archive.

### Native captures

| Capture | Resolution | SHA-256 |
| --- | --- | --- |
| [Desktop arrival](screenshots/v30-native-arrival.png) | 1920 × 963 | `3467e113b452f1e16feb3f5406e415dccffa99a2353b9015b9757334505cc576` |
| [Compact arrival](screenshots/v30-native-arrival-compact.png) | 393 × 643 | `40d583786b676e9126b2beb1a75bf31cfe12632335bf6f77a1136fd66484f30c` |

Real Mac Chrome WebGL gameplay canvas exports from the exact public source and assets, after verifying the production bundle hash, using an isolated capture-only exporter. No HTML HUD, hidden discovery spoilers, private material, or generated concept imagery. Both PNGs were inspected and contain only image data and standard PNG structural chunks.

## Next opportunity

Faster readiness is not yet instant readiness. Test separating a genuinely playable arrival area from lazy-loaded departments. Evaluate larger optional assets and cache behavior independently; do not claim overall FPS or real-device timing gains from simulated network measurements.
