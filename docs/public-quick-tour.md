# Public V9: Quick Tour and wayfinding

## Why

The immersive hospital walk is the main creative experience, but a recruiter or keyboard visitor may need a quick way to understand the profile and genuine project contributions without learning game controls or traversing the campus first. This incremental navigation improvement preserves the original play experience instead of replacing it with a new dashboard.

## What

The **Quick Tour** is available alongside Begin rounds on arrival and from the in-world map. It is a four-stop, read-at-your-pace portfolio dialog:

1. Profile, the same existing résumé facts and public professional links.
2. Enlace, evidence-first synthetic handoff; team prototype and specifically authored merged contributions, not a deployed clinical outcome.
3. Crowd Dx, the documented solo 90-minute collaborative reasoning prototype, not adoption evidence.
4. LandingPad, the documented travel recovery prototype, not a real booking service or demonstrated traveler result.

Each project uses the existing public case-study source instead of duplicating or manufacturing claims. The existing map, kinetic controls, physical kiosk and Guide remain available; project rows clarify that Guide me walks there while Play reads and tries the exhibit directly. The tour awards no physical visit or challenge credit. No new gameplay, visual asset, sound, dependency, remote service or storage was added.

## How to reproduce

The [public source snapshot](source-snapshots/public-v9-quick-tour/) records the exact new module, scoped stylesheet, test, source patch and public story dependency. It is a reference for the hosted release, not a modification of this repository's separately runnable original-art historical edition. The portable patch targets the exact previous hosted public V8 source `f9d4e802ddf06aeff45bd42eb533518648e5416a`.

- `quick-tour.js`: four curated stops; reads `caseStudyFor(id,false)` for the three case studies. Renders text with DOM textContent and fixed public source links, bounded step index and explicit exit/reset.
- `quick-tour.css`: isolated responsive layout with scrollable content and reachable controls, including compact landscape.
- `apply.py`: exact insertion anchors for arrival CTA, map CTA, modal registration, wayfinding copy, scoped style and test. No edits to mission/game/physical visit logic. Reuses modal close/focus and nested-map restoration.
- `test-quick-tour.mjs`: exact stops and case story equality, source links, step bounds, next/back/direct selection, reset, focus intent and isolation from visit/storage/network mutations. Run from the patched hosted checkout with `node test-quick-tour.mjs`, then `npm test` and `npm run build`.
- The exact portable source archive used during integration had SHA-256 `270ab1d9ef5ebeb636abc3599d03500bf1a516b1ccc346af80a6c491e82f143e`. No separate hosted source history or third-party artwork is being redistributed here.

## Actual native verification

| Native gate | Observed result |
| --- | --- |
| Desktop / entry | Actual Mac browser: all four stops, Enter and Escape restore the exact triggering Quick Tour CTA. |
| Portrait 390 × 844 | Body scroll works; all stops and return accessible. |
| Small portrait 320 × 568 | 321 px scrollable body; all action targets measured at least 44 × 44 CSS pixels; no horizontal overflow. |
| Landscape 844 × 390 | 198 px body region; actions visible and content scrolls. |
| Directory nesting | Final Return restores the prior map with exact `nav-quick-tour` focus, unchanged 0/4 progress. |
| Active gameplay | Tour does not advance progression: existing ARRIVAL phase and 11 m state retained; subsequent physical Guide moves the actor normally. |
| No-model HTTP 404 | Actual fallback renders all four reading stops and restores exact focus. |
| Source and build | Public full npm test and production build pass; all 53 rendered art files byte-identical, unchanged from V8. Independent QA and security reviews passed. |

These are native browser viewport measurements, not physical-phone benchmarks. Native visual review was performed, but no portable screenshot was exported; no mockup or previous screenshot is substituted for this release. The reading path reuses existing pending-guide cancellation semantics and never introduces unexpected movement.

## Exact hosted public release

- Version 9 source commit: `890d41aa2acf3bd41ef6e04b32b6f42066c4d466`
- Existing [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), anonymous HTTP 200 verified with Quick Tour.
- JavaScript `index-CyBwXDT0.js`, SHA-256 `d3aeed609978546f8b2182e6405ee975421f44b9b33bd6aa5df627660535130f`.
- CSS `index-Dj66Xupd.css`, SHA-256 `6a27edd70a2a9216f5bc7e1ac53489780085c6a8a1328ff0b93d24c1b8577f52`.
- Both hosted asset fingerprints verified exact. Static output 263,487,938 bytes (251.28 MiB), within 256 MiB; [all 53 unchanged render asset hashes](public-v8-asset-digests.json).

The source identifier verifies the hosted public artifact rather than a commit in this separate original-art knowledge archive.
