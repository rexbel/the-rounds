# Public V11: bounded mobile model stream assembly and launch readiness

## Why

Large optional room models can cause avoidable temporary CPU buffer duplication while they arrive in chunks. The accepted mobile profile already defers rooms, uses selected texture derivatives and releases exclusive inactive GPU resources. This narrow final performance change removes a full receive-copy allocation when the decoded identity-response length is trustworthy. It does not alter render quality, camera, geometry, movement, controls, project content, network payload, or optional room selection.

## What and how

The [exact public source snapshot](source-snapshots/public-v11-mobile-stream/) preserves the three-file overlay: `mobile-model-stream.js`, `test-mobile-model-stream.mjs` and `apply-mobile-stream.py`. The portable overlay SHA-256 is `48ef5e419c77dd15ab8662c84fc90bb444138d653b3b7ef38703d35346138ed6`; module SHA-256 is `06c5d23b6db4380ac20aca7cdd6621e2cda8c3cf7910fd3e89fb0a8f27f3727e`.

The patch targets exact preceding hosted public V10 source `f1a66bbaf843ec3d63e6b0abb18ff8f096f7aeba`; it adds the stream helper and focused test, scopes the existing progress-enabled mobile model loader and preserves existing desktop and non-model paths. This source snapshot is a reference for the hosted release, not a mutation of this separate runnable original-art historical edition.

- A validated positive integer identity Content-Length within the 32 MiB decoded byte budget permits one exactly sized Uint8Array destination. Progress uses actual received bytes.
- Missing, invalid, encoded, oversized or mismatched declared lengths fall back to bounded chunk assembly; both short and long declarations preserve exact received byte content rather than adding zero-filled data. The decoded streamed-byte cap is checked before each copy. A mismatched-length fallback may still hold chunk/prefix and final buffers temporarily.
- An abort check occurs at acquisition, after each read and before parse. Failure triggers best-effort reader cancellation and lock release. Existing optional-model timeout/late-result disposal and room-generation behavior remain intact. The existing no-progress arrayBuffer path checks the cap after allocation; this patch does not claim a new global heap bound or transport cancellation for a navigation reset.
- Run `python3 apply-mobile-stream.py <isolated-exact-V10-checkout>`, then `node test-mobile-model-stream.mjs`, `npm test` and `npm run build`. No dependencies, storage, extra requests or artwork were added.

Actual served identity GET lengths were B1 15,831,844 B and roof 17,047,536 B. The real asset byte-equality focused tests, in 64KiB chunk inputs, demonstrated one destination allocation for each exact-length response instead of retained chunks plus final destination assembly. This is measured allocation behavior in a controlled stream test, **not** a measured browser heap reduction, physical-phone speed gain, or GPU-memory reduction.

## Native verification and observed performance

| Gate | Result |
| --- | --- |
| Deterministic coverage | Full public npm test/build passed; independent reviewers ran 36 extra standard Response/ReadableStream and LazyFloor cases including mismatches, encoding, cap, abort, timeout, late disposal and retry. |
| Actual native mobile 390 px | Delayed genuine B1 progressed 0→50%, roof to 40%; Guide, Descend, Ascend, Return worked. |
| Fault / retry | Both variant HTTP 404 cases provided fallback and Retry. Restart invalidated stale room result and guide; subsequent retry reached the real room. The underlying previous server transfer completed (existing generation behavior); no claim of transport cancellation. |
| Render performance | Candidate campus p95 RAF 33.4 ms, draw interval 50 ms, CPU submit 9.1 ms; B1 33.4/50/4.5 ms; roof 33.4/50.4/6.2 ms. Mobile baseline 33.1/50/12.2 ms; desktop baseline draw p95 17.5 ms, B1 17.6 ms. These intervals are native browser observations, not GPU completion times. |
| Startup observation | Single loopback CUA wall measurements 6.08 vs 7.14 s are noisy and not relied on as a performance gain. |
| Preservation | 53 rendered art files exactly unchanged; no evidence of route, collision, room, visual or content regression. |

## Launch readiness checklist

- **Entry and navigation:** compact arrival, visible projected map, résumé/direct reading, Quick Tour and physical Guide preserved. Native keyboard, focus, Map/Resume/Settings/Quick Tour/Guide/B1 verified; responsive mobile viewport and fault fallback previously verified.
- **Accessibility:** measured actual primary/secondary action contrast 7.64–11.96:1, 44 px focus targets, keyboard navigation, reduced motion and default silence. Independent review found no high/medium blocking issue. Remaining minor observations: a noninteractive desktop AX pseudo label and small map labels. VoiceOver was not measured; this is not a complete accessibility certification.
- **Performance:** static budget pass 256 MiB, 53 art assets unchanged, exact source builds and bounded stream tests passed. Mobile viewport emulation on Mac is not a physical iPhone benchmark; physical heap and phone performance were not measured.
- **Security and content boundaries:** HTTPS verified, public meta CSP and no-referrer policy present; no extra external services, storage or private data in this public change. Host response headers remain a low-priority limitation (do not claim that missing response-header protections are present). Public-only synthetic content, existing default silent audio, and no live clinical actions.
- **Reproducibility:** exact new source/test snapshot and hosted release fingerprints below; prior artifact provenance and original visual hashes retained. No current screenshot exported, so no mockup or older capture is labeled as current.

This is a bounded release readiness assessment, not proof of universal device compatibility, photoreal similarity, clinical deployment, or exhaustive security/accessibility compliance.

## Exact hosted public release
- Public V11 source commit: `c544b4934ec9fe14409798da0a8bb8c38bc98b83`.
- Existing [The Rounds · After Hours](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), anonymous root HTTP 200 with expected Quick Tour and meta CSP verified.
- JavaScript `index-C_e3h35M.js`, SHA-256 `5e2aecb4662d4c9ca6f3f422cf3f8ceb909a4409ca99fb23190037dfaa8689ed`.
- CSS `index-8Y-lNSnQ.css`, SHA-256 unchanged `d08fb0ff06a9aeae984617a8834c7ad44e584ee378c3bc767234218d8039eb52`.
- Both compiled files HTTP 200 with expected MIME and exact SHA. Complete static output 263,492,038 bytes (251.29 MiB), within the 256 MiB limit. [53 unchanged art hashes](public-v8-asset-digests.json).

The source identifier verifies the hosted public artifact and does not refer to a commit in this independent original-art archive.
