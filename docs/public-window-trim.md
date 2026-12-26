# Public V8: authored window trim

## Why
The preceding V7 lighting pass improved readability but the facade was still visually plain. Rather than another global shader or exposure adjustment, this pass adds authentic authored stone detail around the existing upper windows. Two lilac planting variants were explored and rejected after native comparison; neither is in the release. Existing oak trees, planters, shrubs, masonry, glazing, paving, routes and clinical portfolio behavior are retained.

## What changed
**Classic Building Window** by Evan16, [original Sketchfab asset](https://sketchfab.com/3d-models/classic-building-window-db5f4600ea79480084c647387657614b), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The artist isolated the existing authored stone cornice and sill bands in Blender, omitting glass and cross mullions, fitted them to 19 original upper facade window apertures, and compacted textures. The original full surround was too wide for the modeled aperture spacing. Geometry normals, UVs and authored PBR maps were preserved; no synthetic foliage or newly invented geometry was added. Adaptation and author credit are embedded in the asset and presented in the public experience. No implied endorsement or blanket relicensing.

![Actual corrected Blender closeup of the authored stone trim](screenshots/public-v8-authored-trim-blender-closeup.png)

*Actual corrected isolated Blender/Metal art study, not a screenshot of the live WebGL public portfolio. Native desktop and mobile performance and functional evidence below concern the actual final browser runtime. The Blender study is a useful closeup of the authored detail, not a claim of matching the original concept.*

## How
- The optional donor GLB is 634,644 bytes; its two reusable geometries are 544-triangle cornice and 816-triangle sill. Nineteen placements of each produce 25,840 draw triangles in two instanced draws. No original triangles were retired.
- Before mount, validate exact object names, roles, source provenance, attribute signatures, dimensions and source PBR texture presence. Validate the original hospital apertures independently; then reuse geometry with exact per-instance transforms. Original assets, collision and camera proxies remain unchanged.
- Optional loading is bounded by the startup window. Missing, invalid or late assets are disposed and never award a false mount. The accepted original scene remains functional.
- The portable implementation overlay contains the authored derived GLB, runtime module, deterministic application script, and focused tests. Overlay SHA-256: `cc88eec8a0506211d7d1c700bcb505bc7ff5836eaba5cefc83ee5fe1aad8f8e7`. It applies to the exact preceding hosted public V7 source `3d84e5c2d499edc099580bba6f0e070800bee717`. The focused test is `node test-entrance-window-trim.mjs`, followed by `npm test` and `npm run build`. This repository remains the separate original-art runnable knowledge archive; this page and manifest record hosted implementation identity and method, not the full separate hosted source history or raw donor archive.

## Validation
| Gate | Observed result |
| --- | --- |
| Exact donor and existing visual assets | 53 rendered files; all previous 52 byte-identical. Only the trim GLB added. |
| Independent geometry | 19 original apertures, 1,425/1,425 tested rays through the central 90% clear of the new trim. Narrow extreme-edge shading is expected; this is not a claim that every ray across the full pane is clear. |
| Normal desktop | Actual Mac native 1920 × 963, High, trim mounted with two instanced draws, 25,840 triangles, zero retired; p95 draw interval 17 ms. Physical kiosk/map interaction and Guide to atrium passed. |
| Mobile portrait | Actual native 390 × 844 CSS viewport emulation, ratio 1; p95 RAF 18 ms, CPU submit 11.1 ms, draw interval 33.4 ms. This is not physical-phone performance or GPU completion timing. |
| Failed asset | Actual HTTP 404 optional trim fallback preserved Guide, plus deterministic wrong/missing/late cases. No new console error; existing Rapier deprecation warning remains. |
| Regressions | Full public npm test and production build passed. |

This is an incremental asset-level improvement, not a 90% visual similarity claim, nor an entire facade or foliage redesign. No new live screenshot is presented here as a substitute for the verified Blender closeup.

## Exact hosted public release
- Public Version 8 source commit: `f9d4e802ddf06aeff45bd42eb533518648e5416a`
- Published [The Rounds · After Hours](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), anonymously observed HTTP 200.
- JavaScript `index-C5eKCqOo.js`, SHA-256 `65d7d4c93f30876250a69d9fce80401ffabf48be62d1ada73d1fddc258062a66`.
- CSS unchanged SHA-256 `a2ba909c79c6c985cb3aee6fe22a992a3adebd2fb9f9663a70399af1fe7c5de1`.
- Donor GLB SHA-256 `77ccd8ec0abab941a5861fb76896f34e184b8a95dcf7e3b8e66967ac5ebb5cc0`. All three assets verified HTTP 200 and exact bytes.
- Static output 263,479,826 bytes (251.27 MiB), below the 256 MiB limit. [Rendered asset verification inventory](public-v8-asset-digests.json).
