# Public V27 · Conditional startup loading

## Why

The earlier profiling work improved interaction visibility cost but cold startup still requested complete fallback models even when the preferred models succeeded. On desktop both the richer hospital and older hospital were downloaded; on both device profiles both the preferred arrival and its older fallback were downloaded. Discarding successful duplicate loads still costs transfer and decode work. Removing artwork or lowering visual quality is not necessary.

## What changed

- Resolve the preferred completed hospital first on desktop. Validate source-certified reference markers, scene envelope and actual exhibit geometry before accepting it. Request the legacy hospital only on failure, rejection or timeout. Preserve the existing mobile hospital policy.
- Keep the existing preferred animated arrival, static arrival, then legacy arrival sequence. The final legacy request now occurs only if both preferred variants fail, under the remaining startup budget.
- Only these existing same-origin embedded model requests use the conditional pathway. The startup helper bounds transfers, passes cancellation through the existing bounded stream assembly, disposes an asset that completes after cancellation/deadline, and prevents a late asset from mounting. On page hide and fatal entry failure both existing background cancellation and new startup cancellation occur.
- The existing contextual streetscape fallback was deliberately left alone: tying it to a late optional scene mount would introduce a serial failure dependency. No changes to artwork, collision, navigation, interaction, project content, lighting or rendering quality.

## Measured native A/B

Two cold-origin native Mac Chrome runs per profile, per version. Distinct loopback origins, no-store responses, ordinary Begin Rounds and actual movement input. This is native M4 Pro testing, not an internet or physical phone timing benchmark. Transfer savings are exact model payloads before headers, not a claim of frame rate or time improvement.

| Metric | Public V26 | Public V27 |
| --- | --- | --- |
| Desktop redundant model payload | 7,123,100 bytes | 0 bytes |
| Compact redundant model payload | 796,796 bytes | 0 bytes |
| Compact startup resource count | 15 | 14 |
| Compact measured transfer incl headers | 26,260,692 bytes | 25,463,596 bytes |
| Desktop ready (two trials) | 864.7 / 879.7 ms | 838 / 614 ms |
| Desktop Begin to presented frame | 996.4 / 1041.4 ms | 941.1 / 987 ms |
| Compact ready | 837.7 / 789.2 ms | 797.6 / 798.9 ms |
| Compact Begin to presented frame | 746.4 / 735.7 ms | 744.4 / 739 ms |

Desktop optional environment transfers complete at different times around the click, so compare only the exact omitted model payloads rather than unadjusted whole-origin byte totals. No meaningful local latency or FPS gain is claimed from the small sample. Lower data transfer should help constrained connections, but hosted slow-network improvement has not been timed.

All four healthy V27 runs rendered normally, accepted actual movement of about 0.72–0.75 m, and produced no console errors. Actual desktop preferred-hospital HTTP404 restored the older street and playable map; Begin to first presented frame 929.3 ms. Actual compact failure of both preferred arrival variants loaded the legacy arrival and accepted joystick input; Begin 694.4 ms. A separate equivalent owner-only pilot had one isolated slow first render during a forced failure, and recovered; no guarantee of instant degraded-mode rendering is made. The owner accepted the equivalent review build on a physical iPhone.

## How to reproduce

1. Separate preferred assets from fallback assets. Establish the real scene acceptance tests first; use the source-authoritative reference data, not just HTTP success.
2. Reserve a finite deadline for each attempt and retain time for a fallback. Abort transport and reject late outcomes once authority has moved. Parsing may not be interruptible, so dispose late decoded assets.
3. On cancellation, stop the chain before starting another request. Keep unrelated startup paths and rendering state unchanged.
4. Measure both successful and forced HTTP-failure cases at the same device tier and compare actual request payloads and interaction. Do not infer local speedup from removed bytes.
5. Run a complete existing regression suite with negative controls for cancellation, invalid model and stale mount.

The generic, asset-free [reusable loading primitive and deterministic test](public-v27-source/) demonstrates the policy without reproducing campus selectors, donor assets or the separate hosted application. Run `node test-bounded-startup.mjs` from that folder. Six generic cases passed.

## Release and verification

- All **79** existing and new public regression invocations and production build exited 0. Test log SHA-256 `cb7b0df53bb1834e5d1d43da829ae913d5b96a427630acf03ef82a4e6ccb7137`; build SHA-256 `0e9dab28adc5e9dfca2a506c8ed9bb8778521107dd9a5a6ae331e46b784422a3`. Independent native build matched all 67 static paths, byte lengths and hashes.
- Public V27 source `6f7f98ed533075f3b471f3a3f6803f2c36bc1934`, parent public V26 `34f5c96699a5bba552c11ff775864ad1fb898882`. Published December 27, 2026 to [The Rounds](https://the-rounds-portfolio.rexbelgarde.chatgpt.site/).
- Static output 67 files / 255,141,190 bytes (+2,499 bytes vs V26); 64 files unchanged, including existing artwork, licenses and sharing assets. No assets removed from the fallback inventory. Main, HTML and a chunk reference changed only. Independent security review confirmed the existing 42 public URLs unchanged, no new external destinations, telemetry, storage or access changes.
- Anonymous public root HTTP200 referenced the expected main; live main SHA-256 `e49c6354875a4fb4d3dfc1624161ed785e16775aea5303ea20408e5a74a00fba` and roof chunk SHA-256 `21cd0682e4f08a921fbdc9e455cbb6a8a848f010b79d8b34a9152e74724c3a40` matched the tested archive. Immutable archive SHA-256 `d39598e644244fbf4cb83935654a40e597024f10d534dd0b080bf9e34d2305f6`. Owner-only access boundaries independently verified unchanged.

No new visual assets or scene styling changed. V26 detail captures and V24 campus overview in the README remain representative. The archive intentionally documents the why, how, evidence, limitations and reusable method rather than redistributing a separate hosted source tree or asset inventory.
