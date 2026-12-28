import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Generic asset-free example of the V29 resident-material batching pattern.
// A caller must certify the source art, material compatibility and placement
// envelope before invoking this. Materials and their textures remain borrowed.
export function prepareMaterialBatches(items, {maxTriangles = 21000, maxBytes = 3 * 1024 * 1024} = {}) {
  const parts = [], batches = [], groups = new Map();
  try {
    for (const {geometry, material, transform} of items) {
      if (!material?.isMeshStandardMaterial || !geometry?.index || !transform?.isMatrix4)
        throw Error('Invalid source role');
      const copy = new T.BufferGeometry();
      parts.push(copy);
      for (const key of ['position', 'normal', 'uv']) {
        const attr = geometry.getAttribute(key);
        if (!attr || attr.isInterleavedBufferAttribute) throw Error('Incompatible vertex layout');
        copy.setAttribute(key, attr.clone());
      }
      copy.setIndex(geometry.index.clone());
      copy.applyMatrix4(transform);
      if (!groups.has(material)) groups.set(material, []);
      groups.get(material).push(copy);
    }
    let triangles = 0, bytes = 0;
    for (const [material, pieces] of groups) {
      const geometry = mergeGeometries(pieces);
      if (!geometry) throw Error('Could not merge source geometry');
      const mesh = new T.Mesh(geometry, material);
      batches.push(mesh);
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      triangles += geometry.index.count / 3;
      bytes += geometry.index.array.byteLength +
        Object.values(geometry.attributes).reduce((n, a) => n + a.array.byteLength, 0);
      if (triangles > maxTriangles || bytes > maxBytes) throw Error('Batch budget exceeded');
    }
    let disposed = false;
    return {ok: true, meshes: batches, triangles, bytes, draws: batches.length,
      dispose() {
        if (disposed) return;
        disposed = true;
        for (const mesh of batches) {
          mesh.removeFromParent();
          mesh.geometry.dispose(); // Never dispose borrowed materials/textures.
        }
      }};
  } catch (err) {
    for (const mesh of batches) mesh.geometry.dispose();
    return {ok: false, reason: String(err.message)};
  } finally {
    for (const piece of parts) piece.dispose();
  }
}
