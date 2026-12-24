# Blue Hour landscape V5

V5 retains the original V4 procedural trunks, tapered branches, pots, flower stems, benches, bollards and all exact prop positions including the relocated benches. The chunky geometric leaf/flower surfaces are replaced by dense, varied-angle, folded alpha-cutout foliage surfaces. Each folded card is a real 3D mesh in the explorable scene, not a flat backdrop or camera-facing sprite. Layers of original leaf/twig sprays and flower heads sit around actual branch endings/stems, with subtle scale and fold variation. The original transparent botanical atlas was authored for this project using image generation and is retained as `public/environment/foliage-atlas.png`. No third-party botanical stock asset.

## Reproduce

From repository root with Blender 4.3:

```sh
blender -b -t 4 --python assets/build_landscape_v5.py
```

The generator creates `assets/landscape-v5.blend` (editable by asset zone/material), and exports `public/models/landscape.glb` (material batches). Original V4 source and editable .blend are untouched. The 1254 × 1254 RGBA source atlas is downscaled to 1024 × 1024 and embedded once in GLB. Runtime loader needs no external texture request.

Final glTF material JSON uses double-sided alpha MASK, cutoff .47, preserving depth-tested overlap. UVs select the four quadrants exactly, with a 4.5 px inset at 1024 px; all quadrant ranges were decoded directly from the final GLB. The three original bark materials retain their names and their tubes now carry physical longitudinal-repeat UVs so original runtime bark maps can be applied. Do not replace leaf alpha or texture on scene material load.

## Props/collision map

All old placement coordinates unchanged except already-approved bench relocation. Metres, +Y up and +Z toward viewer.

- Tree trunks: `[-5.7,1.85,7.2,.50,3.7,.50]` and `[6.4,1.85,7.2,.50,3.7,.50]`. Narrow trunk blockers only; leaf crowns are decorative and should not become impenetrable boxes. Crown tip now reaches approximately 6.05m.
- Benches (updated): `[-6.95,.53,4.3,2.30,1.06,.62]`, `[7.0,.53,4.3,2.30,1.06,.62]`.
- Bollards x = ±3.8, z = 2.2/6.6/10.8, each `[x,.45,z,.38,.90,.38]`.
- Exterior planters centers x,z: (-5.7,5.9), (5.7,5.9), (-10,8), (10,8), bowl diameter ~.94m. Interior planters: (-7.5,-2.6), (7.1,-2.4), (-4,-10), (1.9,-9.8), (-3.3,-16), (3.2,-16.7), bowl diameter ~.84m. Botanical leaf spray may extend beyond the stone base; use existing visual occlusion fallback and base collision rules.

## Validation

Runtime GLB 3,002,172 bytes (~2.86 MiB), 18 single-material mesh batches, 36,120 source verts and 50,556 triangles. Tree foliage 762 five-vertex cards per tree, 1,046 ornamental spray cards across ten planters, 224 hydrangea cards across all exterior planters. One embedded, decoded RGBA texture 1024 × 1024 (1,671,353 PNG bytes), all four alpha-tested material names verified, all four UV quadrant ranges precisely checked from actual binary accessors, and TEXCOORD_0 preserved on bark material meshes. Bounds x −10.71 to +10.63, y .025–6.054, z −17.436–10.99. Browser render, path collision, visual performance, and all-world camera composition remain integrated QA.
