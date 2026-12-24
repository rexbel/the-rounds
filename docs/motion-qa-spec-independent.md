# The Rounds — Game-style motion release gate (independent QA)

## Why

CPU foot-contact and graph tests establish math and collision validity, not that the character appears to walk naturally in the delivered browser. Rex reported visibly backward motion despite green tests. A 180-degree model-to-locomotion axis mismatch must be detected at the *visible skinned anatomy* layer; never "correct" yaw by convention alone.

## Layer 1 — Asset contract and negative controls

- Hash the actual deployed GLB and JavaScript, record build ID, browser cache state, viewport, device GPU/quality, and exact reproduction sequence. Compare against tested candidate, not an editable source mesh.
- Identify forward from the head-to-eyes/lips visible geometry, and independently toe direction from the skinned shoe sole relative to its foot joint. Project to horizontal plane. In the sampled A2 asset these are +Z; do not assume future models will follow this.
- Run the independent anatomy harness, which samples actual skin-deformed vertices, measures actual NPC Rapier resolved positions, and uses the exact current runtime player turning block with synthetic directional movement. It imports production modules but derives anatomical axes independently. A 180° visual-only mutation must fail. If source helper changes, reconnect test explicitly; fail rather than silently substituting old logic.
- Actual A2 baseline hashes (public/dist/release tar) all matched 81d08ca378faeaca6cc812c2035c87de2eaba6fc3f2236bc3b0077f549554c12. Baseline steady facing passed all four cardinal directions and two staff in 180s KCC world. Reverse 60Hz had 3 negative samples / 0.05s; no steady backward movement was independently reproduced. This discrepancy is unresolved until the actual browser capture is reviewed with Rex's symptom in view.

## Layer 2 — Runtime trace and gating

Capture the real rendered frame, actor ID, timestamp, scenario, viewport, position, skin-derived anatomical direction, pose state, resolved velocity, input/guide target, pivot/turn angle, ground support, camera transform, quality tier, GPU/frame time. Keep motion and collision metrics tied to the same timestamps as saved video or ordered captures, not synthetic snapshots. Store no patient data or credentials.

- Compute planar signed cosine = anatomical forward dot normalized measured displacement. Do not classify stationary, explicit turn-in-place, teleport/reset or intentional reduced-motion pause as backward; low speed under 0.15m/s is excluded and must be reported separately. Do not omit a moving actor merely because an implementation state labels it idle. Separate steady travel from transition; flag sustained negative cosine lasting >= 0.20s, >=4% backward moving samples, or p10 cosine < .75. Aim p10 >= .95 on straight roads; p10 .75 is a conservative failure floor allowing normal attention and turn blending. At least 15 moving samples per scenario, no absent/invalid-data auto-pass. Require consecutive timestamps when computing a run; break over gaps.
- Toe direction median best support alignment >= .7 during straight walk; compare both toes, count reach exceptions and inspect their video rather than treating a planted foot during pivot as locomotion reversal.
- Check grounding with actual skinned shoe vertices and floor; maximum penetration <=1.5cm; steady locked contact drift <=3cm, no simultaneous drag at stop; measure reach release count and inspect reversals. These are internally chosen QA tolerances, not medical or industry standards.
- Reduced motion: no autonomous staff movement or attention; essential player locomotion and route interaction remain available. Reset: clear input and contacts; no teleport misclassification, restore entrance and camera. Validate blocked input cannot produce cycling-in-place.
- Run 10/30/60/120Hz and variable dt; 180-degree reversal, 90-degree turn, start-stop, collision stop, interrupted guide and reset; inspect eye/toe/foot anchors and heading during transitions; test close visitor yield then resume; 180s and 15-minute stress path coverage with real KCC; test player guide into patient room and return from east corridor/south spine.

## Layer 3 — Human-visible acceptance (mandatory separate gate)

Record short deterministic native browser clips or contact sheets, matching trace timecodes. Use the *actual WebGL canvas* and ordinary user camera, not Blender-only render. Capture baseline and candidate:
1. Player: walk toward, away and across camera; orbit each 90°; repeat indoors at reception, glass entry, patient door and Enlace. Show face and back at least once; never infer body facing from camera bearing.
2. Player: 90°/180° changes at walking and sprint speeds; stop against furniture; resume; reset; reduced motion toggle; keyboard + touch. Inspect worst signed-dot frames, anchored feet, body lean, silhouette occlusion. Verify no persistent moonwalk, sideways drift, snap turn or floating feet.
3. NPCs: each role moving along bends, front and rear relative to camera, different destinations, pauses, pivots, approach and yield. Verify walk direction, natural stance, no teleport/disappearance behind glass, and no rails effect or sliding.
4. Camera: rotate around close walls, doors, ward and handoff (player intentionally near furniture); confirm occlusion silhouette, no clipping, not continuously hidden. Record rendered frames at normal lighting, with clean QA overlay on a separate diagnostic pass.
5. Profile/evidence dialog: direct résumé and synthetic case still reachable; no background rendering storm. Native Mac mini Chrome GPU performance check plus mobile layout/reduced motion. Capture actual submitted frame cadence, p50/p95 frame time, long stalls, draw calls and device/quality; compare tested release with same device and viewport. Do not confuse CPU pose test, browser rAF or graph speed with rendered FPS. Proposed floor: no >10% regression from comparable baseline, target >=30fps High for fluent action (do not claim if unattained); flag the deliberately capped 9.5fps Low mode as degraded visual motion.
6. Accessibility: keyboard/touch, reduced motion and fallback résumé/case if WebGL unavailable. Verify actual focus restoration.

Hold release until both independent functional tests and actual human-visible clips pass. A reviewer signs off on exact candidate ID, artifact hashes and a short visual diagnosis. If the user still perceives backward walking, reproduce their scenario and camera before merging; do not assert that passing metrics invalidate subjective observed defect.

## Diagnostic references (primary docs)

- [Unreal Rewind Debugger](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-rewind-debugger-in-unreal-engine): record and scrub gameplay animation per object/controller.
- [Unreal Animation Insights](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-insights-in-unreal-engine): correlate performance traces, pose and runtime state.
- [Unreal Gameplay Debugger](https://dev.epicgames.com/documentation/unreal-engine/using-the-gameplay-debugger-in-unreal-engine): runtime overlays, AI/path observation and orbiting.
- [Unreal Screenshot Comparison](https://dev.epicgames.com/documentation/unreal-engine/screenshot-comparison-tool-in-unreal-engine): separate functional/visual tests with tolerances, investigate failures rather than automatically replacing references.
- [Unity Test Framework (play/edit mode)](https://docs.unity3d.com/Packages/com.unity.test-framework@2.0/api/UnityEngine.TestTools.html): test real frame and physics conditions separately from unit tests.
- [Unity Root Motion](https://docs.unity3d.com/6000.0/Documentation/Manual/RootMotion.html): distinguish body transform from horizontal motion; body forward and trajectory can differ for strafing.
- [Unity Frame Debugger](https://docs.unity3d.com/6000.0/Documentation/Manual/FrameDebugger.html): inspect individual draw calls, particularly occlusion and transparency. Unity's editor remote debugger limitations on WebGL make browser-native trace/actual canvas capture the analogue here.
- [Unity target-device profiling](https://docs.unity3d.com/6000.0/Documentation/Manual/profiling-target-device.html): validate performance on actual device, not only authoring environment.
