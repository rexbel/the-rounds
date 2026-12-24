# Contributing and reconstruction notes

This repository is maintained as a learning and reproducibility archive. See [README](README.md), [reproduce](docs/reproduce.md), and [asset provenance](docs/asset-register.md).

- Start from the named verified runtime checkpoint or the active development branch; keep the V2 snapshot available. Prefer isolated changes rather than editing a published build directly.
- Describe the **why**, expected visible/user outcome, scope, tradeoffs and affected files. Preserve the direct accessible route and human-review exercise.
- Preserve editable Blender source, a generator or precise manual workflow, source/asset licenses, provenance, and runtime asset checksums. Record what cannot be reproduced exactly (for example stochastic generated source textures).
- Run deterministic checks and production build, then actual target-device browser tests where applicable. Record device, quality tier, canvas size and measured render-submission cadence. Include exact before/after screenshots, mark concept imagery as concept, and document unresolved limitations.
- Update the architectural notes and decision log when a meaningful system or design choice changes. No actual clinical data, secrets, private service URLs, bulk copyrighted assets, or claims of clinical validation. Do not assume a public repo grants general reuse rights.
- Review boundaries: frontend designer (experience/art), backend architect (state and shared contracts), QA reviewer (tests and reproducibility), security/clinical review when needed. The primary integrator owns merges and acceptance; human approval before production release.

A proposed addition is not a released feature. Record the commit, acceptance results and rollback checkpoint with every meaningful release.
