# Living Hospital: Phase A design proposal (approved for isolated preview)

Approved December 24, 2026, for development and a reviewable preview only. This document is a planning record, not a claim that the work is implemented or clinically validated. The verified Blue Hour release remains the prior checkpoint until the candidate passes review.

## Why

The doctor and surroundings need to feel like a living place. Real game locomotion is continuous and grounded; hospital rooms are purposeful, recognizable and spatially coherent. A playable hospital street links a career story and a verified evidence interaction rather than scattering generic kiosks. Visitors who only want a résumé must retain direct access.

## Motion architecture

- Original authored in-place clips and contact-aware procedural correction first. Preserve the existing rig identity and names, extend with independent left/right ankle/foot joints and reweight shoes. Root already serves the pelvis; toes/clavicles optional later.
- Use Rapier collision-resolved displacement, not animation root translation, as the authority. Blend idle, start, walk, turn and stop; use distance-linked stride phase and bounded planted-foot correction; smooth transitions from contact to swing, no hard knee pops.
- Proposed normal walk 1.35–1.55 m/s, guided 1.55–1.8 m/s, separate faster gait only if authored. Preserve responsive inputs, direct shortcut and reduced motion.
- Keep the existing world-aware camera, full body silhouette, collision clamp and deliberate interaction. No forced head bob. Ambient staff get distinct tasks and stages.
- Prefer local deterministic and measured tests; full motion matching or external mocap is optional, not a first-pass dependency. Review redistribution rights before committing any third-party assets.

Primary sources: [healthy adult reference gait](https://pubmed.ncbi.nlm.nih.gov/39860951/), [measured 3D gait curves](https://pmc.ncbi.nlm.nih.gov/articles/PMC5922232/), [Epic Lyra animation](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-in-lyra-sample-game-in-unreal-engine), [Kovar et al. footskate cleanup](https://graphics.cs.wisc.edu/Papers/2002/KSG02/), [Three.js animation system](https://threejs.org/manual/pages/animation-system.html), [Blender 4.3 glTF exporter](https://docs.blender.org/manual/en/4.3/addons/import_export/scene_gltf2.html), [CMU motion terms](https://mocap.cs.cmu.edu/), [W3C reduced motion guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions), [Epic animation sample](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-animation-sample-project-in-unreal-engine).

## Hospital street and room zoning

Original synthesized adjacency: arrival court → reception and career → central spine → patient room context → nurse touchdown → private Enlace office. Keep the existing tested waypoints and fictional source review accessible; newly authored physical architecture should communicate privacy, facility identity and circulation. Use material and ceiling transitions instead of constant HUD overlays. A recognizable inpatient room contains bed, visitor chair, wash/en-suite cue, privacy threshold and appropriate game clearance. The private evidence office has a workbench, only synthetic chart content, and clear approach. Additional consult/exam, team/design studio, discharge lounge and dry lab remain later phases.

These are illustrative game spaces, not actual construction documents or clinical standards. Source diagrams are research references, not copied plans or facility endorsements. [NHS HBN 00-01](https://www.england.nhs.uk/wp-content/uploads/2021/05/HBN_00-01-2.pdf#page=40), [00-03](https://www.england.nhs.uk/wp-content/uploads/2021/05/HBN_00-03_Final.pdf#page=20), [04-01](https://www.england.nhs.uk/wp-content/uploads/2021/05/HBN_04-01_Final.pdf#page=19), [00-04 circulation](https://www.england.nhs.uk/publication/designing-stairways-lifts-and-corridors-in-healthcare-buildings-hbn-00-04/), [VA PACT](https://www.cfm.va.gov/til/dGuide/dgPACT.pdf#page=52), [NHS discharge pathway](https://www.england.nhs.uk/long-read/model-discharge-pathway/), [NIH dry lab requirements](https://orf.od.nih.gov/TechnicalResources/Documents/DRM/DRM2.108022024.pdf#page=132), [ADA standards](https://www.ada.gov/law-and-regs/design-standards/2010-stds/).

## Acceptance and operating budget

Proposed gait drift ≤3 cm during planted stance, ≤1.5 cm floor penetration, movement initiation ≤100 ms and settle ≤0.45 s, no knee pops or anatomical clipping, no skating into obstacles. Retain 3,888 camera checks and 1,296 sightline rays, expand coverage for room changes. Actual Mac High target ~60 FPS, p95 ≤22 ms as a provisional allowance, check identical viewport and clear all guided interactions. Mobile 30 FPS is a separate unverified target; direct non-WebGL route remains usable. Local Ollama and deterministic tests first; no concurrent inference and GPU benchmark; no new paid services or asset licenses without specific approval. Publish only after human review of the isolated preview.
