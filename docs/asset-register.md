# Asset provenance and reuse

The project uses original authored geometry, scene design, branding and controls. The editable `.blend` files and procedural generators in `assets/` are retained for reproducibility. The original generated botanical, stone/brick/walnut, bark and window atlases are bundled locally; their runtime images are retained (generative prompts are not a deterministic rebuild method). No copied Bruno Simon art, screenshots of other sites as runtime layers, music or recordings are included.

| Resource | Provenance and use |
| --- | --- |
| Hospital, doctor, landscape, urban context | Original procedural Blender scripts and editable files; see [reproduction guide](reproduce.md). |
| Botanical atlas | Original generated image; source `assets/textures/foliage-atlas.png`, embedded compressed alpha WebP in landscape GLB. |
| Material/window/bark maps | Original generated reference textures, mapped to physical geometry, files under `public/environment/` retained. |
| Court irradiance | Original linear RGB field generated deterministically from exported geometry and practical fixtures, `assets/bake_court_lighting.py`. |
| Environment | [Modern Evening Street](https://polyhaven.com/a/modern_evening_street), Grzegorz Wronkowski, [Poly Haven CC0](https://polyhaven.com/license). The bundled HDRI is used only for light/reflections. |
| Third-party software | Three.js, Rapier, Vite, and their transitive dependencies. See package notices and respective upstream licenses; no new license is assigned by this repo. |
| Bruno Simon | [Public portfolio source](https://github.com/brunosimon/folio-2025), studied as a design and architectural reference; no source or art copied into the project. |
| Concept and native captures | Original project-specific aspirational concept, and actual rendered WebGL canvases; [visual archive](visual-archive.md) labels each. |

## Important reuse boundary

This public archive makes the methodology and implementation inspectable. No general project license has yet been selected; the current `package.json` identifies the project as UNLICENSED. Public repository access does not itself grant permission to redistribute or modify the original project assets outside GitHub's applicable terms. Consult the project owner regarding broader code and asset licensing; separately preserve all upstream and third-party notices. A future explicit project license should distinguish original code and original art from third-party assets. No license grant is implied by this document.

Before adding any motion data, capture, texture, artwork, or model, record its source URL, exact terms, authorship, allowed use and redistribution constraints; use original authored clips by default.

## B1/K1 modular additions

Original authored bluestone platform, bronze directory, lamp, bench and planter geometry are retained in `assets/b1-arrival.blend`, `assets/b1-directory.blend` and `assets/build_b1_arrival.py`. See [the B1 asset notes](../assets/b1-arrival-notes.md) for the exact regeneration commands, marker transforms, and unchanged reused directory mesh identity. The runtime map graphics and lettering are original; screenshot evidence uses this projects synthetic scene, not third-party art. No new outside asset or reuse license is introduced.

## B2.1 clinician asset

The fitted head and hand subset uses the explicitly CC0 [pinned MakeHuman MPFB core OBJ](https://raw.githubusercontent.com/makehumancommunity/mpfb2/30c159e4632ce72a6c0c6ec9650987cf432608cc/src/mpfb/data/3dobjs/base.obj), SHA256 `8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c`, reverified against the upstream asset license header. Original authored clothing, rig, packed textures and shoes remain project assets. See [B2.1 asset provenance and rebuild](../assets/rounds-staff-notes.md); no MPFB application source, real person likeness or 3D.sk assets included.

## Golden Entrance visual overlay

Original additive meshes, seeded slate textures and geometry-derived court light field use `assets/build_golden_entrance.py`, `assets/build_golden_surface.py`, `assets/bake_golden_court.py`, and the packed editable `assets/golden-entrance-details.blend`. See [asset provenance and reconstruction](../assets/golden-entrance-notes.md). No new third-party asset or reference pixels; eight embedded geometry GLBs.

## Authored clinician (Rocketbox)

The donor medical geometry, selected embedded texture maps and 80-joint rig derive from [Microsoft Rocketbox, pinned commit](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9). The original [MIT License notice](../assets/rocketbox/LICENSE.md), Copyright (c) 2020 Microsoft, was independently matched byte-for-byte with the pinned upstream notice. The [source manifest, modifications, and reproducible rebuild](../assets/rocketbox/README.md) record exact source checksums and adapted art; the prior CC0/custom face and groom are retained, with generic badge and no donor portrait. The original project assets are not otherwise relicensed. Benchmark scripts and actual render results are described in [local production workflow](local-art-pipeline.md). No proprietary/paid raw stock model, external runtime asset URI, or patient data.

## Campus completion room additions

Original teaching ward and ops/lab furniture, project plaques, and collision-compatible editable details use the documented [campus asset generation and provenance](../assets/campus-completion/README.md). The asset-specific Grab3D Hospital Bed light GLB and CC0 notice/manifest and ambientCG Fabric036 NormalGL are bundled under `assets/campus-completion/source/`, verified byte-for-byte against official upstream downloads; [source provenance and checksums](../assets/campus-completion/source-provenance.json) document both CC0 assets. The pinned Rocketbox MIT notice was reverified. No private patient records or private project source are used; fictional exhibits are local.

## D2 scanned exterior slate

Original derived RGBA data atlas from the [Poly Haven slate_floor](https://polyhaven.com/a/slate_floor) CC0 diffuse, OpenGL normal and roughness scans. All three official 2K files were independently re-fetched and exactly SHA-256/byte-count verified against [source download manifest](../assets/d2/slate-source-download-manifest.json), and [CC0 license](https://polyhaven.com/license) checked. [Atlas source/rebuild](../assets/d2/README.md) documents the six derived seam-free scan patches and channel semantics. Existing physical slab/grout geometry, prior foliage, and materials outside scoped D2 roles remain unchanged.

## Public edition derived model provenance

See [the authored conventional display asset register](../assets/public-art-provenance/README.md) for LOLIPOP oak CC BY 4.0 attribution, adaptations and the Poly Haven Vibrant Nordic chair CC0 source records. Only the three embedded runtime GLBs with exact checksums are retained in this public-safe iteration.
