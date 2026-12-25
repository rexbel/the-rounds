# Verification and performance

> **Historical Blue Hour checkpoint:** This document records the earlier V3 source and validation. For the current default-branch campus, follow the [README](../README.md) and [campus completion evidence](campus-completion.md).

## Current verified release

Runtime checkpoint: [ee72262](https://github.com/rexbel/the-rounds/tree/ee7226224a5a51fbb7e68c85780605f4b16559e0).

```sh
npm ci
npm run test
npm run build
```

The suite validated asset references, 17 skinned doctor batches and 11 original joints, 55 hospital batches (113,772 triangles), landscape (50,556 triangles), urban context (19,364 triangles), valid 512×288 court light-field texture, and route anchors. Rapier path reaches street, sliding door, reception, and clinical terminal. 3,888 camera projection/smoothing cases and 1,296 combined exported structural sightline rays: zero failures. Cutout foliage can still briefly obscure small parts; the depth silhouette is a safeguard, not an X-ray camera. The planned motion rig update is not in the release.

## Native browser

Device: physical Mac mini, Apple M4 Pro, 16 GPU cores, 48 GB unified memory; native Chrome WebGL reported ANGLE Metal Apple M4 Pro (not software). These are actual outer renderer submissions during guided walking legs on the same approximately 60 Hz display. They are not estimates of GPU utilization or uncapped FPS.

| Native High checkpoint | FPS (arrival, reception, station) | p95 inter-draw intervals, ms |
| --- | --- | --- |
| Irradiance lighting | 60 / 60 / 60 | 19.3 / 19.2 / 18.5 |
| Layered context | 60 / 60 / 60.1 | 19.1 / 19.0 / 18.6 |
| Three-quarter | 60.1 / 59.4 / 60.0 | 20.2 / 18.0 / 18.7 |

The latter two tests used 1920×963 CSS viewport and 2150×1078 physical render canvas, device scale 1.12. Prior baseline height differed by 56 CSS px; not strict microbenchmark. Three-quarter has a modest arrival-tail cost but no practical regression observed at 60 Hz.

Observed: arrival, guided movement, reception profile, fabricated quote rejected and review hidden, exact quote verified, recorded fictional human review, direct résumé, and manual orbit at Enlace with the full player visible. No app/shader errors; Rapier initialization deprecation warning remains. QA instrumentation was temporary and not part of the released source. See [native screenshots](visual-archive.md).

## Limits and future gates

- Mobile phone performance has not been measured. Current low tier intentionally throttles active draws, so it would not meet a 30 FPS target without optimization. Do not generalize the native Mac result.
- Cloud browser used software WebGL and had input timeouts; this is why the Mac mini validates release candidates.
- Clinical text is fictional; no live AI calls, patient data, medical decision, production deployment or clinical performance validation.
- The concept image is an art direction, not an achieved photorealistic score.
- On each next checkpoint, keep the previous tested commit as rollback, add camera and ray scenarios for changed rooms and blockers, verify all route/game/accessibility cases and native performance, preserve the direct DOM fallback, record known visual regressions.
