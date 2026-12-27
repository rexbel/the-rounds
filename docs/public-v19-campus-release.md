# Public V19 · Evidence, a project library, and a sharper campus experience

**Released:** December 27, 2026 at 05:53:36 UTC. [Open the verified live public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). The original-art runtime at this repository's root remains independently runnable and is not the exact hosted V19 source.

## Why

A playable portfolio can let a visitor understand how a product builder thinks, without requiring them to complete an exercise, discover every fictional cameo or physically visit every room. The next milestone deepens the synthetic project experiences, adds an authored space for the original work, fixes environmental and camera problems, and preserves performance and accessibility on compact screens.

## What shipped

### Evidence-first project experiences

- Handoff Witness presents three fictional evidence cards. Inspect the actual source and record a human review; simulated evidence never constitutes a medical recommendation or a real patient action.
- Crowd Dx presents four original fictional clues and five possible diagnoses. Contributions change a simulated vote, with a controlled reveal and local receipt; no production patient data, real diagnosis or clinical validation is asserted.
- The verified public project demo and repository actions are prominent. Direct reading, synthetic challenge completion and actual physical visits remain independent. Original demo links only, not redistributed video copies.

### West Wing Project Library

The new original double-height library is approximately 13.3 × 12 m, with an authored reading area, shelving, signs and three project stations: Enlace, Off the Charts, and Rise. Public project sources are available directly; viewing the library or its projects does not award a new shift, challenge or physical-visit receipt. The existing Rounds Relay, Field Journal, Doctor Hunter and direct portfolio routes remain distinct.

A corrected recessed illuminated path and relocated directory improve arrival wayfinding. The west geometry/streetscape transition uses the actual retained source roles; invisible collision boundaries and the courtyard fixture/NPC area were corrected rather than hiding the symptoms with teleportation. The Garden Terrace replaces the striped perimeter appearance and caps with an authored edge without opening unverified new walkable space.

The accessible tour now includes five Quick Tour stops and nine cinematic chapters, totaling 112 seconds excluding preparation. Compact map, portrait and landscape layouts retain direct reading, explicit guide and real physical navigation.

### Performance and camera

Startup defers nonessential work until a genuinely submitted first-playable image has survived a frame boundary. The mobile render-pacing path uses phase-locked presentation without catch-up draws, keeping simulation timing independent. The render-only actor envelope culling method uses conservative posed bounds; it never changes movement, collision, interaction authority, discovery state or asset fidelity.

The camera uses geometry visibility checks to retain the character in difficult doorway and corner views. Corrected collision geometry and camera visibility are independently validated; no universal unobstructed-camera guarantee is claimed.

## How and reproduction boundary

The [exact public source subset](public-v19-source/) and [source SHA-256 manifest](public-v19-source-manifest.json) preserve 62 selected original public runtime source/test files plus the new original adapted library display model. The included files are byte-identical to the verified public release. The snapshot includes the evidence reducers and boards, tour/guide logic, scoped library/garden geometry contracts, first-playable and mobile pacing helpers, camera visibility, render-culling method and many deterministic tests. An automated local [snapshot verifier](verify-public-v19-snapshot.py) checks every archived file's bytes and digest.

The public Git archive is not a complete reconstruction of the hosted runtime. It intentionally omits the full integrated main source, selected location-sensitive discovery and actor fixtures, path-bearing asset/repack manifests, private-pattern guard fixtures and the additional separately authorized art/audio/authoring material. The exact hosted predecessor and its authorized asset set remain necessary for the complete V19 integration; the retained full source contains the integration and security tests. The archive does not supply any additional protected donor files or video media. The repository root still builds the earlier original-art edition with `npm ci`, `npm test`, `npm run build`, and the loopback Vite server as described in the README.

### Lossless asset capacity recovery

The release's [opaque asset inventory](public-v19-asset-digests.json) and [repack digest reconciliation](public-v19-repack-digests.json) use byte sizes and SHA-256, not a list of downloadable protected art paths. Exact logical bufferViews and embedded image streams remain unchanged in the tested repacks. The public release asset byte accounting against the verified public V18 inventory is:

