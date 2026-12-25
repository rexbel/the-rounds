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

## Phase B1 · The Night Shift source archive

![Actual B1 K1 entry scene](docs/screenshots/phase-k1-entry-ready.png)

![Actual B1 K1 directory in the playable world](docs/screenshots/phase-k1-high-directory.webp)

### Phase B1 preview: The Night Shift

Separate design review built from the accepted Phase A3 motion baseline. The original arrival scene stages actual resource loads, supports direct résumé/case access, truthful loading/fallback, a nonblocking transition and reduced-motion path. The new bronze campus directory is a physical object linked to shared map landmarks, actual geometry and guide routes. Its in-world prompt requires proximity and line-of-sight; map pauses guidance while open, then resumes on close. The original doctor, hospital, landscape, NPC animation, case review and stable Phase A3 remain unchanged. See docs/phase-b1-entry-and-map.md, assets/b1-arrival-notes.md and the new test-b1 / test-b1-assets and independent QA gate.

This is a private isolated review. No real patient data or hospital service is present.

### K1 kiosk-first refinement

The original miniature hospital relief was removed from the arrival stage; the world directory model is reused at authored GLB markers. Actual physical map face projection provides accessible keyboard/tap/click target before entry. The same directory dialog after Start shows real live location and has direct résumé access; before Start it shows only planned spawn and no Guide. Opening résumé from a directory suspends that same directory and restores focus to it on close; closing the map returns to the invoking kiosk and resumes prior Guide. Direct résumé and Enlace still work without WebGL. Existing world directory model, doctor and movement logic are unchanged.

Verified installed engineering-owner and frontend-designer profiles coordinated explicit shared contract, two bounded implementation specialists, read-only QA and security assessments, root integration and exact automated/natively captured checks. A P1 loading context-loss guard and explicit invoking button focus fix were added through that review. See docs/phase-b1-k1-directory.md and test-k1-directory.mjs for details.

### K1 direct kiosk selection correction

The actual campus directory screen opens the same live map from the default arrival view without walking closer. Pointer selection uses the front screen plane, a six metre reach cap, scene occlusion, and a tap threshold; the walk-up E prompt retains its original proximity rule. See [why, implementation, and reproducible regression](docs/k1-visible-kiosk-pointer.md).

## Knowledge archive and reproducibility

The [accepted Phase A3 motion baseline](docs/phase-a3-accepted.md) is preserved. B1 adds the arrival and directory experience; [design and implementation notes](docs/phase-b1-entry-and-map.md), [K1 directory rationale](docs/phase-b1-k1-directory.md) and [the corrected direct kiosk interaction](docs/k1-visible-kiosk-pointer.md) record why, what, how, actual visual evidence and validation.

Fresh checkout: `npm ci && npm test && npm run build`; use `npm run dev` to explore locally. Verify archived exact native motion with `gzip -dc qa/evidence/native-k1-pointer-final.json.gz > /tmp/rounds-k1-pointer.json` and `npm run qa:live -- /tmp/rounds-k1-pointer.json`. This source archive is not a production deployment, merge or release.

## Phase B2.1 · Accepted courtyard clinician source archive

![Actual native before/after staff review](docs/screenshots/phase-b21-actual-before-after.png)

### Phase B2.1 anatomy-first character benchmark

The first moving courtyard clinician now has original role-specific art fitted from pinned CC0 MPFB core anatomy, original tailored navy clothing/footwear and packed portable PBR detail. The hero and all other actors are unchanged. The distinct model keeps the exact 13 original joints, shoe geometry and movement contract, with an independently validated optional loader that safely retains the original if the model fails.

[Actual exported asset review](docs/screenshots/The_Rounds_B21_Actual_Staff_Review.png) · [Actual native courtyard screenshot](docs/screenshots/phase-b21-high-arrival.png) · [B2.1 design, provenance and native QA](docs/b2-1-rounds-staff.md) · [Editable Blender rebuild and metrics](assets/rounds-staff-notes.md). No 3D.sk data is included.

Fresh checkout: `npm ci && npm test && npm run build`; native evidence replay: `gzip -dc qa/evidence/native-b21-final.json.gz > /tmp/rounds-b21-native.json` then `npm run qa:live -- /tmp/rounds-b21-native.json`. The playable hero is unchanged in this snapshot; this is source archival, not production deployment.

## Golden Entrance · Accepted environmental source archive

![Actual native Golden before/after visual comparison](docs/screenshots/golden-native-before-after.png)

### Golden Entrance, first visual benchmark

The original concept remains the visual target. This isolated stage adds original slate materials and indirect court field, richer entrance bronze/glazing and collision-safe foreground foliage, while keeping B2.1 gameplay and chars unchanged. A reproducible matched actual browser shot and human art rubric establish an honest directional benchmark; no reference pixels ship. [Visual comparison and rubric](docs/golden-entrance-visual-gate.md), [runtime details](docs/golden-entrance-runtime.md) and [editable art/rebuild](assets/golden-entrance-notes.md). Run `npm run qa:visual` on the included exact native metadata; it checks provenance/comparability, not aesthetics.

The human art-direction rubric moved from 49 to 60 points. This is a subjective directional comparison, not percent similarity or the original 90% target. The existing playable hero is unchanged. Rebuild using `npm ci && npm test && npm run build`; replay the complete positive gate with `gzip -dc qa/evidence/native-golden-final.json.gz >/tmp/golden-motion.json` and `npm run qa:golden-release -- /tmp/golden-motion.json`. The same-hash actual fallback `npm run qa:golden-release -- /tmp/golden-motion.json qa/golden-native-fallback-identity.json` must fail.

No production release, hosting or merge is implied by this source archive.
