# Public V15: optimized authored suspended atrium ceiling

## Why
The entrance and reception atrium needed a more coherent architectural ceiling rather than another shader-only visual change. The accepted reference calls for a warm inviting interior. Earlier authored ceiling geometry achieved the visual idea but did not meet the actual native performance gate: prior high-geometry candidate draw intervals rose toward 33.3 ms where corresponding earlier original fallback observations were around 17.3–17.6 ms. The optimized revision keeps real authored ceiling detail in a compact source-baked display model while preserving the existing structural framing, glass, pendants, lights, signage, routes and gameplay. The high-geometry candidate was not promoted.

## Source and changes
**Ceiling Design Pl-c4 Low-Poly version** by **Decoright**, [official Sketchfab source](https://sketchfab.com/3d-models/ceiling-design-pl-c4-low-poly-version-46856f6672f5479ebd0fe5d7083889be), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted original patterned ceiling geometry as six continuous suspended bays below existing framing; warm cream finish; simplify shared source geometry and bake original relief into compact shared diffuse/normal/ORM maps. Source detail is retained as a conventional render adaptation, not a new generated substitute. No endorsement implied; no raw source donor or editable Blender file is redistributed.

- Final adapted GLB: 1,229,684 bytes, SHA-256 `eea2b6abb07f5f6817054c246b901f11da2947bd8f41a5dc82ebcf8728a3d133`.
- Six exact source bay transforms; 1,433 shared stored triangles / 8,598 rendered triangles, 2,385 vertices, one actual instanced draw. Source triangle count reduced approximately 85% compared with the rejected high-geometry version.
- Three embedded 640 × 640 diffuse, normal and ORM texture maps, verified actual PNG IHDR. The donor's older extras mention 768, which is not the final embedded resolution. No external references.
- Existing roof/beam/glass/pendant/sign/light geometry and route/camera collision proxies remain intact. In each of the three validated hospital source variants, retire exactly 36 overlapping incidental strip triangles (three boxes) only after successful donor and existing roof/strip/rod checks; the original z=-17 strip remains. All prior deployed art files remain byte-identical on disk, and failed/malformed/late donor retains the original ceiling/strips.
- New geometry is instanced, no extra shadow casting or planar reflection layer, retains existing lighting/material response. Ceiling is a visual addition, not collision geometry.

## Historical matched Blender studies (not live web screenshots)

| Matched historic baseline | Matched historic optimized ceiling |
| --- | --- |
| ![Historical reconstruction 6m before](screenshots/public-v15-atrium-6m-before.png) | ![Historical reconstruction 6m after](screenshots/public-v15-atrium-6m-after.png) |
| ![Historical reconstruction threshold before](screenshots/public-v15-atrium-threshold-before.png) | ![Historical reconstruction threshold after](screenshots/public-v15-atrium-threshold-after.png) |
| ![Historical reconstruction interior before](screenshots/public-v15-atrium-interior-before.png) | ![Historical reconstruction interior after](screenshots/public-v15-atrium-interior-after.png) |

These are actual historical matched Blender scene reconstructions at 6 m, threshold and interior, not screenshots of current native WebGL. Original PNG metadata was removed; verified image pixels remain byte-identical. The visible improvement is a continuous warm patterned suspended ceiling, carried through the entry sightline while existing ring pendants and wayfinding remain visible. The optimized baked version softens fine bevel details compared with the rejected high-geometry version. It is not proof of photorealistic fidelity or a 90% concept match.

## How to reproduce
The [exact public source snapshot](source-snapshots/public-v15-atrium-ceiling/) contains the final licensed adapted GLB, `apply-coffer.py`, `atrium-coffer-ceiling.js`, `test-atrium-coffer-ceiling.mjs`, and the [actual isolated native verification receipt](source-snapshots/public-v15-atrium-ceiling/native-lod-receipt.md) (historic candidate receipt, before live promotion). Portable runtime ZIP SHA-256 `1517780a262d1805fca496b98779d4b96be112d41a9e52df56ce4fe4f45813ab`, receipt ZIP SHA-256 `6557a45caac3498726fc5c163e1ca8a0296966fc0c0255488c1fa118c50c3ea3`. The final adapted GLB is safe to redistribute under its source license with attribution. The exact source validation is supplied rather than claiming that the original Blender bake is independently reproducible without the raw upstream asset and prior historical reconstruction.

Apply the three-file integration and donor to exact preceding hosted public V14 source `99a3211a42dec7d7ef3230cc6a43365b5468c543` with `python3 apply-coffer.py <isolated-exact-V14-checkout>`; run `node test-atrium-coffer-ceiling.mjs`, `npm test`, and `npm run build`. The focused test validates all three actual hospital variants, exact geometry identities, original index retention outside the selected strip, actual instanced transforms, layer/shadow exclusion, fit bounds, and wrong/missing/late fallback. No new dependency, room, route or content change. This source snapshot preserves the hosted implementation method, not an alteration of this separately runnable original-art historical edition.

## Native matched performance evidence

Actual Mac mini M4 Pro Chromium/WebGL, same exact candidate build and real donor-only 404 fixture. Desktop manual High 1920 × 963 viewport / 2150 × 1078 backing buffer. Each observation used 90 rolling samples after start and on corresponding actual guided route.

| Scene | Optimized p95 draw ms | Original 404 p95 draw ms | Optimized CPU submit p95 ms | Original CPU submit p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Desktop 11m arrival | 33.3 | 33.3 | 11.2 | 12.0 |
| Desktop threshold | 17.6 | 33.3 | 10.8 | 14.2 |
| Desktop reception | 17.5 | Not measured | 12.4 | Not measured |
| Mobile portrait 11m arrival | 50.0 | 50.0 | 11.6 | 11.9 |
| Mobile portrait threshold | 50.0 | 49.3 | 12.3 | 11.5 |

Mobile portrait 390 × 844 Mac viewport emulation, ratio 1, High mobile budget true, desktop effects, shadows, high reflection, weather and halos false; reflection target width 272. Actual mount on both desktop and mobile reported 8,598 triangles, six instances, one draw and 36 retired triangles. Actual real 404 mounted false with zero retirement and intact original roof/strips; no late swap. Both Guide entry; healthy desktop Guide → Atrium → Guide → Reception → Check in/profile → Enlace stage passed. Both healthy and 404 mobile Guide to Atrium passed.

The paired test shows no material regression in the tested configuration, not deterministic improvement or universal 60 FPS. The earlier high-geometry candidate was rejected; current original 404 fallback itself measured 33.3 ms at arrival and threshold. Draw intervals measure browser cadence, not GPU completion. No physical phone, actual heap, battery or performance outside this tested setup measured. Native visuals were examined but no portable live screenshot exported; only the genuine historical Blender studies are included.

## Exact hosted public release
- Public V15 source commit: `8117b4daf884e303663603b656efdb939f8d77b7`.
- Existing [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), deployed 2026-12-26 15:36:23 UTC; anonymous root and exact live JS/CSS/donor verified.
- JavaScript `index-C6FfSHPR.js`, SHA-256 `5ab862d6d2946bb7a6f3adb9e159eb2a1666fb00ff6e54578deefbf55c5913f6`.
- CSS SHA-256 unchanged `d08fb0ff06a9aeae984617a8834c7ad44e584ee378c3bc767234218d8039eb52`. Static output 265,533,454 bytes (253.23 MiB), below 256 MiB. Full public npm test and production build passed. All 55 actual rendered asset hashes independently verified, including preceding 54 unchanged. Exact public deployment source manifest SHA-256 `9b6796db4f066749da7e75bf8dc22a03a3fccfb6afeb09661b1b281c8acfa870`; the linked archive inventory uses opaque IDs rather than deployment paths. [Rendered art verification inventory](public-v15-asset-digests.json).

The hosted source fingerprint is distinct from this separate original-art knowledge archive.
