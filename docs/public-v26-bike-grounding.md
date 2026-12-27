# Public V26 · Bicycle grounding and finish

## Why
The owner noticed that the bicycle cluster by the hospital appeared melted into the paving. The problem was not a missing model: the actual authored cycles have torus tyres, rims, spokes, complete frames and a separate rack, but a later courtyard paving refinement left their original low points under the new slate. Black enamel against a dark window plinth further hid the two separate frames. The fix retains authentic scene geometry rather than introducing a heavier asset or making unrelated changes.

## What changed
- Original tyre bottom y = −0.010 m; current actual slab top y = 0.0895 m. Both complete bicycle meshes are moved up exactly 0.0995 m, restoring all four authored tyre contacts to real paver tops (not grout joints). The rack originally sits at approximately 0.090 m and remains untouched.
- Source-certified 6,776 selected bicycle triangles move together: tyres, rims, spokes, frames, handlebars, saddles and related trim. All 216 rack triangles are unchanged. Preserve horizontal positions, topology, normals, vertex attributes outside selected geometry and the exact existing parking/collision envelope. New maximum y = 1.1585211 m, within existing 1.16 m collision/camera proxy. The rest of the campus, route/map/camera logic, visibility acceleration, slate and halos remain unchanged.
- Native grounding-only look development proved the wheels were restored but two dark frames still visually merged. Targeted unique enamel material adjustment (only verified full-frame batches): satin teal #4c817c and muted rust #b16b54; roughness 0.43, metalness 0.08 for painted metal. Black rubber, silver rims, spokes and original rack remain untouched. No extra lights, downloads, draw calls or procedural replacements.

## How to reproduce the method
1. Measure actual world-space geometry and the target walkable surface, not the apparent bounding box in the screenshot. Identify all associated parts and every wheel low-point; distinguish nearby rack from the bike itself by certified source role/selected-triangle count.
2. Compute the world-space vertical correction from the target paving minus tyre low-point. Transform this vector into the mesh's local space via the inverse world matrix's linear part; add only to the certified row's existing relocation delta. Apply exactly the same lift to the full frame, rim, tyre and other associated components, not the correctly rooted rack.
3. Preflight the complete proposed geometry in world space against the existing parking envelope. Check all contact points land on actual slab tops rather than joints. Verify original source roles/signatures, and material uniqueness (one mesh reference) before changing paint; if preflight fails, leave original scene untouched.
4. Apply through a reversible transaction using the original captured vertex positions; on apply, set the versioned position buffer `needsUpdate` and recompute bounding box/sphere, preserving the V25 visibility cache contract. On rollback restore original position values and original paint color/roughness/metalness exactly. Do not alter normals/index/UVs for a pure translation.
5. A matched native compact and desktop frame is the actual design acceptance gate. In this case geometry-only success was insufficient: localized painted color differentiation made both frames legible. Do not compensate with global exposure or additional reflections.

The small generic world-vector and transaction patterns are documented in [reusable grounding method](public-v26-source/README.md). The exact project-specific source certification, geometry selectors and hidden campus layout are not included.

## Verification and release
- Actual three authorized source variants: exact 4 tyre contacts at the slab surface, 6,776 lifted triangles and 216 unmodified rack triangles; other geometry, normals and indices, camera/collision envelope, reversible rollback, unexpected-source/mapping/paint mutation negatives pass. The existing route traversal and 952 visibility parity checks also pass.
- All **78** public regression invocations and production build EXIT 0. Full test log SHA256 `2924f366d9c90f60845bdc7886d1110d4b64308a347290626ea7c6030d210689`; build log SHA256 `09a2168e97702b342eb00af299454ce378851f688e7a5ffe585f355ee8058a8b`. Mac independently built the public candidate and all 67 paths, sizes, hashes matched.
- Public source `34f5c96699a5bba552c11ff775864ad1fb898882`, parent `a8fc7d891c0e0c66fba91ba513641d1f5c5033bb`; published Dec 27, 2026 at https://the-rounds-portfolio.rexbelgarde.chatgpt.site/.
- 67 static files, 255,138,691 bytes (+2,446 vs V25). 64 paths unchanged, 59 art/audio/license and 3 launch assets exact. Only main, roof chunk reference and HTML changed. Source geometry/model assets are not re-downloaded. Independent security review: all 42 previously approved public URLs unchanged, no private content, external requests, telemetry, new storage, dependency or access changes. Public current URL requires no account; owner-only sites remain restricted and anonymous requests rejected.
- Anonymous root returned HTTP 200 with expected new bundle. Live main SHA256 `98026b37ab6ad41d0efef4efcd882f9baf5603f4af61cf02aeef12bd1d7693b4`, roof `17368111e8b72e89e704a56c7a45755332ad627da8aca1b64df818af1fde498a`, decoder `23a35c07a384fe272f48117f2df905c6d42bcc46f0d089e74ae7693d4d16bc62` match exact output. Immutable archive SHA256 `f92d34afab920725f194c1311b9376ac20fce0ea2214317edcf12b1664f0dd2c`. No detailed asset inventory or raw donor binaries published.

## Native captures
The exact public V25 and candidate public V26 unmodified builds were independently verified before using a local QA-only explicit PNG exporter. Actual native Mac Chrome manual movement and guided route, compact 393 × 643 and normal desktop 1920 × 963: V26 visible distinct rust/teal frames, circular wheels grounded and fixed original rack; no shader/console errors. The before/after compact frames are near-matched, not pixel-identical camera or animation phase. Ordinary staff NPC may cross the foreground, no hidden cameo or private content. Both actual 393 × 643 WebGL canvases (no HTML HUD), PNG CRC verified, only IHDR/IDAT/IEND, no embedded metadata, no resizing or generated image.

| Capture | Bytes | SHA-256 |
| --- | ---: | --- |
| [V25 before](screenshots/v25-native-bike-before.png) | 433,745 | `65692c814399754050f3b95a73f10efba5c055709299c21d7fa482144b356bb8` |
| [V26 after](screenshots/v26-native-bike-after.png) | 432,402 | `d6a876a8016766dbddb3b6e795f7becccfb55c2aeba4be4d4a5e226c0767eaa4` |

Owner accepted corresponding private build on a physical iPhone. Native comparison is not a measured iPhone FPS claim. V24 overview is still the representative campus overview; this pair captures the prop detail change.
