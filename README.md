# The Rounds · After Hours

**A playable hospital portfolio exploring clinical product design, evidence-first AI, and reproducible game-like web development.**

![Actual Blue Hour three-quarter arrival, captured in Chrome on Apple M4 Pro](docs/screenshots/04-three-quarter-arrival.webp)

*Actual WebGL screenshot from the verified Blue Hour release, not a generated mockup. [See the visual evolution](docs/visual-archive.md).*

## Why

A portfolio should demonstrate how its builder thinks, not just present a collection of dashboards. The Rounds turns Rex Belgarde's clinical and product perspective into an explorable, original hospital campus. The visitor is a clinician moving through an environment that makes the work legible: reception is the career story, the care wing contextualizes a clinical problem, and a fictional evidence review demonstrates a human decision boundary.

The design principle is **evidence before action**. In the Enlace exercise, an invented fact is rejected; an exact quote is verifiable; a human records review. This local demonstration is a synthetic case, not a medical device, model accuracy claim, real patient workflow, or clinical advice.

## What is here

- A playable street, illuminated atrium, reception and Enlace terminal; direct project and résumé access without 3D navigation.
- Original Blender-authored architecture, landscape and skinned doctor, glTF runtime models, physical collisions and a camera that avoids walls.
- Local lighting, baked contact shadows and irradiance, wet pavement reflections, a compact HUD, accessible controls, and a lower-quality fallback.
- An intentionally public engineering and design archive: the original art benchmark, changes that worked, failures that informed decisions, editable assets, scripts, and verified tests.

**Current release:** Blue Hour (V3) on this branch, at runtime checkpoint [ee72262](https://github.com/rexbel/the-rounds/tree/ee7226224a5a51fbb7e68c85780605f4b16559e0). The default `main` branch retains the earlier V2 prototype as a historical baseline. The next Living Hospital Phase A iteration (motion and authentic interiors) is approved for an isolated preview, not part of this published checkpoint.

## Recreate the running experience

```sh
git clone --branch v3/blue-hour https://github.com/rexbel/the-rounds.git
cd the-rounds
npm ci
npm run test
npm run build
npm run dev
```

Open the local URL printed by Vite. No API keys or patient data are needed. The prebuilt GLBs are included; Blender is not required to run it.

**Controls:** WASD or arrows, drag to orbit, E or tap to interact, Guide me for the route, Map, Resume, Restart, quality and reduced-motion controls. The fictional evidence review is available through the accessible portfolio even if 3D cannot start.

## How it's built

| Layer | Tool / approach |
| --- | --- |
| Runtime | Three.js / WebGL, Vite, glTF + skinned models |
| Navigation | Rapier kinematic capsule, collision-resolved displacement, sliding entrance |
| Camera | Authored occluder proxies, clear alternate bearings, clamped interpolation, depth silhouette fallback |
| Art | Original Blender geometry, materials and editable source; mapped material/window/foliage atlases |
| Lighting | Baked contact shading and spatial irradiance, CC0 HDRI, cached planar wet reflections |
| Interaction | Deterministic local evidence exercise, DOM dialogs and direct accessible résumé |
| Verification | Asset and rig checks, route simulation, camera sweep, exported-mesh sightline rays, real browser walkthrough |

## Knowledge archive

| Read next | What it answers |
| --- | --- |
| [Design intent and architecture](docs/architecture.md) | Why this is a hospital, how the pieces work, what is deliberately excluded |
| [Reproduction guide](docs/reproduce.md) | Exact checkpoint, commands, source-to-runtime model pipeline, asset fingerprints |
| [Visual archive](docs/visual-archive.md) | Before/after native GPU screenshots and the aspirational reference |
| [Decision log](docs/decision-log.md) | What changed, why, tradeoffs, what failed, and what's next |
| [Verification and benchmarks](docs/verification.md) | Test method, native Mac mini measurements, limitations and acceptance gates |
| [Asset register](docs/asset-register.md) | Original materials, third-party attribution, licensing and reconstruction limits |
| [Living Hospital Phase A proposal](docs/living-hospital-plan.md) | Approved research-based next step, not a released feature |
| [V3 design and build plan](docs/The_Rounds_V3_Design_and_Build_Plan.md) | The original architectural reference matrix and acceptance plan |
| [Look development notes](docs/blue-hour-lookdev.md) | Detailed art, lighting and source-generation history |
| [Contributing](CONTRIBUTING.md) | How to make a change another person can reproduce |

## Performance and boundaries

On Rex's physical Mac mini, Apple M4 Pro (16 GPU cores, 48 GB unified memory), the latest tested Chrome WebGL High route held approximately 60 rendered submissions/s with p95 inter-draw intervals of 18.0–20.2 ms at a 2150×1078 render canvas. The lower tier and actual phone performance are not yet validated. The visual target remains aspirational; no numeric similarity claim is made.

Inspired by [Bruno Simon's portfolio](https://github.com/brunosimon/folio-2025) as an architectural reference, not copied art, branding or code. The repo currently has no general project reuse license; see the [asset register](docs/asset-register.md) before redistributing code or material. Third-party packages and CC0 assets retain their respective licenses. No audio or patient data.

## Accepted Phase A3 archive

The [Living Hospital A3 motion baseline](docs/phase-a3-accepted.md) records the rationale, editable assets, native QA evidence, and the separately approved Phase B design plan. This archive branch is not a deployment or change to the stable portfolio.
