# Compact mobile arrival: visual and interaction acceptance

**Archive status:** Public version 4 deployed and anonymously verified December 25, 2026 at 23:20:36 UTC. The live public portfolio and independently reproducible original-art repository remain separate deliverables. This document is a release record, not a claim that the parity runtime source or additional artwork is included in the public Git archive.

## Why

The previous mobile arrival used a desktop-biased stage composition. At a 390 × 844 CSS viewport, the illuminated disc was 288 CSS pixels wide and a 346-pixel vertical gap separated the visual/control areas. The renderer's actual canvas was 280 × 607 pixels. The result left too much empty space around the stage and obscured the intended landing-page hierarchy.

## What changed

- Dedicated compact portrait and landscape camera/framing use actual animated disc and lamp bounds, rather than scaling a desktop screenshot.
- An HTML title supplies readable mobile typography. The desktop 3D title remains independent.
- The stage monitor's actual projected clickable hotspot remains available alongside a stable, explicit directory button. No map opens automatically on mobile.
- Touch targets are at least 44 CSS pixels where intended. Begin is full width, with direct reading/navigation available while the campus prepares.
- Entry rendering may use a pixel ratio up to 1.5 in portrait and 1.3 in compact landscape, constrained to at most 1.25 million canvas pixels. The original world rendering budget is restored when the visitor begins or entry preparation falls back; the mobile entry enhancement does not raise the gameplay renderer budget.
- No rendered model or environment asset changed; the 52-entry [visual-parity hash inventory](public-v3-asset-digests.json) is retained.

## Measured release acceptance

| Metric | Previous native 390 × 844 | Compact release native 390 × 844 |
| --- | ---: | ---: |
| Disc width in CSS pixels | 288 | 354 (91% of viewport width) |
| Control/status gap in CSS pixels | 346 | 8 |
| Actual renderer canvas | 280 × 607 | 390 × 844 at DPR 1 emulation |

The real-device portrait cap is 1.5; DPR 1 native browser emulation is evidence of the measured layout and canvas resolution, not physical handset performance. Compact framing checks passed for 390 × 844, 375 × 667, 320-pixel narrow portrait and 844 × 390 landscape. Native final checks additionally measured disc widths of 339px at 375 × 667, 261px visible at 320 × 568 (unit projection bound 279px), and 296px at 844 × 390. Compact landscape presents the stage and controls on the left and the Begin/navigation/actions on the right without overlap. All tested touch targets were at least 44px. The actual projected monitor and stable directory button opened the directory, focus returned correctly, and résumé, evidence case, reduced motion, rotation/reset/pause and Begin passed. The 390 × 844 canvas returned from 390 × 844 to 280 × 607 after Begin at DPR 1 emulation. The desktop composition remained visually unchanged; adaptive renderer DPR differed in some desktop checks, so pixel equality is not claimed.

The retained full core and motion suite passed on the reference runtime, and public parity/privacy/security and compact arrival framing checks passed. Native browser verification was performed on the Mac mini, not physical iPhone Safari or actual high-density phone hardware. Actual viewport screenshots were observed in native review but the browser interface did not support repository-file export; no substitute or fabricated screenshot is presented.

## Exact hosted public release

- Public version 4 source commit: `f87be68f185f45b306ec795878b016bd47b0ff72`
- JavaScript SHA-256: `5d0298fbd744e5dc26ee1a16401d4179fa6a5fcbc0cecd79accc7f5771c5d00b`
- CSS SHA-256: `967fe2c44d09b09d4d6e354753f46822af0cb816ce95313504914fcc9a973cb7`
- Anonymous HTTPS: HTTP 200 at the [existing public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).
- All 52 rendered assets remain byte-identical to the prior approved visual-parity release.

The hosted source identifier is a verification reference, not a commit in this independently reproducible Git archive.

## Reusable acceptance procedure

1. Use the exact built public artifact on a fresh browser origin/session; test at 390 × 844, 375 × 667, 320-pixel portrait and 844 × 390 CSS viewports. Use a real phone when physical hardware qualification is needed.
2. Confirm actual disc/lamp projection stays on screen, with readable title and no overlap of stage controls, status or bottom actions. The stage should occupy most of the portrait width, while the 8px compact control/status spacing is measured on the reference viewport rather than assumed at every width.
3. Check the stable directory button and the projected monitor each open the same accessible directory. Map must stay closed initially; close restores focus. Touch actions have intended minimum 44px hit areas. Confirm horizontal overflow does not hide actions at the narrowest width.
4. Delay a required campus resource; verify the spinner tracks real preparation, direct résumé/evidence remain available, and Begin becomes usable only when ready. Fail a required asset and verify fallback, no indefinitely spinning control and direct reading remains available.
5. Begin the campus, confirm normal world rendering budget is restored and physical navigation still works. Check actual canvas resolution against the pixel budget, including high-DPR resize and portrait-to-landscape transitions.
6. Verify the retained 52 hashes and core regression tests. Record actual native screenshots or canvas captures only when supported; label viewport, canvas resolution, runtime version, and whether HTML is included. Do not present source renders or historical artwork as a current release screenshot.

The existing public Git archive continues to rebuild its original-art edition; exact parity build reproduction requires separately authorized parity runtime source and matching optimized assets. No donor, hidden-object path list, additional source model archive or private source history is distributed here.
