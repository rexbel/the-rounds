# Clinician V5 — Phase A motion foundation

Original, stylized clinician derived from the approved V4 source. The V4 character silhouette, garments, texture and material names are preserved. Two independent foot joints are added as children of the existing Knee_L and Knee_R. The shoes, soles, welts and laces are fully bound to their Foot_L/R; a small blended cuff weight eases the ankle transition. Original 11 bone names, hierarchy and rest proportions are preserved; Root remains the pelvis control.

## Regenerate

From repository root with Blender 4.3:

```sh
blender -b -t 4 --python assets/build_doctor_v5.py
```

Generator outputs editable `assets/doctor-v5.blend` and `public/models/doctor.glb`. V4 generator/source remain unchanged. Runtime GLB 1,567,088 bytes, 17 material meshes, 24,546 source vertices after batching, 47,876 triangles, 4,988 multiweighted vertices. 13 joint names and exact skin bindings are verified; standing bounds Y .009–2.092 m, width .785 m. Original procedural embedded fabric normal map is retained. No third-party mocap/assets.

## Runtime contract

`createMotionRig(root)` discovers and caches the skin bones, bind transforms and leg lengths and returns an actor-specific motion state. `updateMotionRig(rig,speed,dt,{reduced,turnDelta,groundY})` is called after the physical actor position and yaw are updated. It reads the actor transform, never changes it. Floor anchor in existing scene is .08m. The motion controller:
- advances gait phase by measured planar displacement, not input or just wall-clock time;
- handles idle, start, walk, stop and stationary-turn state fallback, acceleration-responsive stride and settling steps;
- retains planted world contacts during valid stance and smoothly relaxes incompatible anchors on tight turns;
- uses anatomical two-link hip/knee IK and independent ankle world pose for heel strike, sole-flat interval and toe push-off, with bounded pelvis lowering for reach;
- applies small torso counterrotation, arm/forearm swing, weight sway and idle breathing;
- leaves gait-specific effect disabled under reduced motion while caller's essential interaction/movement remains unchanged;
- preserves Rapier collision authority and existing camera/semantic controls.
Only original procedural geometry/pose math is used; no downloaded clips or copyrighted media. Phase A covers comfortable/brisk walk, not a distinct jog or true toe articulation. Keep fast movement within ~1.8 m/s until a later reviewed jog cycle. Root acts as pelvis without moving physical capsule. No independent Toe/clavicle joints, no arbitrary stair/uneven floor locomotion solver, no animated coat cloth physics. These are flat-ground gameplay motion targets, not medical standards or a claim of universal clinical gait fidelity.

## Deterministic test

`node test-locomotion.mjs` loads the actual runtime GLB, checks exact 13 joints and that 904 shoe vertices have nonzero weights only on Foot_L/R. It performs 60 Hz, 30 Hz, and variable-dt rotated/scaled NPC walking simulations at 1.45m/s; cadence 121.0/121.0/125.4 steps/min, steady valid stance anchor displacement zero, contact error < 0.0000002m and sole probe floor penetration < 0.00016m under the tested flat-ground scenarios. There were zero steady reach failures. Tight 90°/180° turns deliberately release incompatible anchors; collision stop, stationary turn, teleport/reset, and reduced mode assertions passed. Actor transforms remain untouched. On the cloud Node test (CPU-only, 5 animated actors), median about .06ms, P95 about .19ms, environment-dependent and not a browser or target Mac mini FPS claim.

Independent image and browser integrated gameplay/quality checks remain important for pose aesthetics, camera framing, interaction, geometry collision, visual clipping through arbitrary combined poses, and actual performance. The tests verify pose/sole probes, not per-vertex garment intersection across every possible user route.

## Phase A2 motion polish (no rig or model changes)

The stop/pivot planner now preserves one loaded world-space support foot while the other performs a short lifted step to a fixed target. Slow turns accumulate small angle/position error before triggering a step, rather than sliding both shoes each render frame. Turn-rate anticipation is bounded; an abrupt 180-degree direction reversal still needs several settling steps and is best avoided by NPC steering. The torso and head subtly lead measured yaw, the pelvis transfers toward the loaded foot, arms are asymmetrically counter-swung with lightly delayed elbow flexion, and staff idles may look toward a task. Actor transform remains authoritative.

Optional additive inputs: `attentionYaw` = modest actor-local signed radians, clamped ±.48 and eased, default zero. `style:'staff'` = slightly more restrained arm swing, default unchanged general gait. Both effects are disabled in the reduced-motion pose. Existing callers do not need modification. Do not use attentionYaw to replace destination steering or rotate the collider.

Actual GLB tests now include 18°/s slow 90° pivot, moderate 90° pivot and aggressive 180° pivot, automatic one-leg support and locked world-anchor invariants, bounded optional gaze/posture, and interruption at realistic walking speed. In the tested traces, the pivots take 8/4/4 reposition steps respectively, the abrupt collision stop takes 2, planted anchor movement remains zero, max plantar contact error <.0000002m and sole floor penetration <.00016m. Steady 60/30/variable Hz walk results remain inside previous bounds. CPU-only five actors median approximately .055ms and p95 .16ms in this environment, not target hardware. Moderate/abrupt pivots require up to ~1s to settle fully; responsive NPC steering that slows before corners and aligns gradually remains the preferred natural motion solution. A fast reversal can still produce visibly stylized leg crossing because there is no foot-cross avoidance or motion capture. Test probes do not prove every shoe/coat vertex is collision-free.

## Phase A2.1 direction and stride regression

The exact exported model's anatomical forward is +Z at zero yaw, verified from actual skinned Eye whites and Lips geometry (+.072..+.103m and +.075..+.097m relative to actor), and shoe toe extends +.222m ahead of ankle. A 180-degree corrective asset rotation would be wrong. The original player's move-then-turn logic did create a real transient backward/sideways step after reversal; gameplay steering owns the correction. A settled walk at four cardinal headings now independently asserts real eye-center/Head and toe/ankle vectors against displacement, including scaled staff, static reduced pose, and reset.

The procedural gait also had a separate scale mismatch: target stride shrank with motion blend, but distance phase used the full stride, and foot targets ignored actor scale. It caused visible foot jumps at phase changes, especially slow staff motion. Both calculations now share the same effective world-space stride. Original motion tests pass. New tested 60Hz slow walk traces (.55, .91, 1.13m/s) have zero reverse relative swing increments, zero forward relative support increments, heel-first/toe-last contact and forward knee articulation. Actual skinned left sole phase transition peak body-relative displacement fell from 113.60, 56.39, 44.65mm to 10.55, 17.45, 21.30mm respectively. These are geometric frame-to-frame design checks, not clinical gait standards. Baseline fails the new regression; corrected source passes. Normal route steering, real KCC collision resolution and visual playback require separate integrated tests.

Independent acceleration/deceleration regression also found a startup-only contact discontinuity. To correct it, the prior flat world shoe position is captured at toe-off and its offset from the nominal swing trajectory decays through swing, avoiding a jump even when stride changes during acceleration. The complete correction passes independent 30/60/120Hz ramp tests at .35, .55, .91, 1.45 m/s, zero gate violations. At 60Hz .35/.55/.91, maximum ankle travel per frame goes from .354/.294/.175m to .021/.031/.051m; actual skinned sole centroid peak .02178/.03173/.05252m. This ensures a planted-to-swing launch no longer snaps while still allowing a physically advancing shoe. At 120Hz all slow peaks halve approximately as expected.
