# Public V13: mobile room cancellation and startup visual priority

## Why
The V11 stream optimization reduced temporary destination-buffer duplication, but a user could leave a room request behind when selecting another destination, navigating to direct reading, or restarting. Its stale generation would not mount, yet the underlying mobile transfer could still run to completion. At cold startup the actual clinician and arrival machine also competed for network and decode time with optional decorative assets. These changes prioritize a usable arrival and stop abandoned mobile room work without reducing the authored scene or disabling exploration features.

## What and how
The [public source snapshots](source-snapshots/public-v13-mobile-room-startup/) preserve the three sequential exact overlays. Apply them in order to the exact preceding hosted public V12 source `a3656fb213a9f5b3a6430c6a604090ce8c5d5d31`. The separate original-art historical app in this repository is not modified by this documentation PR.

1. **Cooperative room cancellation.** `apply-cancel.py` and `test-room-cancellation.mjs`; overlay SHA-256 `07ce1cc8d31a04af0c4eacb575cfc862b11e7f4b0735702b3367beaa9ddd017f`. A per-generation AbortController propagates an external signal through the mobile model loader to Fetch and stream assembly. An explicit different selection, direct reading, another Guide, or restart abandons irrelevant in-flight room work. Closing and reopening the directory alone preserves the same request and progress; it must not silently duplicate or abort it. Existing stale-result generation checks and disposal remain. A canceled parse/import cannot always be interrupted and desktop transport may drain.
2. **Ready elevator correction.** `fix-ready-elevator.py`; SHA-256 `2d866276fd3101c0a37ad887e3abd431dc596ef8112b14207be22624c1d8f77f`. Cancel alternate pending room work before checking the selected elevator's ready/loading state. The correction catches an actual branch where selecting a ready physical elevator previously skipped cancellation of another request.
3. **Mobile visual scheduler.** `apply-startup.py`, `startup-visual-queue.js`, `test-startup-visual-queue.mjs`; SHA-256 `04dbab1eaea43efce949a5152abf6852b0766088ff00e396190083186024630d`. Start essential factories and actual arrival scene/clinician/machine independently. Register optional visual factories without starting them eagerly, open their queue when a critical source resolves (or fails), admit no more than two optional transfer/decode operations at once, and retain bounded optional startup grace/deadline. Missing visuals are disclosed, not counted as successfully mounted. Existing factory network deadlines still apply; canceling the queue disposes late optional results but is not universal transport cancellation. Desktop startup remains immediate and unchanged.

Run the target checkout's exact application scripts in that order, then `node test-room-cancellation.mjs`, `node test-startup-visual-queue.mjs`, `npm test`, and `npm run build`. No new dependencies, third-party requests, storage, project claims or art files were introduced; existing V12 mobile High guard stays intact.

## Actual native mobile transport evidence
| Interaction | Observed result |
| --- | --- |
| Close / reopen directory | Pending request retained; no duplicate request. |
| Switch B1 request to rooftop | Actual abandoned B1 body stopped at 1,048,576 / 15,831,844 bytes. |
| Open direct reading while roof pending | Actual abandoned roof body stopped at 524,288 / 17,047,536 bytes. |
| Restart during second B1 request | Actual request stopped at 524,288 bytes. |
| Fresh B1 retry | Actual request completed and physical elevator operated. |
| Select ready physical B1 elevator while alternate roof loading | Roof body stopped at 5,242,880 / 17,047,536 bytes after ready-elevator correction. |
| Physical level routes | Actual B1 and rooftop round trips passed. |

These are native test-server observed response-body byte counts, not a blanket claim about intermediary cache/network billing or universal underlying abort. Desktop transport may drain; already-running parser/import work may not be cancellable.

## Startup evidence and modeled tradeoff
The combined actual native test with an aggregate 15 Mbps constrained network completed seven essential and seven optional requests with peak two optional operations, no warnings or omissions. Clinician and machine were observed visible at 9.45 s; ready observed at 17.75 s, including browser automation overhead. These times are observations from a single native test, not a controlled before/after comparison or physical-phone benchmark.

| Aggregate modeled bandwidth | Modeled transfer-only stage previous → priority | Modeled transfer-only full completion (unchanged) |
| --- | --- | --- |
| 4 Mbps | 32.70 → 20.84 s | 49.44 s |
| 8 Mbps | 16.35 → 10.42 s | 24.72 s |
| 15 Mbps | 8.72 → 5.56 s | 13.18 s |

The model estimates transfer scheduling effects, not measured browser decode/parse time, physical heap, phone performance or a guaranteed real-world latency gain. Total asset bytes are unchanged. Essential arrival visibility is prioritized; optional detail may arrive later or fail closed under pressure.

## Validation and limits
- Exact full public and owner-reviewed npm test/build passed, with 53 deployed art files byte-identical to the prior release across builds.
- Independent cancellation review: 114 assertions; found the ready-elevator branch issue, fixed and retested. Independent startup scheduler model: 38 assertions. Security review passed.
- Native desktop High unchanged, mobile High remains guarded. Actual native verification receipt archive SHA-256: `884157ed19060ccedb8b9cb1d8174550449966b07ebe3f1ae4112c9063fd1413`. Actual room request fault/retry, level routes and stale generation handling verified. No physical phone performance or universal context-loss/transport-cancel claim.
- No new screenshot was exported, so no older screenshot or generated visual is represented as this release.

## Exact hosted public release
- Public V13 source commit: `d2b45da4605aa21d0f83ad0d9233e735ad6692b1`.
- Existing [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), deployed 04:07:24 UTC, confirmed public access.
- JavaScript `index-8PC6jhYh.js`, SHA-256 `3f933e51f00b3e5886ba0fafa04a972a4a9b14dbb36efc73eb0f96533c11d413`.
- Static output 263,495,695 bytes (251.29 MiB), within 256 MiB; [53 unchanged art hashes](rendered-asset-manifest.json).

The hosted source identifier is distinct from the original-art knowledge archive.
