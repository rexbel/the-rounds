# Archive-only Blender filepath privacy and semantic evidence

The exact privately reviewed editable Rocketbox Blender asset had 51 absolute machine-path references in its packed-image paths and weak library links. A historical compressed landscape asset also contained one temporary workspace path. Only these metadata path prefixes are replaced with equal-length neutral archive placeholders; the landscape container was recompressed. No meshes, rig values, packed image bytes, runtime GLBs or runtime source files were changed. The original accepted source package and private files are preserved. No previously published Git ref was altered.

Both original and redacted copies were opened separately in native Blender 4.5 LTS with auto-execution disabled and no rendering. The output from `inspect.py` compared byte-for-byte across each pair: SHA256 of each complete mesh's vertex coordinates, edge endpoints and polygon vertex indices; armature bone names, parenting and bind matrices; image sizes and every packed-image byte hash. Rocketbox retained 24 editable meshes, 11,019 vertices, 13,373 polygons, 80 bones, and nine packed images. Landscape retained 102 meshes, 36,120 vertices, 28,258 polygons and one packed image. Before/after GLB export split-vertex counts remain the verified model test results, separate from editable Blender mesh counts. No geometry or packed-texture alteration.

| File | Exact private input SHA256 | Public archive SHA256 |
|---|---|---|
| `assets/playable-doctor-rocketbox.blend` | `895b4794798e3be64f98a8f65684109268eccc4c8c514ed1c0ca6a5780a8b621` | `2df6002a442ed622a7f1a0f8a02ff15500247b68cb189479cbcf3dbd69430fe8` |
| `assets/landscape-v5.blend` | `417f6c78b41c3a708041f1c0d74ac6665f717d74937e596fab773e2cb286193e` | `ce5dc2fcab3afc223133167e00a093fb3cf31c3fd87902c74905ffe950198e4e` |

The included semantic JSONs equal the verified original files' semantic outputs; they disclose no paths. To reproduce from repository root (with Blender 4.5 LTS):

```sh
blender --factory-startup --disable-autoexec --background assets/playable-doctor-rocketbox.blend --python qa/archive-blender-verification/inspect.py | sed -n 's/^ARCHIVE_SEMANTIC //p' > /tmp/rocketbox-semantic.json
cmp /tmp/rocketbox-semantic.json qa/archive-blender-verification/rocketbox-semantic.json
blender --factory-startup --disable-autoexec --background assets/landscape-v5.blend --python qa/archive-blender-verification/inspect.py | sed -n 's/^ARCHIVE_SEMANTIC //p' > /tmp/landscape-semantic.json
cmp /tmp/landscape-semantic.json qa/archive-blender-verification/landscape-semantic.json
```

Exact accepted runtime SHA256 values are undisturbed, including `main.js` `98b20dcd37579179897e3ccd8c0816b83cf144072575b23f0357d35e0800f0ac`, `rocketbox-motion.js` `d6e4a2ae053feb622d9fb89ceb78008199dbdc3259d16f987f9cc2279621c98b`, `rocketbox-hero.js` `1bd81284ed410912e270ed9c1f97df18a37f36aa54d514281d44970484e2b47a`, `public/models/playable-doctor-rocketbox.glb` `5849f5c3fc1f06c3104792d777eb2173f4c426729298cd71952699ba55957b0e`. All 19 editable Blender files were also checked for residual machine paths, including decompressed `.blend` files.

The four actual Blender benchmark PNGs also carried a path in a single ancillary `tEXt` chunk. The archive removes only that chunk; all image `IDAT` bytes and every other PNG chunk remain identical. Benchmark timings, pixels, and render outputs are unchanged.

## Campus completion archive

The public Phase C source snapshot preserves the previously verified neutral metadata of Rocketbox, landscape and four benchmark PNGs byte-for-byte. The two new uncompressed editable Blender files contained two and one personal filepath prefix references respectively; only those equal-length metadata prefixes were neutralized. The private originals are retained. Original and archived files each opened successfully in native Blender with auto-execution disabled; using the same `inspect.py` geometry, rig and packed-image verification, their semantic JSON outputs matched byte-for-byte. Teaching ward: 27 editable meshes, 18,470 vertices, 18,409 polygons, five packed images, no armatures. Ops/lab: 80 editable meshes, 7,781 vertices, 7,637 polygons, no packed images or armatures. Runtime source and GLB hashes are unchanged.

| File | Exact private input SHA256 | Public archive SHA256 |
|---|---|---|
| `assets/teaching-ward-details.blend` | `9347f84cc969c5c04bd9bb345c0ba4a9ef6662ef54e0cb576b2a7ad0a17ec716` | `7c94ccbfd79981e59275970f7cdaf3b94b72315d4db20e3074dc93fb188d3c53` |
| `assets/ops-lab-details.blend` | `7301310e0f9cdca26b60b1ad4780c53b32c3595a1fecd7008f7f6bfe7caee374` | `cc9c713f10bd548f040ac845c8326a110daabaa9395ce8b13aeea2e01b91fb59` |

```sh
blender --factory-startup --disable-autoexec --background assets/teaching-ward-details.blend --python qa/archive-blender-verification/inspect.py | sed -n 's/^ARCHIVE_SEMANTIC //p' > /tmp/campus-teaching-ward-semantic.json
cmp /tmp/campus-teaching-ward-semantic.json qa/archive-blender-verification/campus-teaching-ward-semantic.json
blender --factory-startup --disable-autoexec --background assets/ops-lab-details.blend --python qa/archive-blender-verification/inspect.py | sed -n 's/^ARCHIVE_SEMANTIC //p' > /tmp/campus-ops-lab-semantic.json
cmp /tmp/campus-ops-lab-semantic.json qa/archive-blender-verification/campus-ops-lab-semantic.json
```

The Grab3D bed asset-specific CC0 license and manifest, exact 788,864-byte source GLB, and ambientCG Fabric036 NormalGL were independently compared byte-for-byte to official downloaded files. The ambientCG official license page confirms CC0 1.0. Rocketbox's pinned MIT notice also matches byte-for-byte. See the [campus provenance manifest](../../assets/campus-completion/source-provenance.json). No private project repository source or personal health data is included.
