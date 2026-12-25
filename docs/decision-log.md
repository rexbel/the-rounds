# Decision log

This is the engineering history of a small staged interactive portfolio. It records actual checkpoint outcomes, not promises of future functionality.

| Checkpoint | Why | Changes and outcome |
| --- | --- | --- |
| [V2 main](https://github.com/rexbel/the-rounds/tree/d6317392f51260cffbaaa04fdf1e718bdec726c4) | Prove spatial portfolio, camera and evidence interaction | Original small hospital, camera blocker tests and simulated evidence. Historical baseline preserved; no physical-device benchmark asserted for V2. |
| [V3 initial](https://github.com/rexbel/the-rounds/tree/c343b751e8d1ee2fe48a252451f580c2776d264f) | Separate the art benchmark from the stable V2 | Original Blender geometry, skinned character, HUD and evidence route. |
| [Concept fidelity](https://github.com/rexbel/the-rounds/tree/a8791a282f05661df032ea6cc64874e9a9a2ba72) | Advance from primitive visual language toward Blue Hour | Curved bronze marquee, doubled glazing, original mapped textures, richer doctor, vegetation and wet reflections. Most composition elements present, realism not equivalent to reference. |
| [Irradiance lighting](https://github.com/rexbel/the-rounds/tree/8d7ad2087d75f17d66924ce1cb168814317dbd72) | Fix washed out glass and uniform lighting | Geometry-aware RGB light field, clearer Fresnel glass, warm contact/depth. Cloud software WebGL repeatedly timed out, so held the release until actual Mac mini native QA passed. |
| [Layered context](https://github.com/rexbel/the-rounds/tree/082b66d986a92a1f3eab888a4ef19b4fd6875864) | Add depth instead of another color grade | Step-back volume, side façades, overhanging bough, atlas reuse, richer pavement. Local Qwen 30B planning (329 tokens in 7.12s) and native hardware QA; no paid image generation. |
| [Three-quarter street](https://github.com/rexbel/the-rounds/tree/ee7226224a5a51fbb7e68c85780605f4b16559e0) | Establish asymmetry and a believable receding street | Angled camera, real lane, ward side returns, rear-facing taxi, localized light streaks. Native High validation passed, about 60 FPS. |

## Chosen principles

- **Progressive quality, not unlimited geometry:** retain stable lower tier, defer atlas/lighting loads, keep expensive reflections cached and adapt their resolution.
- **Gameplay authority stays deterministic:** Rapier governs motion and collision; camera alternates and clamps to clear bearings. Evidence must match the supplied synthetic note.
- **World-first interactions, DOM-first access:** direct Resume and evidence are available without requiring movement or WebGL.
- **Physical-device proof over cloud screenshots:** software GPU limitations are not Mac performance data. Measure actual outer render submissions during guided movement and qualify the tier/device.
- **Local-first work:** Qwen3 Coder via existing Ollama helps bounded planning and tests; no model output is treated as verification, and inference does not run concurrently with GPU benchmark.
- **Art target as aspiration:** the concept is not a promise of 90% measured similarity. Each candidate requires actual rendering and user-centered review.

## Next (approved for isolated preview, not implemented in the release above)

Living Hospital Phase A: natural locomotion states, independent foot articulation/ground contact, and a recognizable entry–reception–patient context–nurse base–private Enlace route. Authentic hospital planning is an original synthesis, not a copied building plan or a clinical-standard claim. Publish only after reviewing the isolated preview and confirming the performance/functional gates.
