# Public V29 — layered neighborhood garden

Released December 27, 2026 (New York time). [Play The Rounds](https://rounds.nextrex.health).

## Why

The existing Garden Terrace had a clear, accessible path and a coherent brick seat-wall boundary, but conspicuously empty ground and generic rectangular skyline shapes detracted from neighborhood immersion. The initial design concept was a layered, natural garden with authentic Brooklyn buildings behind the trees. The first implementation replaced the simple skyline and increased planting, but retained noticeable exposed side horizon. Further native review identified the specific missing sightline; a low-cost rear/side skyline layer closed the horizon. The owner still wanted greater canopy variety and asked that we use the previously supplied authored oak pack instead of relying on the same resident trees.

The accepted revision incorporates genuine pack variants and two additional textured rowhouse returns. It is an incremental improvement, not a claim of full fidelity to the generated concept. Some façade repetition, dark storefronts and a small residual background seam remain.

## What changed

- Layered foliage, earth-toned ground and authentic rowhouse skyline behind the existing seat wall; unchanged walkable slate, turquoise path inlay, recessed lights and accessible route.
- Three additional distinct intact LOD1 oak variants: Medium001 (10.54 m source height, 1,854 triangles), Medium003 (12.69 m, 2,612 triangles), Small003 (5.36 m, 797 triangles). Nine varied placements use the three shapes with differing size, rotation and seasonal material choices. The existing four courtyard/garden trees are retained; original branch geometry, UVs, custom normals and source vertex colors are preserved in the adapted GLB.
- Tree geometry-only transfer is 241,180 bytes. Matches resident bark, summer and early autumn atlas material roles; no duplicate texture asset. Shared oak geometry merges into three draws instead of the four original garden-oak draws, 19,074 triangles and 726,028 bytes of vertex/index attributes. Seven inward-facing authentic row sections reuse the same two skyline material batches. Shared 512-pixel derived skyline texture images, approximately 3 MiB base RGBA data (approximately 4 MiB with mipmaps), are bounded local derivatives of the original resident images; this is logical texture allocation, not whole-device GPU memory.
- Root-ground alignment, source certification and off-play placement guards preserve the walking boundary. Existing collision, map, guide, camera, public content, links and lighting remain unchanged. Optional missing/invalid geometry returns the older garden, not a broken route or incomplete world.

## Provenance

[Oak trees pack (17var, LODs, seasons, gameready)](https://skfb.ly/pNwKz) by LOLIPOP, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted through geometry-only export, root-to-ground adjustment, existing seasonal texture reuse, selected scales/rotations and material batching. [Exact source and mesh certification metadata](public-v29-source/oak-source-provenance.json). The existing settings attribution remains visible.

[Brooklyn Street Row Buildings Low Poly](https://sketchfab.com/3d-models/brooklyn-street-row-buildings-low-poly-370ca970f4cd4c638f95fe17617d0bc1) by B0rn2D13, CC BY 4.0. Previously adapted to use fictional storefront branding and selective occupied-window illumination. Reused and reoriented in shared material batches; no new download.

The full hosted artwork, original donor geometry and full scene coordinates are not redistributed in this knowledge archive. For the generalized source reuse technique, [resident material batching example and synthetic tests](public-v29-source/README.md).

## Verification

- All 83 public regression commands passed and production build succeeded. Source-certified actual geometry, boundary and camera ray tests, tree role/grounding/rollback checks and optional missing/invalid model behavior passed.
- Native public desktop and compact Mac Chrome visual and functional QA passed. Both direct outward and ordinary oblique views match the accepted owner-review garden. Desktop observed p95 draw intervals 18.5 ms oblique and 18.4 ms direct; compact observed 50.0–50.1 ms. Visible wall stopped actual joystick movement, reverse motion succeeded and forced optional oak HTTP404 restored the prior garden. No material cadence regression in the bounded native observations; no general FPS improvement is claimed. Owner confirmed the equivalent final private build on a physical iPhone before public promotion, not a measured public iPhone frame rate.
- Exact static output: 68 files, 255,415,682 bytes (+252,557 relative to V28); 64 preceding static files byte-identical. Changes limited to HTML, main/roof bundle references and the new oak asset. 59 previous runtime assets/licenses, new geometry and three launch assets verified. All 42 previously approved compiled URLs unchanged; no new telemetry, storage or private content.
- The deployment uses the verified custom hostname [rounds.nextrex.health](https://rounds.nextrex.health), with active HTTPS. Anonymous root and exact served main JS, rooftop, decoder and new oak GLB verified on both custom and original hosted domains. Private edition access remains restricted.

### Native captures

| Capture | Resolution | SHA-256 |
| --- | --- | --- |
| [Oblique garden and pathway](screenshots/v29-native-garden-oblique.png) | 1920 × 963 | `781c2aedfbdb226d5a9ea80241543795ad5eb9cddcb4a1323dcc1975acf2db6e` |
| [Direct garden view](screenshots/v29-native-garden-direct.png) | 1920 × 963 | `44d7dcd0493a58ab7f0d9a18bcb05118902b0f78d0e647665d4615d3a407b998` |

Actual native WebGL canvas frames of the exact public V29 code and licensed art, exported using an isolated QA-only canvas capture workflow. No generated art, HTML HUD, private content or hidden discovery spoilers.

### Release fingerprints

- Public source: `d2d5e27257d2a44071eac14de721b1989e3993e9` (parent `46fd0ae3bc39fb1f5510d04fe32c0757b5ac1976`).
- Exact static manifest SHA-256 `e993e48985e03fb6008421dd9af85ed2a182ddc35c438f8d675c95d01c735aa0`.
- Served main bundle `assets/index-D0tToo7q.js` SHA-256 `26b41c48a844f424dad6092314c209ec59e2186f7c481562f5fee415e2fa372d`.
- New geometry-only GLB SHA-256 `2bc50ab3e237b3fd5521c4f4d5b9b8b141bd58f5119d9ac4c4959d2bc52e3faf`.
