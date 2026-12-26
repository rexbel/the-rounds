# Mobile gameplay visual quality: adaptive rendering and character readability

**Archive status:** Public version 5 deployed and anonymously verified December 25, 2026 at 23:39:22 UTC. This document records a change to the hosted visual-parity runtime. The original-art Git repository remains independently reproducible; the additional hosted runtime source and art are not distributed through this archive.

## Why

The mobile arrival received clearer framing in the preceding release, but gameplay reverted to a low initial canvas pixel ratio of approximately 0.70–0.72. On a compact screen this softened detailed character clothes, hospital lettering and paving. A fixed high tier would improve readability but could overwhelm slower phones. The goal is a sharper initial mobile gameplay image with measured, bounded adaptation, while retaining manual quality choices and source art.

## What changed

- Auto mobile gameplay starts at 1× pixel ratio, then adapts from active gameplay samples only. The upper cap is the minimum of device DPR, 1.45 and the ratio allowed by a 1.25-million-pixel canvas.
- Sustained severe rendering pressure can lower auto quality. Spare capacity and hysteresis govern recovery; a transient frame should not cause rapid oscillation. Manual High and Low selections remain unchanged. Actual adaptation is driven by local rendering timing rather than a network service.
- An owned hero material receives a small diffuse PBR fill tuned by physical zone: outside 0.42, indoor 0.13, B1 0.24, roof 0.18. Existing interior exposure is modestly adjusted (1.02, 1.055 and 1.035 in the relevant zones). These are prototype look-development values, not clinical or lighting standards.
- Existing maps on the distinct owned hero material may receive anisotropy up to four. Shared legacy/fallback materials remain untouched. No new texture loads or model files are required.
- Existing contact shadows are retained, not newly added. Geometry, character movement, route authority, collision, loading behavior and the 52 verified rendered assets are preserved.

## Evidence and scope

The [visual-parity asset inventory](rendered-asset-manifest.json) remains 52/52 identical: 251,231,255 bytes of rendered art across all variants. The complete static output is approximately 250.64 MiB; this is not an initial network payload. The retained full reference core and motion suite passed after binding the fixture to the actual quality helper. Public parity, compact arrival and adaptive quality tests passed.

Native public Auto gameplay was checked at a 390 × 844 CSS viewport on the Mac mini at the same arrival pose. The release showed clearer coat material, lettering, paving, railings and face than the previous Auto baseline (approximately 0.70–0.72 ratio). Manual High remains available as a comparison. The prior compact arrival and desktop composition remained visually unchanged. Native public route checks reached reception, B1 and roof, returned physically to campus, and encountered no observed input stall or shader/CSP errors. The native browser is an emulated mobile viewport, not physical iPhone hardware.

### Matched local timing measurements

The values below are p95 milliseconds for requestAnimationFrame interval (RAF), CPU render submission duration and actual draw interval respectively. These are local instrumented browser observations from sampled windows, not GPU completion duration, end-to-end input latency, or a universal FPS gain. The earlier version's arrival endpoint had a shorter draw interval; the release's key gain is clarity at the sharper resolution with bounded observed rendering pressure.

| Version / native checkpoint | Samples | Pixel ratio / canvas | RAF p95 ms | CPU submit p95 ms | Draw interval p95 ms |
| --- | ---: | --- | ---: | ---: | ---: |
| V4 Auto portrait idle | 44 | 0.72 / 280 × 607 | 33.7 | 14.0 | 83.3 |
| V4 Auto portrait arrival guide endpoint | 90 | 0.72 / 280 × 607 | 18.6 | 8.5 | 18.6 |
| V4 Auto portrait reception | 90 | 0.72 / 280 × 607 | 33.3 | 11.0 | 82.8 |
| V5 Auto portrait idle | 90 | 1.0 / 390 × 844 | 33.3 | 11.5 | 50.0 |
| V5 Auto portrait arrival guide endpoint | 90 | 1.0 / 390 × 844 | 18.6 | 8.6 | 33.7 |
| V5 Auto portrait reception | 90 | 1.0 / 390 × 844 | 33.3 | 10.4 | 50.0 |
| V5 Auto portrait B1 route | 59 | 1.0 / 390 × 844 | 33.5 | 3.4 | 50.1 |
| V5 Auto portrait physical return and roof | 74 | 1.0 / 390 × 844 | 33.6 | 4.6 | 50.1 |
| V5 Auto landscape guided atrium | 90 | 1.0 / 844 × 390 | 18.6 | 11.5 | 33.5 |
| V5 manual High roof | — | 1.0 / 390 × 844 | 18.6 | 3.8 | 18.6 |
| V5 manual Low roof | — | 0.7 / 273 × 590 | 33.4 | 4.5 | 83.3 |

