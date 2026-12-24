# The Rounds: Phase B — The Night Shift

**Status:** Proposed art and interaction plan for Rex's review. Phase A3 motion and the new game-style QA foundation are the accepted baseline. Stable Blue Hour and public runtime remain untouched. The storyboard is an original vector design study, not a target-quality rendered game.

## 1. What we learned from Bruno

The two supplied screenshots show a small, beautifully composed first scene, a luminous boundary, restrained start affordance, then a recognizable environment with a physical map kiosk, nearby interaction prompt, oversized lettering and material variety. The lesson is diegetic UI: the physical scene tells the visitor where to go and what to do. We should design our own identity rather than copy the car, typography, assets, palettes or audio.

Verified source at public commit `70764a94756cc4de564e493c8ba46c4b5fe03ed1`:

| Reference mechanism | Our interpretation |
|---|---|
| [Intro.js](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/sources/Game/World/Intro.js): visual loading ring, device-aware label and transition | A bronze illuminated check-in ring reflecting real loading, one Start action and a direct résumé link. |
| [Game.js](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/sources/Game/Game.js): staged intro/world resources | Load a lightweight original arrival vignette and essential UI first; defer secondary world resources responsibly. |
| [LandingArea.js](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/sources/Game/World/Areas/LandingArea.js) and [InteractivePoints.js](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/sources/Game/InteractivePoints.js): spatial markers and nearest relevant interaction | Hospital directory with a contextual “Campus map · E / Tap” affordance, no prompts shining through walls. |
| [Map.js](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/sources/Game/Map.js): locations, map and position | One dataset for physical directory, accessible interactive map, current location, heading and guide landmarks. |
| [README](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/readme.md): modular systems and optimized assets | Small original GLBs, material atlases, instancing and measured optimization. |

