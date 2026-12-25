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
