# Architecture: a playable clinical product story

> **Historical Blue Hour checkpoint:** This document records the earlier V3 source and validation. For the current default-branch campus, follow the [README](../README.md) and [campus completion evidence](campus-completion.md).

## Why the world comes first

A recruiter can open Resume immediately or opt into a spatial story. The hospital provides orientation, recognizable destinations and context: care starts with people, evidence is inspectable, and a human remains responsible. The project is an interactive portfolio and research artifact, not a hospital simulator with live clinical services.

## Runtime contract (verified Blue Hour V3)

```text
keyboard/touch/guide input
        ↓
desired movement + Rapier character controller
        ↓
collision-resolved position and facing
        ├── phase-driven doctor pose and contact shadow
        ├── obstruction-aware third-person camera
        ├── waypoint, contextual prompt and door state
        └── map / HUD / DOM dialogs / adaptive rendering
```

- `main.js`: scene startup, world colliders, movement loop, guide route, interaction and synthetic evidence state. It is the present integration owner; further modularization is planned, not claimed.
- `camera-rig.js`: opaque structural blocker boxes, desired bearing and safe fallback, smoothing clamped against geometry. The hero framing uses a modest three-quarter angle and a reduced-motion option.
- `hud.js`, `index.html`, `style.css`: direct résumé and evidence access, route progress, keyboard, touch and focus interactions.
- `lookdev.js`, `surface-atlas.js`, `court-lighting.js`, `streetscape.js`: world-coordinate material mapping, authored light field, cached reflectors, optional imagery, vegetation extension.
- `public/models/`: hospital, doctor, landscape and urban context GLBs. `assets/` retains editable Blender scenes and procedural authoring scripts.
- `public/environment/`: material, bark, lit-window and lighting maps; the HDRI supplies illumination and reflections, not a background photo.
- `test-assets.mjs`, `test-physics.mjs`, `test-camera.mjs`, `test-geometry.mjs`: deterministic checks. The GLB test loader strips image references in memory for geometry-only Node tests; actual browser testing verifies rendering.

## Three small stations

1. Arrival at the outdoor court, approach, sliding door.
2. Reception: career context and direct portfolio access.
3. Enlace: a fictional therapy note, exactly matching quote versus invented claim, human review acknowledgement.

No external model call, backend service, patient record, actual order, facility placement or clinical advice is involved. The synthetic case is a deliberately narrow demonstration of verification and governance.

## Planned next architecture (not implemented in this checkpoint)

Living Hospital Phase A introduces a motion module, original authored locomotion behavior, a more authentic human rig, and room-specific zoning along the same tested route. Preserve the safety/visibility contract, direct accessible content, no unreviewed live publication. Later rooms should become separate asset regions with named markers and collision contracts only when corresponding stories are complete.

## Operational philosophy

Local-first bounded planning via existing Ollama/Qwen on the authorized Mac mini, local deterministic tests and native graphics validation, Cloud Blender where needed. Keep AI suggestions subordinate to inspectable code, source attribution, tests, and human review; do not equate model output with validation. No private source locations or credentials are required to run the public repo.
