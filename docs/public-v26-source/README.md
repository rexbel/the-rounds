# Reusable prop-grounding pattern

See [public V26 release rationale, verification and native captures](../public-v26-bike-grounding.md). The project applied the following source pattern (generic excerpt adapted to omit exact campus positions and source selectors). Before using it, certify complete prop component roles, material references, source counts, and final world-space parking envelope/contact points. Do not edit an arbitrary merged geometry subset without preflight.

```js
// Transform a world-space translation into a mesh-local vector.
// Do not apply matrix translation to a displacement vector.
const inverseLinear = new T.Matrix3().setFromMatrix4(mesh.matrixWorld.clone().invert());
const localLift = new T.Vector3(0, surfaceY - measuredTireBottomY, 0)
  .applyMatrix3(inverseLinear);

// For each preflighted selected vertex (original coordinates captured once):
positionAttribute.setXYZ(index, x + localDelta.x, y + localDelta.y, z + localDelta.z);
// Version and source bounds are vital for existing visibility broadphase.
positionAttribute.needsUpdate = true;
geometry.computeBoundingBox();
geometry.computeBoundingSphere();

// If rollback is required, restore original x/y/z and recompute both bounds.
```

The production transaction keeps original vertex snapshots and material color/roughness/metalness, preflights exact roles and source material reference uniqueness, then applies or rolls back all together. A distinct muted painted-metal material made the two otherwise dark frames legible while preserving tyres/rims/rack. This is a reusable method, not a drop-in copy of the separate hosted application's source.
