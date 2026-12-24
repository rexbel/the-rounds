# The Rounds — Blue Hour

An original playable hospital portfolio for Rex Belgarde. This is the Blue Hour concept fidelity pass of the V3 benchmark, not the completed campus. Explore from a Brooklyn arrival court to reception and the Enlace evidence station. The prior V2 release remains hosted separately.

## Run and test

```sh
npm ci
npm run build
npm run test
npm run dev
```

Controls: WASD or arrows, hold Shift for faster movement, drag to orbit, E/tap near an exhibit, or choose Guide me. Resume and the fictional evidence exercise are available without navigating 3D. Map, restart, reduced motion and graphics quality are accessible. The Enlace demonstration uses a synthetic note; no external model or patient records or clinical decisions are involved.

## Design and architecture

Three.js, Rapier collision controller, original Blender models and modular authored scene-reference points. A collision-resolved walk cycle and obstruction-aware camera preserve avatar visibility. A depth silhouette locates the player if a small object remains in the way; it is not an unrestricted x-ray. Original detailed adult doctor rig and modeled hospital are editable (`assets/doctor-v4.blend`, `assets/hospital-v4.blend`, `assets/landscape-v5.blend`). The GLBs are bundled locally. `assets/build_hospital_v4.py`, `assets/build_landscape_v5.py`, and `assets/build_doctor_v4.py` reproduce the source meshes using Blender 4.3.x; see the look development notes for the ambient-occlusion bake and texture compression steps. V2 generators and assets remain on main for historical rollback. This is an art benchmark before the full modular department system; Native Mac mini M4 Pro browser testing verified about 60 FPS during the guided route at High quality; mobile and lower-tier device performance still await physical-device measurements.

Inspired by Bruno Simon's documented [2025 portfolio architecture](https://github.com/brunosimon/folio-2025), not copied source or asset art. See [the approved design and build plan](docs/The_Rounds_V3_Design_and_Build_Plan.md) for mapped source references and future acceptance gates. Third-party packages retain their own notices. No music included. The only external art asset is a CC0 environment light map; see [look development and attribution](docs/blue-hour-lookdev.md).
