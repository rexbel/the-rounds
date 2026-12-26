# Public V14: authored Brooklyn west streetscape

## Why
The original concept called for richer urban context around the hospital. After smaller finish improvements, the owner approved use of authentic Sketchfab source geometry rather than more generic procedural proxies. The actual bounded opportunity is the west flank of the existing streetscape, not a central hospital entrance redesign. Existing gameplay, hospital architecture, gate, trees, paving, collision and wayfinding remain unchanged.

## Source and changes
**Brooklyn Street Row Buildings Low Poly** by **B0rn2D13**, [official Sketchfab source](https://sketchfab.com/3d-models/brooklyn-street-row-buildings-low-poly-370ca970f4cd4c638f95fe17617d0bc1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The artist selected an intact three-shop source section, omitted the donor's full-depth dividers and sidewalk, fitted the existing west facade footprint, compacted embedded textures and cleaned unused atlas areas. Source UVs and triangle position/normal/UV multiset were validated for final refinement parity. Identifiable commercial imagery in referenced ground-level UV regions was sanitized; original hand-authored fictional Cedar Books and Lantern Cafe lettering replaces source shop signage. Nine existing recessed occupied panes receive restrained warm emission; remaining reflective panes retain source shading. One blurred generic residential-window patch remains. No author endorsement implied. No raw donor is redistributed.

The final adapted GLB is 793,804 bytes, 1,809 triangles (1,791 ordinary facade + 18 occupied pane triangles), two draws and three embedded 1K textures; no external references. SHA-256 `7ad5310ebc7ef39ce0326ece0b6af89f7923240a9cba16958352d6a738605185`. World bounds x[-31.35,-18.05], y[0.08,10.024], z[-1.194,2.027]. The runtime targets 2,972 exact old front triangles in each of the three original model variants and validates actual source identity before any replacement. Other frontages, original side/rear/roof structural backing, the third old row, ground, pavers, colliders and routes remain untouched. All original 53 deployed art files remain byte-identical on disk; the optional runtime mounts the new facade and retires only the validated original face groups. Missing/invalid/late donor preserves the accepted original front.

## Historical Blender study (not screenshots of the live web release)

| Before, historical scene reconstruction | After, same historical scene/camera/exposure |
| --- | --- |
| ![Historic reconstructed west row before](screenshots/public-v14-brooklyn-historic-before.png) | ![Historic reconstructed west row after](screenshots/public-v14-brooklyn-historic-after.png) |

![Historical Blender detail showing fictional storefront signs and selective warm windows](screenshots/public-v14-brooklyn-historic-close.png)

*Actual isolated Blender historical D1-scene reconstruction, not a native V14 WebGL screenshot. PNG metadata was removed before archiving; all image pixels are byte-identical to the verified originals. Lamp, third row and side-wall continuity are retained. The source storefront is recognizable but simpler lit panes and warped/clipped Lantern lettering are visible limitations. The accepted result is a local flank improvement, not a 90% concept-match or whole-hospital renovation.*

## How to reproduce
The [exact public source snapshot](source-snapshots/public-v14-brooklyn-context/) contains:
- The three-file runtime implementation (anchor-checked `apply-brooklyn.py`, `brooklyn-context.js`, `test-brooklyn-context.mjs`) and exact final licensed adapted `brooklyn-west-context.glb`. Portable runtime ZIP SHA-256 `1e4e3f82ddf9b6dfb830b2b4df18378b0728a931101c0d70c9d0c15a308c89f2`.
- The derived artist study archive was verified SHA-256 `5989de16144f5ddaf460f5b8be04933fc882d9d224f1173c07b05fce2c72ad19`. Its source and fitting audit records upstream donor SHA-256 `2738e83ff4062b03d21b89a0801e04a533d071755815de15dff059d036e49000`, prior fitted source SHA-256 `ee855484785424eea8f1049af3410eab564754b665c887b609d4694a05e309f0`, final geometry parity and exact final GLB identity. Only the safe final adapted GLB and sanitized provenance narrative are archived here; raw donor, editable Blender project and source texture archives are not redistributed. The historical reconstruction render and original donor extraction are not standalone reproducible from this archive alone. The included final adapted GLB is sufficient for runtime reproduction.
- Target exact previous hosted public V13 source `d2b45da4605aa21d0f83ad0d9233e735ad6692b1`. Use `python3 apply-brooklyn.py <isolated-exact-V13-checkout>`, then `node test-brooklyn-context.mjs`, `npm test`, and `npm run build`. The snapshot is a hosted implementation reference, not a modification of the separate runnable original-art historical edition in this repository.

## Actual native verification

| Gate | Result |
| --- | --- |
| Independent geometry and source | 3 raw existing GLBs inspected, 60 FNV geometry signatures and 27 negative checks; exact scoped retirement, unchanged structural backing and donor role/texture/bounds checks passed. |
| Desktop | Actual native High p95 draw 16.8–17.3 ms. Normal route/check-in passed; west orbit, back junction and third row intact. |
| Mobile viewport | Native Mac 390 × 844 High p95 draw 33–50 ms, all expensive effect flags false, reflection width 272; Guide passed. Physical phone not measured. |
| Real HTTP 404 | Actual desktop/portrait missing optional donor retained old front, retired 0 triangles, existing Guide and Map usable. |
| Full regression | Both exact test/build suites passed; 54 matching deployed art files, preceding 53 unchanged. Independent security review passed. |
| Known existing behavior | Far-west Guide stop reproduced in both prior baseline and candidate. Not attributed to new geometry, not fixed or hidden by this scoped art pass. |

Native review receipts SHA-256 `b64ecfdd0cfb848e32e2d3209ed7649c8f70327e1ca690b6691c970fb9545b54`. Native web screenshots were reviewed but are not presented here; the above images are actual historical Blender reconstruction views. Draw intervals are browser observations, not a physical-device or GPU completion measurement.

## Exact hosted public release
- Public V14 source commit: `99a3211a42dec7d7ef3230cc6a43365b5468c543`.
- Existing [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), deployed 05:14:58 UTC with public access confirmed.
- JavaScript `index-CnuHJJpF.js`, SHA-256 `4cc7f795c6b5b129bcde2e6810dba32c122a9814b4423ddf59851a2a02191e10`.
- Static output 264,296,786 bytes (252.05 MiB), under 256 MiB; [54 rendered art hashes](public-v14-asset-digests.json). Previous 53 art files remain exact.

The hosted source identifier is distinct from this independent original-art knowledge archive. This release is not an entire facade, entrance or campus redesign, and does not claim photorealistic similarity.
