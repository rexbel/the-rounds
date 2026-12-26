# Public V18 · An optional shift, a field journal, and earned stamps

Published December 26, 2026: [The Rounds · After Hours](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). Hosted source commit `f2cc55ac9e01fce0286c866f44488ea3cf3e2c07`, based on verified public V17 `4a491cbf95ce7a7662739e0b2eb244b7839e4c94`.

This milestone is an interaction-only refinement of the existing hosted campus. It is not a new hosted edition, artwork rebuild, or a claim that the archived original-art runtime at the repository root includes the full hosted world.

## Why

A playable hospital should reward purposeful exploration without requiring a visitor to play a game just to read a portfolio. The existing direct project links, Quick Tour and cinematic tour stay available. The optional shift gives movement a small, understandable purpose: carry a fictional dispatch packet from Reception to three existing project exhibits. There is deliberately no clinical speed score, no time pressure, no real healthcare decision and no record of real patient data.

The visitor can see their current destination in a compact wayfinding strip, pause or stop the guide, and open a Field Journal in one tap from normal gameplay. The journal distinguishes genuine physical visits, optional dispatch receipts, synthetic project challenge completions, and discovered fictional cameos. They are not interchangeable.

## What shipped

- An optional three-stop Rounds Relay (Crowd Dx, MOLT, LandingPad) in that order, with explicit physical pickup and delivery. A real delivered stop earns an inked **DELIVERED** seal. Pending stops remain hollow; an active packet, progress and next objective remain visible.
- Separately recorded **VISITED** receipts for the existing physical exhibits and separate challenge-completion counters. Direct reading and synthetic challenges do not award physical visits or relay deliveries.
- A consistently labeled **Field Journal** gameplay control beside Restart, independently accessible from the existing map. It does not require a shift; it opens the same journal, restores focus on close, and preserves the existing keyboard and touch controls. The button is unavailable in entry/fallback, a modal or open map/settings, a cinematic or an elevator transition.
- Each genuine physical cameo discovery earns a cream-and-teal **FOUND** seal. Undiscovered identities remain concealed in the journal; only four distinct canonical discoveries earn the separate gold **Doctor Hunter** seal. Missing or unavailable actors cannot earn a receipt. An already earned receipt survives a later loading failure until Restart clears it.

The interface is local, session-only and optional. Nothing is sent to a backend or added to persistent storage. Existing personal-safety framing, project links and fictional public rooftop content remain unchanged. Existing art, sounds, animations, rooms, physics, guides, project games and cinematic scenes remain unchanged.

## How

[Source snapshots and patch scripts](public-v18-source/) contain the three final view/reducer files and four test files from the verified public source. The three integration scripts use exact shared source anchors and SHA256 checks. Archive-only diagnostic text in the scripts is normalized to describe the public staging sequence; the actual anchors and output behavior are unmodified. They apply in this order to a compatible isolated copy of the exact hosted V17 source:

```sh
python docs/public-v18-source/apply-phase1.py /path/to/hosted-v17-copy
python docs/public-v18-source/apply-journal.py /path/to/hosted-v17-copy
python docs/public-v18-source/apply-hunter.py /path/to/hosted-v17-copy
# In that checkout, install existing locked dependencies, then:
npm test
npm run build
```

All nine final modified/added source files were independently reproduced byte-for-byte by running this sequence on the exact V17 main and package files, using the final snapshot copies. This archive is not a standalone hosted build, does not include the original hosted V17 source or redistributed art, and deliberately does not replace the historically runnable root code. The geometry tests require the corresponding authorized hosted model files and the existing test helpers.

### Authority and boundaries

The reducer ([shift-relay.js](public-v18-source/shift-relay.js)) owns idle/active/pause/complete/cancel/reset and a generation-bound one-shot pickup. The game adapter uses fresh current physical context and actual geometry/camera visibility. A direct reading action, stale event, unavailable project, wrong stop, Guide arrival, menu, modal, hidden view, cinematic or floor transition cannot mint a delivery. The first explicit valid delivery at a stop records it without forcing an exhibit panel; a subsequent explicit interaction uses the normal project exhibit. Restart clears the session state. The optional guide uses existing motion and route geometry, not a new teleport or forced route.

