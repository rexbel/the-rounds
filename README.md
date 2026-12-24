# The Rounds · After Hours

**An interactive 3D hospital portfolio and open development journal by Rex Belgarde.** The project explores clinical product design, evidence-first AI, and how to build game-like web experiences with a reproducible Three.js, Rapier and Blender pipeline.

[![Actual Blue Hour three-quarter arrival, High quality on Apple M4 Pro](https://raw.githubusercontent.com/rexbel/the-rounds/v3/blue-hour/docs/screenshots/04-three-quarter-arrival.webp)](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/visual-archive.md)

*Actual native browser render from the current Blue Hour benchmark, not a concept image.*

## Why

A portfolio should show how its builder thinks. The Rounds turns a clinical/product career into a spatial story: a recognizable hospital, a clinician, and project exhibits encountered through exploration. The Enlace exercise shows the core principle, evidence before action: reject a fabricated fact, verify a source quote and record fictional human review. The exercise is synthetic and local; it does not provide medical advice or perform a real clinical action.

## What

The project is a staged, original browser game-like portfolio. Blue Hour includes an arrival court, illuminated hospital, reception and Enlace case. The character moves through physical colliders with a wall-aware camera, in-world wayfinding, direct accessible résumé and evidence access, and adaptive rendering. Original Blender files and generation scripts are part of the repository, not just compiled models.

## How to recreate it

**Current working branch:** [`v3/blue-hour`](https://github.com/rexbel/the-rounds/tree/v3/blue-hour). The default `main` retains the historical V2 runtime intentionally; this landing README is the archive index. No runtime files were merged from V3 to main.

```sh
git clone --branch v3/blue-hour https://github.com/rexbel/the-rounds.git
cd the-rounds
npm ci
npm run test
npm run build
npm run dev
```

Use the local URL printed by Vite. The models are included and no API keys or patient data are needed. For the exact verified runtime, use [checkpoint ee72262](https://github.com/rexbel/the-rounds/tree/ee7226224a5a51fbb7e68c85780605f4b16559e0). The complete generation and validation procedure lives in the documentation below.

## Knowledge archive

| Read | What's inside |
| --- | --- |
| [Current source and README](https://github.com/rexbel/the-rounds/tree/v3/blue-hour) | Why, what, how, controls and stack |
| [Reproduce the build](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/reproduce.md) | Environment, exact commands, edit-ready meshes and asset hashes |
| [Architecture](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/architecture.md) | Movement, camera, rendering, interactions and state boundaries |
| [Visual archive](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/visual-archive.md) | Concept versus actual hardware screenshots through the iterations |
| [Decision log](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/decision-log.md) | Motivation, implementation changes, failures, rollback checkpoints |
| [Verification and benchmarks](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/verification.md) | Deterministic tests, native GPU results, limitations |
| [Asset provenance](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/asset-register.md) | Original art and applicable third-party credits |
| [Living Hospital Phase A proposal](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/living-hospital-plan.md) | Natural motion and authentic room planning; approved for an isolated preview |
| [V2 historical baseline](docs/V2-baseline.md) | Original baseline README and its historical test scope |

## Status

Native Chrome on an Apple M4 Pro Mac mini rendered the current guided route at about 60 submissions/s in High quality. That is a specific hardware/viewport result, not a mobile or device-wide claim. The next approved iteration is **Living Hospital Phase A** (natural motion and believable reception-to-Enlace interiors); it is being developed as a separate preview, not yet a released feature.

Built with inspiration from [Bruno Simon's portfolio](https://github.com/brunosimon/folio-2025) as an architectural reference. Original visual assets and controls; no real patient records. The public repo has not yet selected a general project reuse license. Please review the [asset register](https://github.com/rexbel/the-rounds/blob/v3/blue-hour/docs/asset-register.md) before redistributing content; existing third-party notices remain applicable.
