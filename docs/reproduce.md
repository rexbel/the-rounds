# Reproduce the verified Blue Hour checkpoint

> **Historical Blue Hour checkpoint:** This document records the earlier V3 source and validation. For the current default-branch campus, follow the [README](../README.md) and [campus completion evidence](campus-completion.md).

## 1. Run without Blender

The release source snapshot is `ee7226224a5a51fbb7e68c85780605f4b16559e0`; documentation may be updated independently. For this exact runtime use:

```sh
git clone https://github.com/rexbel/the-rounds.git
cd the-rounds
git checkout ee7226224a5a51fbb7e68c85780605f4b16559e0
npm ci
npm run test
npm run build
npm run dev
```

No API keys are necessary. Serve the generated `dist/` folder with a static web server; the app should be served over HTTP rather than opened as a file. Use the root of the served site for the model paths. The actual device benchmark used native Chrome, desktop High quality.

Verified development tools: Node v24.24.0, npm 11.21.3, Vite 7.3.8 resolved by the committed lockfile. Vite's resolved package specifies Node ^20.19.0 or >=22.12.0. Three.js and Rapier versions are defined in `package.json` and pinned through the lockfile.

## 2. Inspect or rebuild original meshes

Use Blender 4.3.2 (the verified authoring version), Python embedded in Blender, and ImageMagick 7.1.1-43 for foliage compression. Start from a clean working branch; this regeneration intentionally replaces runtime assets. Do not overwrite a working release.

| Asset | Editable source | Generator |
|---|---|---|
| Hospital V5 | `assets/hospital-v5.blend` | `assets/build_hospital_v5.py` |
| Doctor V4 | `assets/doctor-v4.blend` | `assets/build_doctor_v4.py` |
| Landscape V5 | `assets/landscape-v5.blend` | `assets/build_landscape_v5.py` |
| Urban context V5 | `assets/urban-context-v5.blend` | `assets/build_urban_context_v2.py` |

```sh
blender -b -t 6 --python assets/build_hospital_v5.py
blender -b -t 5 --python assets/build_urban_context_v2.py
blender -b -t 6 --python assets/build_doctor_v4.py
blender -b -t 5 --python assets/build_landscape_v5.py

# The bake writes candidates, so inspect them before replacing runtime models.
blender -b -t 6 --python assets/bake_static_ao.py
mv public/models/hospital.ao.glb public/models/hospital.glb
mv public/models/landscape.ao.glb public/models/landscape.glb
python3 assets/optimize_foliage_glb.py

# Rebuild the lighting field from the exported architecture/landscape.
blender -b -t 5 --python assets/bake_court_lighting.py

npm run test
npm run build
```

**Note:** the current released landscape asset was retained from its prior verified bake while the V5 hospital was regenerated and rebaked. A clean full regeneration is the best starting point for modifying the scene, not a guarantee of byte-for-byte identical GLBs. Blender exporter versions, vertex ordering, and prior baked context can change bytes. The committed assets reproduce the checked release without regeneration. Original generated atlas files are included; image-generation prompt history is not a reproducible deterministic training procedure.

## 3. Runtime asset fingerprints at the release checkpoint

These SHA-256 values are for the committed files, not a claim that re-exporting reproduces them byte-for-byte.

```text
d6eb041de770120a6d8d8ae728e5af19ca78ede0eeee18d53fba3d6c4c67330e  public/models/doctor.glb
aadf69fde99d428c66371870b4eb69792d4adb924a65bcd4ae234f44a5d96402  public/models/hospital.glb
cca36cc22a08c5ea8a201e2d85d4f7299ead23f6d55b97863055a9808e2569eb  public/models/landscape.glb
b4369da697e087b4d72fad481905f8a57f57b38a45ae3191be0585b5cef9b6d4  public/models/urban-context.glb
db98bdacbbfab782d8f36a5c99b4cb1969262b1530a369acd2d3827683a11310  public/environment/court-irradiance.png
c7557af2559132b2d8eb07cbca2c0cca087b0fa15b0ae36b568051cbcec29dae  public/environment/material-atlas.webp
60a94c41cb1488c7c33c6f65994b31609af95b3f58a857b766a46653fc346270  public/environment/modern_evening_street_1k.hdr
c941f78ee8f7fb153686e5d60e6e3fa0ac4a68b6e01d8d91bb2b5d1da52ef955  public/environment/tree-bark.webp
aa6871940a038832de1b1694ef6ad6e4a0dca9d920535a0f8cefbc9ed6fc554e  public/environment/window-atlas.webp
```

## 4. Validation checklist

- Run deterministic checks on authored reference markers, skinned bones, mesh/texture sizes, route and camera.
- In an actual hardware browser run the arrival, reception and evidence steps and verify both evidence choices and human review, direct Resume, manual orbit and reduced motion.
- Record device, browser renderer, viewport, quality tier, actual render submission cadence, p95 and known limitations.
- Retain the tested commit and screenshot. Do not publish a new release when gameplay or performance regresses. See [verification](verification.md).
