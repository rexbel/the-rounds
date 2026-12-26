# Public V12: mobile High safety

## Why
The owner reported that High quality seemed to crash on mobile. The actual preceding source allowed manual High on mobile to turn on expensive desktop effects: shadow-map rendering, a doubled wet-pavement reflection target with more frequent refresh, weather/halo effects and an unrestricted active draw path. Its high-severity fallback waited for repeated very long frames. High itself used pixel ratio 1, not an unbounded native DPR3 canvas. The suspect desktop effects and cadence are plausible pressure sources, but the physical iPhone crash was not reproduced; this change is a bounded mitigation, not a confirmed hardware diagnosis.

## What and how
The fix separates the selected quality from permission to use expensive desktop effects. A compact viewport or phone-origin renderer stays under the mobile budget even if orientation changes. Manual High on this budget means adaptive sharpness; mobile Auto and High both retain bounded backing pixel counts and draw cadence, while Low stays limited. Shadows, high reflection mode, weather and halos are disabled for the mobile budget. The reflection target remains 272 × 160 (rather than 544 × 320 in desktop High). A desktop-origin renderer resized to mobile uses a stricter MSAA-aware budget; desktop High is restored when back on desktop. All original models, routes, source content and controls are retained.

- Mobile Auto caps ratio at 1.45 and pixel budget at 1.25 million; mobile High at 1.35 and 1.05 million, with stronger initial sharpness and adaptive pressure handling. A desktop-origin MSAA context under the compact budget uses 750,000 pixel cap. These are software backing pixel budgets, not measured total GPU memory.
- High mobile slow-frame protection reacts after four sustained frames exceeding 220 ms, switching to Low with explanation. Desktop high behavior is retained.
- Existing context-lost fallback keeps Quick Tour, résumé and direct exhibits available; the fallback message is explicit. No actual forced WebGL context loss was exercised in native review. Previously allocated desktop shadow resources may remain allocated after a resize; the new policy suppresses ongoing expensive effects, not a guarantee of instant GPU resource reclamation.
- No new assets, dependencies, storage or external requests. Existing desktop/mobile model selection is unchanged.

The [exact public source snapshot](source-snapshots/public-v12-mobile-high-safety/) contains the anchor-checked integration script, quality policy module and focused regression test. The portable ZIP SHA-256 is `5b725a3679963bc92aea8cd6042bad33d7bf340c8c6dc092cb39b2495fd4cca0`; it targets previous hosted public V11 source `c544b4934ec9fe14409798da0a8bb8c38bc98b83`. The integration script updates the existing quality helper and runtime. Run `python3 apply.py <isolated-exact-V11-checkout>`, `node test-mobile-high-safety.mjs`, `npm test`, and `npm run build`. The source snapshot is a reference for the hosted release, not a change to this separately runnable original-art historical edition.

## Verification
| Gate | Observed result |
| --- | --- |
| Negative baseline | Actual previous mobile High enabled shadows; corrected candidate mobile High does not. |
| Independent QA | 528 exact-source runtime assertions and 38 scenarios passed, including responsive/orientation transitions, policy/effect guards, pressure cases and preserved behavior. |
| Native Mac, mobile emulation | 390 × 844 and 844 × 390: actual High expensive flags all false, reflection target width 272, p95 draw interval 50 ms. Actual B1 room round trip passed; observed adaptive ratio 0.85. |
| Native desktop / resize | Actual desktop High expensive flags true, compact resize false, restoration true. Desktop indoor p95 draw interval 17.4 ms. |
| Automated regression | Full public and owner-reviewed test/build gates passed, and all 53 deployed art files are byte-identical to V11. |
| Physical-device limit | Physical iPhone crash not reproduced, no forced actual context loss, no phone heap or GPU measurements, no guarantee against all future crashes. Draw intervals are browser observations, not GPU completion timing. |

No new screenshot was exported; the earlier public screenshots remain historical rather than being represented as this hotfix.

## Exact hosted public release
- Public V12 source commit: `a3656fb213a9f5b3a6430c6a604090ce8c5d5d31`.
- JavaScript `index-BdJPxmS_.js`, SHA-256 `9d94cd99de78d13cee362d238c35cb91ecb8f85f79fdf030c27226f6c5fc796d`.
- Existing [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site) published successfully. Static output 263,493,376 bytes (251.29 MiB), under 256 MiB. [53 unchanged art hashes](rendered-asset-manifest.json).

This is a pragmatic mobile safety correction, not a claim of universal device stability. The exact source identifier verifies the hosted public artifact and is distinct from the original-art knowledge archive.