Sample windows vary by scene and are not cross-device benchmarks; idle measurements are included for context, not used as adaptation input. The adaptive controller uses eligible active samples. Physical handset GPU behavior, heat, end-to-end latency and Safari remain unverified.

### Release and verification fingerprints

- Public version 5 hosted source commit: `9fb5c4a969f83ec4aad3882107c4d5acdbddfe8f`
- JavaScript SHA-256: `9a4c35018c2ae37bbe3f77e566888ab620c462656a5fb32d6ac299659f02bf95`
- CSS SHA-256: `967fe2c44d09b09d4d6e354753f46822af0cb816ce95313504914fcc9a973cb7`
- Anonymous HTTPS: HTTP 200 at the [existing public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).
- Both reference and public asset sets match all 52 exact byte hashes; output approximately 250.64 MiB.

The full reference core and motion suite passed after the anatomy fixture imported the actual helper, with public tests including severe stalls and the legacy shared-material guard. Public parity, arrival and adaptive quality tests passed; independent security review passed. This hosted source identifier is a verification reference, not a Git commit in this independently reproducible original-art archive. Native screenshot output was reviewed but could not be exported as a repository file; no substitute imagery is presented.

## Reusable acceptance and negative controls

1. Compare the same native scene, same pose, viewport and camera, with actual canvas resolution, not an enlarged screenshot. Inspect clothing edges/material readability, signage and paving. Distinguish subjective readability from a numeric visual-similarity score.
2. Test the actual adaptive helper at 390 × 844, narrow portrait and compact landscape, with device-DPR bounds and the pixel-budget ceiling. Record Auto starting resolution and verify it never exceeds the device, 1.45 or 1.25MP cap.
3. Feed sustained severe timing pressure and prove Auto downshifts. Feed sustained stable headroom and verify bounded recovery; alternate short pressure/headroom pulses and confirm hysteresis prevents rapid oscillation.
4. Verify active movement/draw timing is the only adaptation signal. Idle frames, hidden tabs, maps and modal views must not incorrectly drive quality changes. Manual High and Low must remain explicit and unaffected by auto decisions.
5. Check the actual owned hero material in exterior, indoor, B1 and roof. Confirm shared fallback material maps remain unchanged, anisotropy never exceeds four on the intended owned maps, and no additional network texture fetch is introduced. Keep current contact shadows and all original asset hashes.
6. Walk and guide through the public hospital, enter and leave both actual vertical destinations, inspect loading wheel, route guidance, camera/collision and interaction responsiveness. Check physical destinations and controls at 390 × 844 and compact landscape. Use bounded local RAF/draw timing during active movement, not idle medians; compare exact baseline and candidate where measured.
7. Run retained public parity, arrival/framing, adaptive and motion gates. Verify the exact deployed artifact, anonymous public URL, unchanged asset manifest and public-only content. Record release hash and measured performance limitations as above.

The current browser verification does not qualify actual iPhone Safari, high-density handset GPU or thermal behavior. Native screenshots or canvas captures must be known exact runtime output with honest viewport and resolution labels. Do not fabricate screenshot files or imply the older original-art archive depicts the latest hosted release.
