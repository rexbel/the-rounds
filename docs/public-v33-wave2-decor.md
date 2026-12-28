# Public V33: Wave 2 optional Cloudflare R2 décor streaming

Published December 28, 2026 UTC. The normal [public portfolio](https://rounds.nextrex.health) keeps local model delivery. The optional [Wave 2 test link](https://rounds.nextrex.health/?r2Decor=1) enables only the three approved deferred reception/atrium models. Both hosted addresses serve the same release.

## Why optional décor first

Wave 1 proved R2 could deliver the basement, but controlled 5/10 Mbps transfer tests showed healthy remote and local optimized B1 downloads were effectively equal (15.06s and 7.55s respectively). A remote response timeout added about 3s; a midstream stall added about 8s before local recovery. Because the room itself is a navigation dependency, the public B1 route remains opt-in. These timing results were controlled transport, not physical iPhone/WebGL duration.

In contrast, reception seating and suspended atrium ceiling are existing nonblocking post-Begin finish jobs. The lower-detail resident furniture and ceiling remain visible until the exact replacement passes validation. This is a lower-risk place to prove external asset delivery and eventually reclaim deployment capacity without moving the first playable frame behind new cross-origin requests.

## Audited and uploaded objects

| File | Bytes | SHA-256 | Attribution |
| --- | ---: | --- | --- |
| d4-reception-seating.glb | 2,698,528 | `d11159a3f8c01372eda75c342cf4338be0fc5530716077c923fff6dadb36fffb` | [Modern Arm Chair 01](https://polyhaven.com/a/modern_arm_chair_01), Vibrant Nordic / Poly Haven, [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| d4-reception-seating-mobile.glb | 515,664 | `4c399f95a936cb31dcc876bd55bc6e13e10a11067250302f8ccd4d461060652d` | same CC0 source, optimized public mobile variant |
| atrium-suspended-ceiling-lod.glb | 1,229,684 | `eea2b6abb07f5f6817054c246b901f11da2947bd8f41a5dc82ebcf8728a3d133` | [Ceiling Design Pl-c4 Low-Poly version](https://sketchfab.com/3d-models/ceiling-design-pl-c4-low-poly-version-46856f6672f5479ebd0fe5d7083889be), Decoright, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

The existing chairs retain their four instances, footprint placements and attribution. The ceiling retains its documented six-bay geometry/suspended placement, QEM reduction and baked detail adaptation. All GLBs retain embedded credits and resources; no external URI, private artifact, or donor source binary is added to this archive. Existing on-site asset and license files remain byte-identical. Total 4,443,876 bytes (4.24 MiB) of possible future deployment reclaim; **actual reclaim remains zero** because exact local fallback copies are deliberately preserved.

## Transport and configuration boundary

Only a single explicit `r2Decor=1` query on either approved public HTTPS origin enables R2 (with exact loopback opt-in used in isolated QA). The existing separate `r2B1=1` gate is unchanged. The exact object paths take the form `/sha256-<digest>/<filename>` on the existing public pilot asset host. No generic bucket wildcard is added to CSP. The bucket contains only the approved public B1 asset and three new public décor models. The existing pilot-only cache rule is expanded to these four exact paths for GET/HEAD: success caching two hours, origin errors ≥400 no-store; repeated actual GETs reported HIT/max-age=7200. CORS allows only the two existing public portfolio origins following restoration of temporary native QA loopback. Public access to the approved asset objects predates this route change; CORS is not authentication.

After Begin, the existing serialized deferred finish loader selects the profile-correct seat model and the coffer model. It attempts the pinned remote object only for those jobs. Fetch omits credentials and referrer; redirects are rejected, transfer size/GLB structure, embedded resource constraints and SHA are checked before parsing. The remote attempt is bounded (3s response, 8s inactivity, 20s total) within the existing model deadline. Recoverable transport/integrity failure retries the existing local model once sequentially, not as simultaneous duplicate downloads; cancellation does not reissue a fallback. A deterministic parse/validation failure preserves the existing authored lower-detail scene; it does not replace geometry before validation.

## Verification and limitations

- Full public regression: **89 commands passed**. Independent security/privacy: 76 files, 46 approved compiled URLs, 3 new fixed remote paths; all 68 runtime asset/license hashes plus 3 launch assets unchanged.
- Native compact (393 × 643) actual R2 delivery: zero remote or selected decor requests before Begin; 13 startup assets, 13,757,199 bytes. Ready 1.342s, Begin-to-present 0.759s. Correct mobile chairs and ceiling mounted, no duplicate local requests.
- Native desktop (1920 × 963): zero selected decor/R2 before Begin; 24 startup assets, 26,277,113 bytes. Ready 1.010s, Begin-to-present 1.083s. Correct desktop seating and ceiling mounted, no mobile or local duplicate requests.
- Verified mounted geometry: 35,664 seating triangles; 8,598 ceiling triangles, six instances, one draw, 36 retired original finish elements.
- CSP-blocked compact native test: exact local seating/coffer recovered, mounted visuals correct, Guide worked; native startup ready 0.786s, Begin-to-present 0.762s. The deterministic source tests exercised HTTP/hash/TTFB/stall/cancellation and both-fail paths with the exact three donor assets, no concurrent duplicate. Both-fail was not repeated in actual browser.
- Live native public compact test: actual remote seating + ceiling after Begin, no B1 request; Guide arrival to atrium, reception Interact and progression passed. Normal live compact URL used only same-origin local seating and ceiling; live desktop opt-in used only desktop R2 seat + coffer.
- Both public addresses returned exact main JS and all local approved model hashes. All four remote objects returned exact SHA and byte lengths, MIME model/gltf-binary; two approved origins accepted, unrelated and temporary loopback origins denied after test cleanup. Owner's separate edition access remained unchanged.
- Physical iPhone acceptance confirmed December 28 UTC after V33 public opt-in publication. No performance advantage is claimed: timings reflect a native Mac/known session, not an iPhone cold-network benchmark.

## Native visual evidence

![Actual native public V33 atrium gameplay](screenshots/v33-native-atrium.png)

1920 × 963 PNG, 3,476,295 bytes, SHA-256 `54a54897b29f151ed19e53ca2d59f63637e62a579a7c1bb7096cae71965abeec`. Exact V33 source rebuilt and production main hash matched before adding an isolated app-owned QA capture-only control. Native Mac WebGL ordinary gameplay through hospital entrance; captured with normal local transport for the identical validated model geometry, not a direct screenshot of the deployed R2 test. Actual remote delivery separately confirmed on the deployed test link. No hidden character, private material, HTML HUD, generated concept or embedded metadata.

## Release fingerprints

Public V33: 76 files, 264,188,312 bytes (+4,629 bytes from V32). 73 prior paths byte-identical; no new model included in the deployment and no local model removed. Main `index-BfWqfLiH.js` SHA-256 `7d045b064d6035538140d4a9f5900f83ec23986d21fe435854d7c098bbb9e9cc`. Exact static manifest SHA-256 `7d6bfb244bdac9f07ec094b333a19fa5ebb8edce2af8b31f6f170e2e6970add1`. Independent rebuild and packaged content exact.

Next gate: test the default remote décor route with identical local fallbacks retained; separately approve any future duplicate removal. Neither the basement default nor the initial startup asset sequence is changed in this release.

[Scoped reusable source and tests](public-v33-source/).
