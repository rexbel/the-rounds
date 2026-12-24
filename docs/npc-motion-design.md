# Phase A refinement: a hospital with people, not moving props

## Why
The first browser-tested Phase A candidate improved foot contact and clinical room identity, but its ambient walkers still had a fixed world X position and alternated between two Z coordinates, with identical dwell intervals and nearly in-place 180° turns. It was therefore possible for technically correct foot IK to look like a track-mounted display. Matching the immersion of a game portfolio depends equally on goals, steering, and articulated movement.

## What we are testing
- The player remains authoritative through Rapier. NPCs have role-appropriate destinations, distinct tempo, dwell and attention rather than a continuous rail.
- The walk is driven by actual accepted world displacement, with braking and smooth heading change; animation must never invent translation.
- Characters yield to the visitor, avoid walking through physical architecture, and do not appear or disappear merely as the player crosses a coordinate threshold.
- Stationary clinicians hold plausible tasks, selectively glance rather than oscillate, and are not synchronized.
- Reduced motion, keyboard/touch, camera occlusion, guide, portfolio content and deterministic synthetic case review remain intact.

## Primary references
- [Craig Reynolds, Steering Behaviors for Autonomous Characters (GDC 1999)](https://www.red3d.com/cwr/steer/gdc99/): separate goal selection, steering and locomotion. Use authored circulation corridors as constraints, not rails.
- [Unity NavMeshAgent](https://docs.unity3d.com/ScriptReference/AI.NavMeshAgent.html): analogous concepts for acceleration, angular speed, stopping distance and obstacle avoidance. The Rounds remains original Three.js/Rapier code, not a Unity runtime.
- [Bruno Simon, folio-2025](https://github.com/brunosimon/folio-2025): world systems and update sequencing are inspiration; no assets/code or branding imported in this pass.

## Acceptance
1. Long enough runtime sample to demonstrate no repeated fixed X rail or synchronized reversals; at least two distinct destinations where feasible.
2. Authored collision and clearances tested over seeded schedules, multiple dt, approach by the visitor, yield and resume, and reduced-motion.
3. Actual native Mac mini visual run, including continuous walking/turning, visible scene and unchanged guided route. Report measured draw cadence separately from video encoding cadence.
4. Record source, commands, test results, real screenshots and motion footage. Preserve separate preview until Rex approves an archive/release change.
