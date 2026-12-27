# Public V22 · Lossless mobile room loading

## Why
B1 and rooftop were the largest on-demand mobile room downloads. Texture-transcoding pilots were rejected when GPU memory benefits came at a substantial wire-size cost. Instead we preserve every logical geometry and image byte while compressing buffer storage. The owner tried both pilots on a physical iPhone and reported noticeable loading improvement with preserved visuals. This is subjective acceptance, not a measured frame rate.

## What changed
Mobile gameplay and cinematic room leases now select the approved Meshopt variant first. The same-origin decoder from Three.js is dynamically loaded only at the first applicable room request (29,630 bytes uncompressed). B1 keeps the original mobile model as sequential fallback. Roof falls back to the original desktop asset if the decoder or compressed route fails; the former mobile roof model is retained exact in source for rollback but not shipped, to meet the hosting budget. Existing shared deadlines, abort, stale-disposal, direct reading, room markers, source links, collision, motion and desktop behavior are protected. No user data, new telemetry or external runtime service.

| Mobile model | Original bytes | Compressed bytes | Raw saving | gzip saving |
| --- | ---: | ---: | ---: | ---: |
| B1 | 15,831,844 | 9,370,156 | 40.81% | 19.22% |
| Roof | 17,047,536 | 11,531,444 | 32.36% | 3.68% |
| Total | 32,879,380 | 20,901,600 | 36.43% | 10.45% |

The deployed public GET requests with Accept-Encoding gzip/br returned the GLB bodies with no Content-Encoding and exact 9,370,156 / 11,531,444 byte payloads. These wire payload sizes exclude the one shared decoder and HTTP overhead. Gzip savings above are offline comparisons, not the actual delivered encoding or speed. No GPU resident-memory, frame cadence or FPS improvement is inferred.

## How
Use EXT_meshopt_compression v0 ATTRIBUTES/INDICES, filter NONE, no vertex or triangle reorder, no quantization. Encode only buffer views whose compression recovers more than 128 bytes. Independent exact reconstruction of all 905 original views succeeded, including untouched embedded images; unchanged raw GLB JSON semantics except buffer storage and extension declarations. Actual Three.js geometry/role/marker validation covered 723,349 triangles. [Reproducible encoder and test source](public-v22-source/) with exact source hashes. The encoder import paths were changed only to standard package imports; independently re-running it produced both exact published hashes. The development encoder is official meshoptimizer 1.0.0, MIT, not a new runtime dependency. Three 0.183.2 provides the bundled decoder. Existing source asset author/CC BY credits remain in Settings. MIT notice shipped: [meshoptimizer license](public-v22-source/public/licenses/meshoptimizer.txt).

## Verification
- Source commit `71a889dbc5b64e433e445d7b0c578136e7afb946`, parent public V21 `007c1dc4fad29ca1a02fea92c121698f886d6cc9`. Public live https://the-rounds-portfolio.rexbelgarde.chatgpt.site/ published December 27, 2026.
- 69 exact public release scripts and build EXIT 0. Room test checks both defaults, actual profile + cinematic lease, same-origin fallback, decoder omission/throw, HTTP and validation failure, abort/timeout and late disposal, deduplication, no request to pruned old rooftop.
- 67 static files / 255,120,380 bytes (243.30 MiB), 12,266,500 bytes below conservative 255 MiB cap. All 57 prior source assets retain hashes; 59 deployed runtime asset/license entries plus three launch assets; source-only roof explicitly omitted. Old public V21 static total 251,234,867 bytes. B1 fallback and decoder slightly expand total hosted deployment while reducing selected mobile room wire bytes.
- Independent security audit passed: all 42 compiled web URLs exact approved allowlist, public-only content, no owner-private gallery / planning data, private URLs, credentials or telemetry. CSP/no-referrer unchanged. Public audience unchanged; private edition remains owner-only and separate.
- Anonymous live HTML, runtime JS SHA256 6a2515295337bd16991720ca400230fad46f1c6cd5fe326620eb49a12f8ffcc3, local decoder SHA256 23a35c07a384fe272f48117f2df905c6d42bcc46f0d089e74ae7693d4d16bc62, both compressed model payload hashes and deployed license verified. [Complete static manifest](public-v22-static-manifest.json).
- Earlier V19 and V21 visual captures remain historical, labeled. Since compression is byte-equivalent, no new artistic screenshot is claimed. Native smoke findings are recorded separately below.

## Reproduction boundary
This public archive contains exact selected text/source, the portable encoder helper and test receipts. Original authorized models are required for exact checks; no raw donor, artist asset or compressed derivative binary is redistributed in this repository. The repository root remains the earlier independently runnable original-art edition, not the full hosted source.

## Native hosted smoke (actual Mac Chrome)
Anonymous mobile compact 393 × 643 used the exact deployed public main bundle. Begin → Map B1 → physical elevator → rendered Metric Lab → actual terminal → prominent live weekly Brief action (external link not opened); return elevator → campus. RF Load & Guide → physical lift → rendered bridge → public fictional ideas and no registration/commitment copy → hospital return. Supported browser asset inventory observed both compressed room URLs and local decoder; no original fallback URLs or pruned roof URL observed in compact inventory. Cinematic paused/skip chapters 7 (lab) and 8 (bridge) rendered actual scenes, exit restored campus. Desktop 1920 × 963 selected original basement model and guide underway; full desktop room entry not repeated. No console errors. Transfer timing and FPS were not exposed by supported native API; the separate exact GET byte check above measures payload only.