The [MIT source license](https://github.com/brunosimon/folio-2025/blob/70764a94756cc4de564e493c8ba46c4b5fe03ed1/license.md) permits study; use original code and assets in this pass. If substantial source is reused later, retain its notice, separately verify art/audio rights. No Bruno assets, brand, wording or audio imported.

## 2. The first ten seconds

**Begin rounds.** An original Blue Hour vignette: the doctor, a bronze inlaid bluestone platform, a warm lamp, a bench, two planters and a miniature hospital silhouette/relief. One invitation rather than a dashboard. Real loading progress is tied to actual work, never an artificial timer. Once ready, Enter/click/tap continues to the same arrival spawn and a short eased camera transition; reduced motion uses an instant cut. “View résumé” is always available, even before 3D is ready or if WebGL fails. Direct user controls are not gated behind a cinematic.

**Discover the campus directory.** A freestanding enamel and bronze, backlit wayfinding board or small 3D tabletop relief, placed outside the main circulation path. Approaching at ~2m reveals one prompt; keyboard E, tap or existing Map shortcut opens the same accessible map. The map uses actual scene anchors and connected corridors: arrival, reception/résumé, Enlace case, optional patient room context. Distinguish complete destinations from future planned wings. You-are-here and facing indicator track real world coordinates. Only select a guide route when the actual route is supported and collision-tested; no invented teleport or impossible room connection. Resume and case direct access remain available. This is a fictional hospital portfolio, not a real patient navigation service.

## 3. Art passes with concrete deliverables

| Priority | Asset pass | Specific changes | Constraints |
|---|---|---|---|
| B1 | Arrival and orientation | Ring, small curated environment, original enamel/bronze hospital map kiosk with accurate miniature and lettering. Replace initial generic loading/HUD view; use nearby interaction prompt. | No change to original playable spawn/grade, existing world route or rig. First validate kiosk footprint; candidate x≈−3.4,z≈8.25 is **unverified**, test before adopting. |
| B2 | Human identity | Preserve doctor V5 motion. Distinct staff scrub top and trousers, consultant cardigan or lab jacket, receptionist sweater; diverse original hair, face/age, body silhouettes and skin material. Tailor elbows, seams, pockets, cloth silhouette and coat vent. | Maintain actual anatomical forward, 13-joint/foot weight contract and shared movement. Any proportions change reruns gait and actual deployed scene clone tests. |
| B3 | Environment detail and lighting | Patient room: refine existing bed/rail/linen/headwall shapes and bedside light, softer ceiling acoustics and remove moiré. Reception: satin/matte wood, coherent task light, scale signage and task props. Courtyard: richer glass frame depth, worn curb/grate, stone plinths, smaller vegetation clusters and street markers; conceal abrupt urban horizon where feasible. | Don't duplicate already modeled room equipment, add decorative clutter, overuse emissive/glossy materials or rebuild entire building. Test collision proxies, sightlines and real FPS. |
| B4 | Discovery with meaning | Add original project station identifiers, restrained plaques and small recognizable details that communicate the reason for each room. | Keep portfolio content truthful and instantly accessible; no additional clinical workflow or invented project claims. |

### Runtime and asset approach

- Retain vanilla Three.js + Rapier + Blender; do not switch engines. New modules: `entry-experience.js`, `campus-map.js` (shared landmarks and routes), `world-interactions.js` (nearby interaction, hysteresis and line of sight). Integrate with existing `main.js`, `hud.js`, `guide-route.js`, `camera-rig.js`, `index.html` and CSS. Keep existing interaction and accessible dialogs as regression targets.
- Model modular original assets in separate Blender scripts and editable .blend; preserve hospital V6, existing named references and validated colliders. First pass adds a small standalone kiosk/prop GLB rather than reexporting full world. Add exact physics/camera proxies for any new physical geometry.
- Existing four GLBs total roughly 10.2 MiB raw (hospital 6.1, doctor 1.5, landscape 1.9, urban context 0.7); propose initial incremental target ≤1.8MB compressed and ≤40k near-field static triangles for B1 props. Verify actual network size, GPU memory, material/mesh batches; budget is a design target, not measured performance. Keep runtime variants low/high and original source artifacts separately.
- Use PBR roughness, baked ambient occlusion and small mip-safe UV atlases. Consider compressed textures only if measurement justifies them: [Three GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), [KTX2Loader](https://threejs.org/docs/pages/KTX2Loader.html), [Blender glTF export](https://docs.blender.org/manual/en/4.3/addons/import_export/scene_gltf2.html). Don't add new dependency or transcode expense without a measured win.
- Local-first: use Mac mini to benchmark and view controlled frames, Blender offline for geometry, existing GPU-friendly runtime. Maintain one rendering task at a time; don't benchmark while local inference or recording runs. No sound added unless explicitly requested.

## 4. Acceptance criteria and evidence

A3 is the reference: [private preview]((owner-only preview omitted)), tested 34.7m no backward movement, all 14 anatomical scenarios and 13 native workflows, approximately 60 renderer submissions/s on Mac mini High. Do **not** trade this for prettier assets.

1. **Visual design gate:** first review a proposed arrival three-quarter composition, physical directory and representative room/character silhouettes; after implementation capture same framing, compare agreed visual references, inspect near and far camera angles, desktop and 390px mobile. No arbitrary fidelity percentage. Actual recipient should recognize entrance and next action without instructions.
2. **Interaction:** Start/click/keyboard/touch/reduced/skip; truthful loading and error fallback; explicit accessible direct résumé; no forced cinematic; map has live location/heading, one contextual prompt, sensible focus restoration, legible 390px, touch and screen-reader alternatives. Kiosk does not obstruct gameplay or hide the avatar.
3. **Geometry and gameplay:** test real kiosk footprint with swept Rapier checks; existing guide and patient return, camera occlusion sweeps, stationary NPCs, interaction line-of-sight and evidence-first case remain correct. No duplicate source of map geometry or fake destinations.
4. **Game-style motion gate:** default `npm test` includes independent actual clone anatomy and motion, negative mutation and foot continuity. Run test-only native collector, `npm run qa:live -- <actual-capture.json>` tied to source hashes; actual NPC/player footage from front/side/rear. Any wrong-way motion, new pop or substantial clip fails. If a visual test fails, report symptoms and recommended fix, correct and rerun. Human review remains mandatory.
5. **Performance:** High native goal ~60 draw cadence on Mac mini (p95 baseline ~19–20ms, separate non-recorded benchmark); intro, map and steady gameplay each measured, no excessive modal redraw. Mobile viewport and reduced-motion check; physical mobile performance only claim after testing.
6. **Archive:** Save why/what/how, design decisions, annotated mockups, exact sources and asset provenance, .blend and build scripts, before/after actual renders, test logs and raw evidence; record regressions and rejected attempts. Preserve A3 private baseline and public stable release; publish candidate only as isolated private preview after checks, request owner approval to promote.

## Proposed order of execution

1. **B1:** establish landing ceremony and physical campus map in a single small, playable preview. Mock placement before modeling; never block existing spawn or guides.
2. **B2:** distinct humans, original forms and clothing; run rig and native visual gates as standalone change.
3. **B3:** refine patient room/reception and architectural/courtyard surfaces in layers; rebenchmark each material/geometry batch.
4. **B4:** meaningful project landmarks and fine details after composition/navigation works.

**Approval requested:** approve B1 art direction and scope before implementation. Keep full A3 site unchanged. B2/B3/B4 will each have their own proposed visual target and QA evidence.
