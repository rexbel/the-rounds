# Public V35–36: seating reclaim and rendering reliability

Live public experience: [rounds.nextrex.health](https://rounds.nextrex.health) · [original public address](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).

Published December 28, 2026 UTC.

## V35: preserve the artwork, reclaim the duplicate

V34 made deferred cosmetic R2 delivery the default, with a local opt-out. V35 omitted the redundant full-resolution desktop reception seating model from the deployed package only. Its source original and exact R2 object were retained, along with the exact prior V34 rollback. Default desktop receives the original model from R2; desktop opt-out or failure uses the smaller local mobile model. Both have identical geometry and 35,664 triangles; compact textures can be softer at close range (512 rather than 1024 pixels). If both requests fail, the original authored seating remains visible. No persistent source asset or R2 object was deleted. Ceiling and separate B1 opt-in remained unchanged.

V35 reduced hosted static data by 2,698,372 bytes (2.57 MiB), from 264,188,356 to 261,489,984 bytes, across 75 files. Full 89-command public regression, native desktop/compact transport and visual fallbacks, and independent security review passed. Physical iPhone testing showed ordinary gameplay worked but reported an intermittent whole-screen black flash. This triggered the shared rendering investigation rather than a clean acceptance claim.

## V36: buffer changes only when drawing; keep room recovery bounded

Both editions shared an adaptive resolution path that could assign canvas dimensions after a successful draw and repeat an unchanged resize outside the draw. In native testing a transient dark canvas was observed with HUD still visible after a viewport change; this differed from the reported whole-screen phone flash. The queue now coalesces dimensions and pixel ratio and applies a single `setDrawingBufferSize` immediately before a real draw (world, cinema, entry and return). Unchanged or canceled requests do not clear the backing buffer. The current image is preserved while a draw is delayed; a momentarily stretched previous image can appear during orientation changes until the next frame. No new loop or adaptive quality thresholds.

A subsequent physical iPhone rooftop test of the private preview showed a 3D unavailable/fallback screen. Native Mac repeated rooftop visits had identical observed resource counts before and after the framebuffer change, and did not reproduce context loss. Source analysis found a separate risk: on a compact device, failure of the optimized rooftop model could invoke the larger desktop model. Asset audit estimated 37.0 MiB unique decoded RGBA source images for the compact donor versus 146.5 MiB for the desktop donor (109.5 MiB difference, excluding GPU duplication/mips/other resources, not measured device VRAM). Mobile now attempts only its optimized model per action, presents an honest retry/read/skip on failure and leaves desktop behavior unchanged. Optional roof character loading waits for a successful completed gameplay draw, at least 1.2 seconds and 350ms of eligible idle time, never during lift or modal, once per visit. The healthy model, geometry, lighting and artwork remain unchanged.

The staged rooftop safeguards were accepted by the owner on a physical iPhone before the equivalent public V36 safeguards were authorized. This is not proof that every intermittent black flash or WebGL context loss is fixed.

## Verification and release

| Check | Evidence |
|---|---|
| Regression | 91 public commands passed, focused frame queue/roof guards and production build passed. |
| Frame queue | Exact Three source assignment order checked. Old post-draw and unchanged resize invalidation reproduced in a controlled harness; coalescing, canceled/no-op/hidden cases and pre-draw ordering passed. |
| Native compact | Actual optimized roof failure (HTTP 404), visible retry/read, explicit retry, physical elevator arrival and return; no desktop fallback. First draw to optional actor admission 1,210ms; actor absent during the lift. Orientation change kept a rendered frame visible with normal aspect restored by 500ms. |
| Native desktop | Original rooftop model rendered in the cinematic chapter; independent B1 optimized physical room, elevator, orbit and return passed on compact. |
| Security | 75 exact files; 67 approved runtime art/license hashes and 3 launch assets unchanged. 46 approved URLs; existing CSP, public content, local fallback and R2 boundaries preserved, no new telemetry or endpoints. |
| Physical iPhone | Staged safeguards accepted for rooftop; public V36 device retest and intermittent full-screen flash remain separate observations. |

V36: 75 static files, **261,492,744 bytes**, +2,760 bytes relative to V35; 72 existing paths byte-identical, all original artwork/content assets unchanged. Main `index-SJu9Qctx.js` SHA-256 `7b7cbe77aac2042cdc62a191f6dbd4e491609235061850024513b38aff1f2e71`; rooftop chunk SHA-256 `dab82fbcc22062a56bf8cc616eb40df48a738a1908b87daafd3578ff17d0aa9a`. Manifest SHA-256 `c02c514f70b9b69ca29a05ee9a32459df193765d577a8d299accf0c3f9c8e7c4`. Exact hosted main and rooftop module verified on both public addresses. No private edition access changes.

See [V33 Wave 2 attribution](public-v33-wave2-decor.md) and [V34 scheduling rationale](public-v34-decor-priority.md). [Scoped reusable source references](public-v36-source/) are deliberately not a full hosted runtime.

## Live native verification

Both public hostnames served the exact V36 main and rooftop module. Direct GET verified all four existing R2 object hashes and byte lengths. Native Mac compact default startup made no décor, R2 or B1 request before Begin, then loaded the correct remote mobile reception seating and atrium ceiling. The actual physical rooftop rendered, accepted walking/orbit and returned to the campus without console errors. Local décor opt-out used the compact local seating and ceiling. Separate B1 opt-in tests delivered the valid local optimized basement and remained playable; a successful live remote B1 transfer was not independently observed in these V36 runs. Prior opt-in transport evidence is historical, not a claim of current remote B1 success.

## Native visual evidence

![Actual public V36 reception gameplay canvas](screenshots/v36-native-reception.png)

1920 × 963 PNG, 3,305,990 bytes, SHA-256 `85d3bfed2e6d3788ddb4d25eccb703dcb3ebed742f4ccd0187888ff627e61f1a`. Exact unmodified V36 source and main hash verified before isolated QA-only canvas exporter; genuine Mac Chrome gameplay at reception with compact local fallback seating in desktop opt-out, ordinary staff visible. Not a direct hosted screenshot or R2 benchmark; no HTML HUD, hidden discoveries, private content or metadata. This archive includes the confirmed exported reception capture only. Rooftop was inspected in native gameplay; no portable rooftop image was obtained.
