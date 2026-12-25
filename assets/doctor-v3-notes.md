# Clinician V3 art asset

Original, stylized adult humanoid created specifically for The Rounds Blue Hour. Procedural authored mesh geometry, no downloaded or third-party character parts. The editable Blender armature file `doctor-v3.blend` retains the individual mesh and garment pieces. Runtime `public/models/doctor.glb` is material-batched while preserving the one armature, weight normalization, and original material names used for NPC tinting.

Regenerate from checkout root with Blender 4.3:

```sh
blender -b -t 4 --python assets/build_doctor_v3.py
```

Use `build_doctor_v3.py` rather than the V2 optimizer for this character. It saves the editable source, merges meshes by material only for export, and emits a validation summary.

## Asset contract

- GLB 913,996 bytes, 17 skinned material meshes, 30,012 triangles.
- Editable source 415,929 bytes; 15,494 source vertices after batching, of which 1,830 use multiple joint weights.
- One skin, 11 required runtime names: Root, Spine, Head, Hip_L/R, Knee_L/R, UpperArm_L/R, Forearm_L/R.
- Origin near feet. GLB axes +Y up, +Z front. Bounds in metres: X [-0.4433, 0.4472], Y [0.0090, 2.1175], Z [-0.2078, 0.2181].
- Pose validation updates armature and evaluates actual deformed mesh; 4,259 vertices moved (>2 mm). GLB inspection validated JOINTS_0 and WEIGHTS_0 on every primitive, material names, bounds, and all meshes associated with the skin.
- Inspected Blender Workbench stills from front/back/face and a stride pose; corrected skirt intersection and detached sleeve piping before final export. This is stylized game art, not photorealistic, not a scan or motion-capture model. Some cloth intersections may remain at extreme combined poses. Browser/mobile performance and actual runtime gait are integrated experience tests, not standalone Blender claims.