| Public asset accounting | Bytes |
| --- | ---: |
| Previous rendered art/audio inventory | 255,090,618 |
| Five lossless repacks, saved | −3,902,836 |
| One retired unreachable scenery asset | −14,078,052 |
| New original adapted library display GLB | +2,054,644 |
| V19 art/audio inventory (57 files) | 239,164,374 |

This reconciles to 15,926,244 fewer art/audio bytes; the complete released static output contains 61 files, 251,012,564 bytes (239.38 MiB), or 16,374,316 bytes of headroom beneath the conservative 255 MiB cap. The total static reduction versus V18 is 15,779,131 bytes. These are compiled artifact sizes, not initial transferred bytes, decoded heap, device thermal improvement or a universal frame-rate claim. No repacked existing third-party models are redistributed in this archive. The only new binary is the cleared [original adapted library model and provenance](public-v19-wing-provenance.md).

## Exact public verification

| Gate | Evidence |
| --- | --- |
| Fresh public source and build | All 59 public release scripts passed (exit 0), followed by production build. The supplementary separately authorized authoring-only fixture/test is intentionally not distributed; actual public runtime animation, gait, skin, geometry, interaction and route tests remain. All 61 built static files match the native-tested artifact and the independently verified manifest. |
| Evidence boards | Actual direct Handoff Witness and Crowd Dx produced two independent synthetic challenge receipts (2/4). Physical visits, relay deliveries and discoveries remained zero. Existing deterministic tests cover the three handoff evidence cards/review rules, four fictional clues/five diagnoses, explicit vote/reveal/receipt, stale step/session/replay negatives, DOM state and focus. |
| Actual library and campus | Native desktop and mobile: all three physical West Wing stations presented the correct public project links; physical B1 and rooftop roundtrips worked, rooftop content remained fictional, and the Garden Terrace was manually observed. The corridor, directory and west-boundary/source geometry checks passed. The public Off the Charts/Rise cards correctly link to their repositories; a minor baked plaque still says PROJECT FILM. |
| Tours and unavailable wing | Healthy build exposes five Quick Tour stops and nine cinematic chapters (112s excluding preparation). Actual failing-wing test retained five direct-text Quick Tour stops and eight cinematic chapters (100s), without inventing a physical room or falsely awarding progress. |
| Responsive and first playable | Actual Mac Chrome native mobile 393 × 643 in High/Auto, narrow 320 and compact landscape 844 responsive checks, desktop at 1920. Local Begin timing observed 775.5ms; this is not a cold network startup or physical-device latency claim. |
| Camera and actor visibility | Reference design test evaluated 18,144 raw visibility rays; obstruction hits fell 504→159, and a sampled doorway partial-avatar obstruction was eliminated. Conservative actor envelope certification covered 67 mesh roles and 304,324 posed vertices. The public retained camera/motion tests passed; the exact earlier stationary camera replay was not repeated natively in this public release. Render culling does not change physical state. |
| Matched rendering | The matched desktop warm GPU timer reading was 58.68 versus 59.64 in the reference comparison, with draw interval 33.4ms unchanged. One mobile window reached 34.1ms with lower RAF jitter; this is not evidence of a systematic frame-rate increase. In the deep library view the actual public runtime submitted 141 calls and 130,541 triangles, with draw interval about 50ms. Earlier reference design comparison reported about 58% fewer submitted triangles, one-third fewer calls in the matched mobile library and 8% fewer triangles in frontal Auto. Controlled transfer-only model deferred 3.48 MB and reached the eager transfer checkpoint 2.8s earlier at 10 Mbps; no physical phone speed/memory claim. |
| Public access and content | Seven verified original public action links returned HTTP 200 on HEAD. Anonymous public root HTTP 200, expected JS, restrictive HTML CSP meta and no-referrer. No private gallery literal in public root. Independent negative access checks for separate restricted pages and direct assets returned 401/no-store; the public and restricted audiences remained unchanged. No new runtime storage or external requests from local evidence exercises. |
| Read-back | Exact 61-file manifest, all 251,012,564 bytes, native-tested and rebuilt outputs verified. Anonymous deployed HTML, main JS, CSS, rooftop navigation chunk and original library GLB matched the tested artifact. Release fingerprints below. |

