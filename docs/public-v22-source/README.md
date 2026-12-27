# V22 room loading source snapshot

Selected exact public source, for reproducing the mechanism and tests when you have authorized original GLBs and matching full public host source. The original-art repository root is not the exact hosted build. Do not count an omitted or fallback model as an exact successful test.

## Offline encoder

Use Node 22+ and install pinned development packages in an isolated scratch workspace (no changes to production dependencies): `npm install --no-save meshoptimizer@1.0.0 three@0.183.2`. The encoder package integrity is sha512-xsmHsLUFiImOMBwFUqXLqYniaA5rJPZYhgJvyuBsk3cfMWJi8S3BPLkvU2KvYciAV3dwrON20GiiwQJ9eTO/uA==. Copy `encode-exact-views.mjs` into that workspace and run `node encode-exact-views.mjs ORIGINAL.glb COMPRESSED.glb`. Require the exact input digest and exact output digest from [the receipt](encoding-receipts.json); the script verifies every reconstructed buffer view, material/node hierarchy and embedded image byte. Do not redistribute source assets without their applicable rights.

## Runtime integration

Use `prepareRoomMeshopt` on actual mobile room requests only. The profile loader maps normal source URL to original mobile B1; explicit compressed URL remains untouched. Both gameplay and cinematic lease call sites pass the existing mobile flag; the tracked loader binds the underlying decoder setter. Keep shared deadline and abort behavior, and gate no pruned/mobile old roof URL requests. The exact main.js is intentionally not archived to avoid exposing unrelated in-world hidden routes. New source files retain published public runtime asset names (some legacy names contain “private” despite being already served by the approved public edition). They do not refer to the owner's private site.

The production package test manifest is included as reference. With exact complete site source and authorized model files: npm ci; npm test; npm run build. The exact tests are a subset, not a standalone runnable application. All 905 decoded views and 723,349 model triangles were checked against exact originals. [Release narrative](../public-v22-room-loading.md).

MIT decoder notice in `public/licenses/meshoptimizer.txt`. Existing model credits and rights unchanged. No runtime dependency or new outbound service.
