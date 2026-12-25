# Playable doctor, original anatomical upgrade

New standalone asset public/models/playable-doctor.glb, for the hero and intro only. Existing doctor.glb (legacy consultant, nurse, receptionist), rounds-staff.glb and Golden world assets remain byte identical. Do not recolor the authored hero.

## Original asset and provenance
The original V5 white lab coat, teal scrubs, footwear, stethoscope, armature and woven normal image are retained and carefully tailored. Continuous head/neck and two anatomical hands are derived from the exact existing CC0 MPFB core subset, already pinned and licensed in assets/rounds-staff-notes.md. Official source license https://static.makehumancommunity.org/about/license.html and original OBJ https://raw.githubusercontent.com/makehumancommunity/mpfb2/30c159e4632ce72a6c0c6ec9650987cf432608cc/src/mpfb/data/3dobjs/base.obj (commit 30c159e4632ce72a6c0c6ec9650987cf432608cc, original SHA256 8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c). Existing extracted head/hand JSON SHA256 435aad942e91f6819272d4509f418b920ee597b97f9f227269556d4ca2e194b2. No real-person likeness, 3D.sk, third-party clothing, photos, AI generation or MPFB code. Core mesh portions only, original topology; no hidden full body. Distinct broader jaw/chin/nose/lower lip, flatter thicker brows, stronger eyelids, rich brown vertex skin tone, fitted anatomy, original pore normal, original irregular short compact curl surface with procedural ringlet normal and softer hairline. Skin roughness and groom portable glTF vertex color/normal maps. Retained long white coat carefully contours waist and sleeves, original sewn pockets/seams and teal scrub silhouette. Hands are anatomical meshes but single forearm weights, no finger bones or cloth simulation. This is stylized-realistic original art, not photoreal.

## Rebuild
With the exact existing baseline assets/doctor-v5.blend and assets/rounds-staff-anatomy.json in the project, run:
```
blender -b assets/doctor-v5.blend -t 4 --python assets/build_playable_doctor.py
node test-playable-doctor.mjs
node test-playable-doctor-motion.mjs
```
For isolated art validation set HERO_BASE=/absolute/path/to/approved/baseline for the first test; integrated test uses local original files. Generator writes only new playable-doctor.blend and playable-doctor.glb. Source blend is editable and packed; no external glTF URI. No new baseline dependencies.

## Actual model gate
GLB SHA256 32f81175624c730a227c39e59e22f6411957b13ade239318c5720e1b659d2c17, 1,768,420 bytes, 42,406 triangles, 18 skinned material meshes, 24,064 exported normalized vertex weights. Original hero 47,876 triangles, 17 meshes, 1,567,088 bytes. Exact 13 named original bones, parent/local/world positions/quaternions unchanged. Bounds x [-.390849512,.390639886], y [.008999691,2.093464613], z [-.200018279,.226720006]; legacy width .78450m, height 2.091891m. Existing scale and KCC envelope unchanged. Actual anatomically forward eyes from 370 sclera vertices [-.008330,0,.999965]. Exact 904 original shoe vertices and per-position skin weights (1 micrometre quantization test); sole probes unchanged, .009 floor, -.108 heel, +.224 toe relative ankle .135. No external glTF URI. Actual full existing locomotion regression retargeted to new GLB passes variable dt, 30/60/120 Hz, heading/contact, pivot, stop, teleport and reduced motion. Native UI, player/NPC identity and actual renderer performance gates are separate.

Source SHA256 3d2051a019af5215f8caed85f57a9f1942abe9e427f085d46eb41b8019dd3791. Editable .blend SHA256 f098219a97776e418f7842fc6c6b5301a288d71c4caa2fb567357adb55e113ca.
