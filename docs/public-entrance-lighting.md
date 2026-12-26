# Entrance light polish: scoped architectural and character readability

**Archive status:** Public version 7 deployed December 26, 2026 at 00:15:59 UTC and anonymously verified. This note records the hosted visual-parity runtime, not a redistribution of expanded art or a replacement for the independently reproducible original-art Git repository.

## Why

The approved visual concept called for a warm working hospital behind a blue-hour courtyard, with welcoming light on the facade and a playable clinician who remains readable against the entrance. Native version 6 at 1920 × 963, High quality, showed a darker brick and upper-window field and a backlit character. The first lighting candidate improved coat and teal readability but made only a subtle facade change; it was held rather than promoted as a large visual improvement.

The final candidate is intentionally a bounded polish pass. It does not introduce new geometry, rework the architecture, add texture downloads, or claim to meet the broader visual reference.

## What changed

- Localized front Brownstone/Ivory diffuse response from the existing canopy fixture positions, x ±3.65, y 4.968, z 2.05, rather than broad ambient over-lighting. CPU probes measured jamb 0.5886 and flank 0.1941.
- Warm/dim hospital, tower, west upper and gallery atlas brightness gain 1.375 only, retaining the more restrained existing window treatments. No global exposure or additional unbounded lights.
- Independently owned desktop hero exterior fill 0.32, smoothly fading to zero indoors. Existing mobile 0.42 fill is retained, and desktop anisotropy is unchanged. Shared fallback materials are not reconfigured.
- Sixteen verified upper-window spill sources use a bounded front Brownstone-only response: maximum 2.4, not summed across panes. This localizes the masonry response and prevents an unbounded accumulation of light.

There are no additional geometry buffers, draw calls, actual light objects, texture assets or network requests introduced by this change. The 52-entry [rendered-asset inventory](public-v3-asset-digests.json) remains unchanged; the complete static output is approximately 250.66 MiB, not an initial network payload.

## Scope and measurable controls

Desktop and mobile each sampled 13,632 actual facade triangles. Of the sampled responses, 606 exceeded 0.1, 253 exceeded 1.3, 37 were in the central subset, and 10,916 were excluded. All 16 intended pane sources contributed in the checked inputs. These are shader/geometry response checks, not a percent similarity score or proof of perceived luminance.

The released native matched High entrance displayed marginally warmer upper masonry and a clearer clinician. It retained window detail without blown highlights or an obvious added halo. The measured render observations were:

| Native matched High entrance, 1920 × 963 | Samples | RAF interval p95 | CPU render submission p95 | Draw interval p95 |
| --- | ---: | ---: | ---: | ---: |
| V6 reference | 29 | 18.2ms | 11.6ms | 18.2ms |
| V7 release | 44 | 18.6ms | 12.1ms | 18.6ms |

These small native sample windows are local browser timing, not GPU completion time, end-to-end input latency or a universal performance benchmark. The final desktop guide and interior checks passed: atrium p95 RAF/draw was 17.9ms and CPU submission 13.1ms (90 samples); reception 18.3ms and 12.2ms (90 samples). The corresponding reference values were atrium 18.7ms and 12.8ms, reception 18.2ms and 12.9ms. The interior remained visually unchanged and navigation worked. Mobile 390 × 844 gameplay retained its actual 390 × 844 framebuffer under native browser emulation, brighter mobile coat, directory and story behavior. Audio remained off by default with an uncreated context and zero counts. No shader or CSP errors were observed. The matched native reference edition showed the same mobile behavior. No new DPR or asset changes were introduced.

Full final reference core and motion tests, public tests, and security review passed. The lighting is a localized artistic approximation, not a calibrated physical lighting simulation. Physical handset behavior and GPU completion latency are not established.

## Reusable acceptance

1. Capture the exact native reference and candidate with the same desktop High viewport, camera, spawn and exposure; inspect front masonry, warm/dim window details, canopy/jamb and playable clinician.
2. Validate actual geometry/material samples, bounded response, 16 intended sources, exclusions and independently owned hero selection. Verify the intended desktop fill fades to zero indoors, mobile fill remains unchanged and fallback/shared materials are untouched.
3. Verify no new geometry, light, draw, texture or network cost; match all 52 rendered hashes. Compare bounded local RAF, CPU submit and draw interval windows without interpreting them as GPU completion time.
4. Run core and motion/route tests. Walk from entrance to interior, confirm the intended light transition, camera and collision correctness, and verify compact mobile arrival/gameplay and portrait/landscape UI remain usable.
5. Verify public-only compiled source and exact hosted public release if promoted. Record actual screenshots only when exportable; do not label conceptual or earlier original-art screenshots as current.

This is a modest look-development improvement, not evidence of substantial convergence on the approved concept and not a claim of 90% visual similarity. The remaining difference calls for authored architecture, material detail, foliage composition and deeper interior staging rather than repeated micro-adjustments. Native screenshots observed in review are not substituted with fabricated export files.

## Exact hosted public release

- Public version 7 source commit: `3d84e5c2d499edc099580bba6f0e070800bee717`
- JavaScript SHA-256: `f000b4da65c53658144dacce812bd17705cbb7c06e351c5980153df9b954a362`
- CSS SHA-256: `a2ba909c79c6c985cb3aee6fe22a992a3adebd2fb9f9663a70399af1fe7c5de1`
- Anonymous HTTPS: HTTP 200 at the [existing public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).
- All 52 rendered art hashes match across both approved editions, totaling 251,231,255 bytes. Complete static output approximately 250.66 MiB.

The hosted source identifier verifies the live public artifact, not a commit in this independently reproducible original-art archive. The separate owner-only edition retained its audience. Native screenshots were reviewed but not exportable as repository files; no mockup or fabricated screenshot is added.
