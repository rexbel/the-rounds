# Blue Hour — concept fidelity pass

December 24, 2026. Goal: bring the real-time playable world closer to the approved Blue Hour art direction rather than add departments. Keep the V3 interaction contracts, V2 rollback and private player preview.

## Original 3D art changes
- Curved extruded patinated bronze marquee; individually modeled and positioned brass letters follow its contour, with recessed practical fixtures, carved limestone jambs, and double height glass clerestory. The doors remain animated runtime meshes. Regraded warm brick facade, feature-wall walnut fluting, lit ceiling rings, a left-side drop-off bay with a modeled taxicab, staggered wet stone pavers and curved brass/teal route inlay. All geometry original, with brick, limestone, slate and lit window atlases mapped onto physical surfaces; editable authoring file `assets/hospital-v4.blend`, reproducible generator `assets/build_hospital_v4.py`.
- Separate landscaping GLB: original branched trees with layered, alpha-tested botanical cards from an original generated atlas, cream hydrangea clusters, stone bowls, benches, and warm bollards. See `assets/landscape-v5-notes.md` for the exact collision boxes and Blender build. No concept image projected into the world.
- Closer exterior camera, original occlusion solver and silhouette retained; updated blocker proxies correspond to actual props. Camera projection and combined exported architecture/landscape sightline tests expanded to cover new objects.
- Scene shading and lighting retain a lower quality option. The only external art asset is the environment HDRI below; all models, custom texture patterns, graphics and controls are original.

## Environment asset credit
- [Modern Evening Street](https://polyhaven.com/a/modern_evening_street), Grzegorz Wronkowski, hosted by Poly Haven, [CC0](https://polyhaven.com/license). Official API [files/modern_evening_street](https://api.polyhaven.com/files/modern_evening_street) provided `modern_evening_street_1k.hdr` (1,651,202 bytes, MD5 89a5d4dae860c97e465ca8582ed73737), downloaded unchanged. Used as an environment/reflection light source, not a flat scene background. The project geometry is not from the photograph.
- Bruno Simon: architectural reference patterns listed in `The_Rounds_V3_Design_and_Build_Plan.md`; no copied art, code or sound.

## Look development and regeneration
- The tailored V4 doctor has a skinned adult-proportion rig, cloth detail, a split coat, stethoscope, ID badge and shoes. Editable source is `assets/doctor-v4.blend`.
- Original generated material, interior window, bark and botanical atlases are bundled locally. The botanical authoring atlas is preserved with the Blender source; the runtime GLB uses an embedded compressed alpha WebP.
- Contact shadowing is baked onto static architecture and landscaping vertices. Physically based materials use the CC0 environment light map; cached low-resolution planar pavement reflections and warm practical fixtures add depth. The app can reduce rendering quality when a device struggles, and maps load after the base scene.
- Regenerate the source models with Blender 4.3.x in this order: `assets/build_hospital_v4.py`, `assets/build_landscape_v5.py`, `assets/build_doctor_v4.py`. Run `assets/bake_static_ao.py` through Blender, inspect both `.ao.glb` outputs, then replace the corresponding runtime hospital and landscape GLBs. Run `python assets/optimize_foliage_glb.py` (ImageMagick required) before building. The supplied GLBs already include these steps.
- Three runtime GLBs total about 8.7 MiB before web compression; browser device performance should be measured rather than inferred from asset size.

## Acceptance status
3,888 camera combinations and 1,296 combined exported geometry rays include the updated exterior. No structural blocking in those sampled views. Existing physics route, Enlace evidence handling and direct Resume access remain required. Browser QA completed the guided route through the care wing, rejected an invented extraction, accepted an exact source quote, and recorded fictional human review. The full campus expansion and physical-device frame-rate measurements are later work. The composition matches the central doctor, curved hospital entry, warm glazing, landscaped court, wet paving and minimal interface of the concept; photographic realism is still different and no objective percentage match is asserted. The art image remains aspirational; the delivered artifact is interactive WebGL, not an offline photorealistic render.
