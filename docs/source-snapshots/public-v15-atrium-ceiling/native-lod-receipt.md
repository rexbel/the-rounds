# The Rounds compact suspended ceiling: actual native candidate receipt
Date Dec 26 2026. Exact V14 public baseline 99a3211a42dec7d7ef3230cc6a43365b5468c543 and isolated compact candidate; no deployment.
- Source overlay SHA1517780a262d1805fca496b98779d4b96be112d41a9e52df56ce4fe4f45813ab
- Candidate compiled index-C6FfSHPR.js SHA5ab862d6d2946bb7a6f3adb9e159eb2a1666fb00ff6e54578deefbf55c5913f6
- Actual final donor GLB SHAeea2b6abb07f5f6817054c246b901f11da2947bd8f41a5dc82ebcf8728a3d133, 1,229,684B.
- 1,433 stored/8,598 rendered triangles, 2,385 vertices, 1 instanced draw, 6 exact source bay transforms. Source-baked 640px diffuse/normal/ORM maps (actual embedded PNG IHDR reads 640x640; older donor extras retained 768 note). Original roof/beam/glass/pendant/sign/lighting intact, only three incidental overlapping strip boxes/36 triangles retired atomically, z-17 original strip retained. No extra shadow or planar reflection layer. Original physical/camera routes untouched.
- Static output 265,533,454B, 253.23MiB. Full npm test and build PASS. Original prior asset bytes unchanged; new single compact source GLB.

## Native desktop matched actual Chromium/WebGL on Mac mini M4 Pro
Actual 1920x963 viewport, manual High, buffer2150x1078; same exact compiled candidate for healthy and donor-only 404 fixture. Each observation 90 rolling samples after start and on corresponding actual guided route.
| Scene | compact p95 draw ms | original 404 p95 draw ms | compact submit p95 ms | original submit p95 ms |
|---|---:|---:|---:|---:|
| 11m arrival | 33.3 | 33.3 | 11.2 | 12.0 |
| threshold | 17.6 | 33.3 | 10.8 | 14.2 |
| reception | 17.5 | not measured | 12.4 | not measured |
Render interval telemetry measures cadence, not GPU execution timing. Earlier original fallback measurements on prior high geometry candidate ranged ~17.3–17.6ms, while high geometry produced ~33.3ms. Current actual paired fallback itself measured33.3ms at arrival and threshold, so this pair shows no material regression, not a proof of universal 60fps or deterministic improvement. Compact threshold returned to prior ~17.6ms and source triangle count dropped 85%. No claim physical phone results.
Actual mount receipt healthy desktop and mobile `{"mounted":true,"triangles":8598,"instances":6,"draws":1,"retired":36}`, actual source donor-only 404 baseline `{"mounted":false,"triangles":0,"instances":0,"draws":0,"retired":0}`. Both actual guide entry; healthy desktop Guide→Atrium→Guide→Reception→Check in and view profile→Enlace stage PASS. Original 404 visibly intact old roof/strips. No late swap. Actual 11m, 6m, threshold and reception screenshot evidence emitted in browser tool: continuous warm cream ceiling, no earlier jagged beam cuts or clipped strip dashes, original pendants and signage unchanged; softened bevels/baked normal detail vs source high geometry only minor. No claim full concept fidelity. Prior screenshot export interruption respected; no portable screenshot retry. Artist's matched historical images separately provided.

## Native portrait actual 390x844 Mac emulation
Both healthy and real 404 baseline manual High, 390x844 buffer ratio1, mobileBudget=true, desktopEffects=false, shadowEnabled=false, reflectHigh=false, reflectWidth272, weather=false, halos=false. Actual both Guide→Atrium pass and visible finished ceiling / fallback original respectively.
| Scene | compact p95 draw ms | original 404 p95 draw ms | compact submit p95 ms | original submit p95 ms |
|---|---:|---:|---:|---:|
| 11m arrival | 50.0 | 50.0 | 11.6 | 11.9 |
| threshold | 50.0 | 49.3 | 12.3 | 11.5 |
90 rolling samples each. Observed no material mobile degradation in this pair; no claim actual iPhone, memory or performance outside tested setup.
Owned browser tab closed, viewport reset, both loopback servers stopped; GPU released.
