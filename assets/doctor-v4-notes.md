# Clinician V4 concept fidelity refinement

Original, stylized adult clinician for The Rounds Blue Hour. Compared to the retained V3 editable model: narrower anatomically proportioned arms and more natural standing silhouette, longer white coat with real two-panel lower vent and welded center-back upper seam, sculpted elbow, cuff, shoulder, waist and drape wrinkling, turned hem and tailoring details, a rear-visible dark stethoscope drape and original abstract badge, layered teal trouser folds, narrower brown leather shoe silhouette, refined short textured curls and head proportion.

A generated 64 × 64 woven cotton micro-normal texture is embedded in the GLB. It is original procedural data, not imported imagery. A material-aware UV projection covers the coat, lining, seams, scrubs and trousers. The original material names used by NPC tinting are retained. The original V3 editable `doctor-v3.blend` is unchanged.

## Reproduce

From project root, run Blender 4.3:

```sh
blender -b -t 4 --python assets/build_doctor_v4.py
```

This retained generator filename now emits `assets/doctor-v4.blend` (editable independent source) and `public/models/doctor.glb` (runtime geometry). The script runs actual skin, joint-name and pose displacement checks. Do not rerun the older V2 optimizer on this V4 asset.

## Validation

- GLB 1,566,436 bytes; 17 skinned material meshes, 47,876 triangles and 24,546 source vertices after batching; 4,718 multiweighted vertices.
- One skin, 11 required runtime joint names: Root, Spine, Head, Hip_L/R, Knee_L/R, UpperArm_L/R, Forearm_L/R.
- GLB origin at ground, +Y up, +Z front. Rest bounds metres: X [-.39236,.39215], Y [.0090,2.09189], Z [-.20006,.22672]. All on contract.
- Pose evaluation moved 8,724 vertices (>2 mm) after actual armature rotation. GLB inspection verified normalized joint attributes via export and source validation, all meshes skinned, embedded PNG normal texture with no external source, existing material names and dimensions.
- Blender Workbench standing front/back and wide-stride front/back were inspected; corrected initial raised center-back seam and set rear badge to the concept-camera right shoulder. No major garment clipping appeared in the inspected poses. No claim about all possible extreme joint combinations, photoreal fidelity or runtime lighting/performance; those remain integrated-browser checks.