[shift-ui.js](public-v18-source/shift-ui.js) is a view-only component. It consumes authoritative relay, exhibit, challenge and discovery snapshots without awarding them. The four unique known discovery IDs and strict boolean found flags determine Hunter completion; the actual `DoctorCollection` remains the authority, and the journal does not render hidden names or coordinates. [shift.css](public-v18-source/shift.css) renders stamps using CSS rather than assets or 3D draw calls. The delivery toast is visually clipped only while the visible journal is open, preserving its live status and ordinary notification behavior.

## Verification

| Gate | Evidence |
| --- | --- |
| Source/build | Fresh public V17 checkout, all three approved source changes, exact final source; all 26 public automated scripts and production build passed. The companion edition also passed its full source/test/build gate. |
| Actual reception geometry | Both desktop and mobile authored hospital GLBs: 120/120 safe pickup-bearing samples each, including 24/24 at the exact anchor; 240 blocked geometry mutations rejected, plus a real outer-wall blocked camera rejected. |
| Relay | Actual production adapter tests: ordered explicit physical pickup/delivery, direct reading and blocked/out-of-order/replay/guide/cinematic negatives, normal second interaction and reset. Native Mac gameplay verified all three physical deliveries, unchanged independent counters, no reward on guide arrival and successful resume/cancel/reset. |
| Journal | Actual desktop and emulated phone native view, 390 × 844; 320 × 568 D-pad and 844 × 390 landscape checked, touch targets at least 44px, no obstruction, exact return focus, readable pending/completed stamps. The earlier dispatch-to-journal toast overlap was corrected and reverified. |
| Doctor Hunter | Native physical test earned one real **FOUND** receipt, showed only the earned identity, kept other entries and Hunter locked, and reset correctly. Actual collection-authority and actual view tests passed 0/1/3/4, strict boolean, invalid/duplicate/missing identity, unavailable/direct/hint/replay negatives and reset. Four separate physical native discoveries were not repeated for this narrow visual release; the complete four-receipt gate was deterministic rather than a claim of a native four-doctor hunt. |
| Access and content | Public parity guard passed: existing 45 model GLBs, exact assets, public Brief, fictional public replacements, CSP meta, no additional private endpoints/storage. Independent security review passed with no high/medium release blockers. Release retained the public audience; existing access restrictions elsewhere remained unchanged. |
| Deployed artifact | Rebuilt all 61 static files byte-identically to the final native-tested public-equivalent artifact, read back the complete deployment archive before saving, and verified anonymous public HTML references, JS/CSS, representative ceiling GLB and original score by live HTTP 200 and exact bytes. All 57 pre-existing art/audio digests and sizes matched the V17 opaque inventory, with zero new or altered rendered assets. |

[Release digests](public-v18-release-digests.json) record exact public source fingerprints, bundle names and SHA256, and unchanged asset inventory. Static output: **266,791,695 bytes (254.43 MiB)**, a 27,223-byte increase from V17. Headroom under the conservative 255 MiB cap is **595,185 bytes**. No added dependencies, external requests, audio, art, collider or physics changes. Recover asset capacity before adding artwork.

### Limitations and next steps

The owner reported physical iPhone stability and explicitly approved public promotion after trying the final feature set. Exact physical-device browser/version, frame timing, memory and a full on-device trace were not independently measured. The native observations above were made on the actual Mac WebGL runtime with responsive viewport emulation, not represented as an independent physical iPhone benchmark. No portable live screenshot was available for this release; archived older screenshots remain labeled historical, and none is presented as a V18 capture.

Two minor native observations remain: a short-lived, non-intercepting cameo-discovery toast can overlap the journal footer until it expires, and the journal title can briefly display Navigation immediately after entering the world. Neither prevented interaction. They are retained for a later polish pass rather than silently changing the accepted artifact. This release contains Phase 1 only, not a later gameplay expansion.

## Provenance

No new artistic or franchise assets were introduced. Existing [art credits and reuse boundaries](asset-register.md) and [V17 original score and authored model provenance](public-v17-cinematic.md) remain applicable. Source and tests are offered as a public development reference under the repository's existing reuse terms, not as an additional asset redistribution grant.
