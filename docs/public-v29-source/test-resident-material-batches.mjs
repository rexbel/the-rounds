import assert from 'node:assert/strict';
import * as T from 'three';
import { prepareMaterialBatches } from './resident-material-batches.mjs';

const source = new T.BoxGeometry(1, 1, 1);
const before = source.attributes.position.array.slice();
const bark = new T.MeshStandardMaterial(), foliage = new T.MeshStandardMaterial();
let borrowedDisposals = 0;
bark.addEventListener('dispose', () => borrowedDisposals++);
const items = [
  {geometry: source, material: bark, transform: new T.Matrix4()},
  {geometry: source, material: bark, transform: new T.Matrix4().makeTranslation(3, 0, 0)},
  {geometry: source, material: foliage, transform: new T.Matrix4().makeTranslation(0, 2, 0)}
];
const result = prepareMaterialBatches(items);
assert(result.ok);
assert.equal(result.draws, 2);
assert.equal(result.triangles, 36);
assert.equal(result.meshes[0].material, bark);
assert.equal(result.meshes[0].geometry.boundingBox.max.x, 3.5);
assert.deepEqual(source.attributes.position.array, before);
assert.equal(prepareMaterialBatches(items, {maxTriangles: 12}).ok, false);
assert.equal(prepareMaterialBatches([{...items[0], geometry: new T.BufferGeometry()}]).ok, false);
result.dispose(); result.dispose();
assert.equal(borrowedDisposals, 0);
source.dispose(); bark.dispose(); foliage.dispose();
console.log('PASS: shared material batching, transformed bounds, source immutability, budget/fallback and borrowed ownership');
