# Blue Hour Landscape V4

Original authored procedural sculptural vegetation and streetscape geometry. Two irregular leafy mature trees with true branching/tapering bark, four cream hydrangea planters with individual geometry petals atop rounded stone bowls, six leafy interior stone planters, two curved cast iron and timber benches, and six warm emissive bollards. No imported model, no photograph or image source, no billboard cards, and no external texture files.

## Regenerate

From repository root with Blender 4.3:

```sh
blender -b -t 4 --python assets/build_landscape_v4.py
```

The generator saves `assets/landscape-v4.blend` first with separate named props/zone + material mesh groups, then merges by material for runtime export to `public/models/landscape.glb`. Load with Three.js GLTFLoader. Preserve double-sided leaf/flower materials and bollard lens emissive values. No extra loaders needed. Use soft ground glow decals optionally; emissive surfaces alone do not illuminate the ground in WebGL. Do not enable expensive shadow updates on all foliage without benchmarking.

## Placement and blocker contract

Metres, export Y-up, positive Z toward viewer. Centerline x ±2.5 clear; existing hospital footprint and door path unchanged.

Opaque approximate blocker boxes below are `[x,y,z,width,height,depth]`. Trees use narrow trunk blockers only; crown leaves are not solid walls. Decorative leaf spread may extend beyond the planter base and should use existing silhouette fallback. Avoid adding enormous crown collider boxes.

- Main trunks west/east: `[-5.7,1.85,7.2,.50,3.7,.50]` and `[6.4,1.85,7.2,.50,3.7,.50]`.
- Benches: `[-6.95,.53,4.3,2.30,1.06,.62]`, `[7.0,.53,4.3,2.30,1.06,.62]`.
- Bollards: x = ±3.8, z = 2.2/6.6/10.8, each `[x,.45,z,.38,.90,.38]`.
- Exterior rounded stone planter centers x,z: (-5.7,5.9), (5.7,5.9), (-10,8), (10,8). Bowl diameter ~.94 m, base occupies existing planter collision. Max bowl height .64 m. Cream flower heads and ornamental leaves extend above base.
- Interior planter centers x,z: (-7.5,-2.6), (7.1,-2.4), (-4,-10), (1.9,-9.8), (-3.3,-16), (3.2,-16.7). Bowl diameter ~.84, height .56 m; use existing planter collision. Tall waxy greenery extends above base.
- Trunk crown radius approximately 2.1–2.2 m; canopy rises to approximately 5.86 m. Crown leaves not used as walking collider.

## Validation

Runtime asset 1,985,216 bytes (1.89 MiB), 29 material-batched meshes, 63,344 source vertices after batching and 73,352 triangles, all actual surfaces. Bounds x −10.53 to +10.57, y .025 to 5.864, z −17.303 to 10.99. GLB JSON inspection confirmed no referenced images/textures, all leaf and flower materials double-sided, and bollard warm lens emissive. Inspected Blender Workbench scene, tree, and flower close-ups; corrected initial sparse flower cores and reduced foliage tessellation to hit the budget. The props are game-stylized, not photoreal scans. Runtime camera composition, collision, lighting and frame rate remain integrated scene tests.
