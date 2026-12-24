# Phase B1 Night Shift
Original staged arrival and physical wayfinding design based on systems research (not copied assets) of Bruno Simon folio-2025 MIT, pinned 70764a9. Entry is a separate lightweight 3D scene using the same WebGL renderer, original vignette assets and avatar clone; actual world preparation counts seven settled required/optional preparation checks, reaches 100 only after collision world/actors ready, never uses a timed fake loader. Resume, case and reduced-motion remain available without entering. Begin rounds switches directly to unchanged gameplay spawn and clears input; nonblocking .26s fade, no compulsory cinematic, reduced motion is an immediate cut.
 
Map geometry derives from interiorRooms and buildGuideRoute with verified arrival/door/reception/Enlace positions; ward is contextual exploration only. World directory uses artist contract: center [-3.4,.08,8.25], 1.2 x 1.8 x .46 meter proxy, map face .96x.80 at local [0,1.25,.203]. Same geometry and landmarks used on the physical CanvasTexture, all DOM map views and live position/heading/guide route. Directory prompt only on camera-visible front side with player/camera LOS, range 1.8m enter/2.1m leave, and shared E/tap handler. Top Map/M, directory and close share accessible map and focus restoration; direct profile and case stay accessible.
 
Tests: run all existing suites + `node test-b1.mjs` (add to package test script without dropping root's newer QA:motion). Actual Rapier route includes spawn → front of directory → safe east egress → normal path. 1,728 nearby camera samples, explicit hidden-behind blocker and rear/offscreen rejection, genuine entry state and duplicate progress. Native QA probes must explicitly Begin rounds before traces and prior gameplay suite; update their draw-hook signatures fail closed, do not auto-start shipped runtime. Exact A3 clone facing and gait unchanged. Native performance and final asset validation pending integration.

## Verified B1 candidate
Actual 1.48 MB / 37,980 triangle combined original authored GLB assets, 121 map-face/81 spawn rays clear. Independent B1 mutation controls run in the mandatory motion gate, including seven resource IDs, false readiness, missing/swapped map labels, 20 position/direction combinations, visible-front LOS and obstruction mutation, and actual KCC contact/recovery from all four kiosk sides. 1,728 new camera sweeps pass (min 3.521m), all previous A3 suites and inversion negative control pass. 
Exact native source identity includes 16 files, including entry/map/HUD/guide/camera/assets. `npm run qa:live` passes on 7,002 actual skinned torso/eye/toe/heel samples with simulation time, wall time and dt, player 15.22m / rounds 13.42m / consultant 6.43m, zero backward travel and 100% measured travel within 45°. Native High full browser test passed 26 checks including A3 evidence/ward/Resume/reduced/opaque modal and B1 entry, actual directory walk, accessible map and paused Guide. Four guided route segments at 60.0 renderer submissions/s (p95 19.4/18.9/18.7/19.0ms), M4 Pro ANGLE Metal 2150×1078 canvas. 390×844 responsive override inspected visually in the actual native browser; physical phone not benchmarked. Actual visual scene still stylized and B2/B3 model/art refinements are separate. No changes to stable A3.

Fault injection on actual native build: held hospital GLB for 15 seconds and intentionally returned HTTP 503. At held state resource progress 86%, Begin disabled, direct résumé opened and focus restored. After 503, explicit fallback message, Start disabled, direct synthetic Enlace case remained usable. Reusable local-only capture/high/fault server and instructions retained under qa/native-b1-collector. The live browser gate verified exact clean build hashes; collector is not shipped in dist. User review still required before any stable release.

### Visual archive

![Actual native arrival canvas](screenshots/phase-b1-entry-ready.png)

![Actual native physical directory](screenshots/phase-b1-high-directory.webp)

![Original Blender asset review](screenshots/The_Rounds_B1_Actual_Asset_Review.png)

Canvas stills intentionally omit the DOM controls, and the Blender contact sheet is a model review not a gameplay render. Normal entry/map controls and mobile viewport inspected on native browser in separate visual checks.
