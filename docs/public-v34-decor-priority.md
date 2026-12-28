# Public V34: default deferred décor and tour-transfer priority

Published December 28, 2026 UTC at [rounds.nextrex.health](https://rounds.nextrex.health), also available on the original public address.

## Why

V33 proved the optional Cloudflare delivery route for the two cosmetic finish jobs. It retained every local asset while isolating the transport behind explicit opt-in. Device acceptance passed, but the default-route qualification discovered a scheduling limitation: physical floor navigation preempted an active cosmetic request while a cinematic floor change could overlap it. Keeping the first frame and room navigation responsive is more important than a seating detail loading early.

## What changed

- On the two approved public HTTPS origins only, optional décor now defaults to R2 *after* Begin Rounds, preserving the existing serial deferred finish lane. `?r2Decor=1` is still compatible; `?r2Decor=0` or malformed/ambiguous flags use existing local delivery. Exact native loopback remains explicit opt-in for QA only.
- Cinematic floor transitions abort any active optional background controller before acquiring the critical floor-render lease. A cinematic session, including pause, prevents new optional finish work. Ordinary upper-campus scenes do not unnecessarily cancel current work. When the tour closes and room/modal gates clear, bounded existing retries resume.
- Default desktop uses the exact full-resolution R2 seating model, mobile uses its matching exact optimized seating model, and both share the existing ceiling model. Every local original is still retained, including the desktop variant and compact replacement. The existing B1 route remains separately opt-in. No new assets, R2 objects, CORS or CSP changes. No new telemetry, credentials or referrer transmission; default post-Begin connections send normal network IP/Origin metadata to the same Cloudflare asset host.

## Test evidence

| Test | Result |
|---|---|
| Full public regression | 89 commands passed, focused checks and production build passed |
| Old vs revised prioritization | actual paired Mac Chrome compact fixture intentionally stalled a local seat response after 32 KiB; old candidate overlapped cinematic B1 request by 2.142s, revised socket abort occurred 9ms **before** the critical request |
| Native transitions | chapter 7 reached B1, pause/resume, rapid skip to rooftop and tour exit worked; only after exit did seating retry and coffer load, both mounted expected geometry. Independent physical elevator entry passed |
| Remote failure and integrity | exact production transfer harness for 5/10 Mbps and actual bytes verified serial fetch/cancel, hash checks, no duplicate parse or local fallback upon cancel. Remote reader cancellation covered deterministic tests, not an actual live stalled remote socket |
| Native live compact default | exact remote mobile seating and coffer after Begin only, no local counterpart; actual rapid cinematic B1 chapter opened live Brief and requested the local optimized basement model only at that chapter, then returned to game |
| Native live local opt-out | same-origin mobile seat and coffer, no remote or B1 startup requests |
| Native live desktop default | profile-correct remote desktop seating and coffer only after Begin; no mobile seat or local duplicate |
| Security review | 76 exact files, existing CSP and public URL allowlist unchanged, no private content or new network destinations |
| Physical iPhone | owner confirmed V34 test passed after promotion |

The earlier controlled serial décor transport tests at 5/10 Mbps measured mobile local 2.833/1.438s vs healthy remote 2.836/1.438s; desktop local 6.340/3.186s vs healthy remote 6.342/3.188s. A stalled remote attempt adds time before local recovery; the scheduling fix guarantees critical requests don't wait behind optional work in the tested path, rather than asserting remote delivery is inherently faster. These are simulated transport timing results, not real iPhone or WebGL rendering measurements.

Existing R2 asset identities, licensing and cache boundary are documented in the [V33 Wave 2 archive](public-v33-wave2-decor.md). All four local model response hashes and the exact main JS were independently verified on both public addresses after publication. Private access state remained unchanged.

## Native visual evidence

![Actual public V34 atrium gameplay](screenshots/v34-native-atrium.png)

1920 × 963 PNG, 3,475,603 bytes, SHA-256 `7c395ec4c8b496dda142d34d8cbd4d7056d88144de74752ef9f760976719547b`. Exact unmodified V34 source rebuilt and production main hash matched before adding the isolated QA-only capture control. Native Mac WebGL ordinary gameplay guided to the atrium, using local delivery of identical artwork. Expected 35,664 seating and 8,598 coffer triangles mounted. Not a direct deployed capture or R2 benchmark. No HTML HUD, hidden character, private content or embedded metadata.

## Immutable release

Public V34: 76 files, 264,188,356 bytes; +44 bytes vs V33, with 73 unchanged paths and all art/audio byte-identical. Main `index-BnS-7IZR.js` SHA-256 `12069276077fcfba88d4fbbd2fac938223c7b1977740f1bbcaba523acad7913b`. Static manifest SHA-256 `d8f2735fada5cdc79cff80de31d1d5d92fb59f0fd6de7107d85ee58488e29788`. Independent rebuild and package manifest matched. No local storage reclaimed yet.

Next gate: evaluate omission of the redundant desktop seating file while retaining the full R2 object, the smaller local seating variant for both profiles, and the exact prior V34 rollback. That change requires separate fallback visual/transport qualification and publication approval. Do not remove the ceiling or basement assets as part of the seating test.

[Scoped source and regression references](public-v34-source/).