No fresh full public physical relay or all-four native cameo sequence was repeated in this release. Their deterministic source authority gates remain covered. Native observations are Mac browser/viewport evidence; no physical public iPhone or actual handset thermal/memory test is claimed. No new error was observed in the tested public routes.

## Captures and limitations

After the public release, a QA-only canvas exporter captured three actual native desktop gameplay scenes from the same deployed public V19 source and art. Each original 1920 × 963 PNG is the rendered WebGL canvas only (no HTML HUD), not a screenshot mockup or conceptual render. The exporter is a test-only capture aid, not a change to the deployed V19 runtime. Original PNGs contain only IHDR, IDAT and IEND chunks with no embedded metadata.

| Actual V19 canvas | Dimensions | SHA-256 |
| --- | --- | --- |
| [Hospital arrival](screenshots/v19-native-arrival.png) | 1920 × 963 | `e5aca8f5ac1de6169b2575d131fab40b75c4fc7739d372a7ebd4e091ea529f4c` |
| [Project Library approach](screenshots/v19-native-library-approach.png) | 1920 × 963 | `164c5a9c81c2092290dee60b9914667f6278837f452a104e3ef2fad46fa198fd` |
| [Garden Terrace](screenshots/v19-native-garden-terrace.png) | 1920 × 963 | `acd17488b7abe72b3d28984543634f72a7f96e9e1f3100907697d002ec7fa0ab` |

[Social launch card](screenshots/v19-social-launch-card.jpg), 1200 × 630, SHA-256 `d2e41f719f946c289b7f6b2226ff3dac98e2bbf517c967f4c85ee0f6965bf26d`, is a designed composition derived from the actual public arrival canvas with portfolio title and public professional identity. JPEG metadata is JFIF-only; no EXIF or hidden data. It is a designed launch asset, not an unmodified gameplay screenshot. The subsequent [public V20 launch metadata release](public-v20-launch.md) now serves this exact JPEG as its Open Graph/Twitter image; share platforms may cache prior previews.

Older original-edition and artist-rendered images remain separately labeled historical; no private screenshot, video file or restricted media is included.

Physical mobile observations from separate reference work are not independent physical-device qualification of this public release. Exact public native desktop/viewport evidence is distinguished above from reference measurements and untested cases.

## Exact hosted release receipt

- Public hosted source commit: `e9ed77d464fc755dcc8b03b99bd8545efdbf56bb`, parent public V18 `f2cc55ac9e01fce0286c866f44488ea3cf3e2c07`.
- Published 2026-12-27 05:53:36 UTC; [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), anonymous HTTP 200.
- Main JS `index-XHMqXELR.js`: 3,452,687 bytes, SHA-256 `0e843db50c51ed84b7e4951b780356876542249cba46e451e822921bf1311d5e`.
- CSS `index-Dp4vsW8F.css`: 93,326 bytes, SHA-256 `eda486e110a5fe121721c1e024de8c3a13767bc4475663d7abcf649dcb09251f`.
- Rooftop navigation `rooftop-ground-CAgR2Vt9.js`: 8,282,398 bytes, SHA-256 `563f498561f08838b1d8a47289e57fd3c93a2f64c53d2ccdf808855ae5ed9f29`.
- New original West Wing GLB: 2,054,644 bytes, SHA-256 `a299b6cc0af6475413d8573c36713f109881fa3b50899d4b6ce5615e43bce983`.
- Native static manifest SHA-256 `64e96ce405f0ebf31f867385b6af4364520d6c870c8ba36c413e9683e906f545`; [released compiled fingerprints](public-v19-release-digests.json), 61 files, 251,012,564 bytes.

These hosted source commits are verification references, not commits in the historical original-art Git repository. The [public source subset](public-v19-source-manifest.json) is an exact partial implementation archive, not the complete deployed source tree.
