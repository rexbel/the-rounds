# K1 native QA collector, test only
Use only in an isolated clean K1 checkout. Keep all instrumented files and test servers out of shipped builds. Actual run Mac mini M4 Pro native Chrome ANGLE Metal WebGL2, no Llama residency during QA. The probes fingerprint 17 exact clean files (including DirectoryFlow and revised arrival GLB). Do not overwrite existing work. 
## Native High + kiosk-first
```
python3 native-test/build-probes.py high
npx vite build --outDir qa-dist
cp native-test/clean-main.js main.js
python3 native-test/qa-server.py 18779
```
Open http://127.0.0.1:18779/?qa=1 and click Run GPU QA. The exact final K1 9108b129... test passed 40/40 including all 26 B1 checks plus physical intro target, planned no Guide negative, direct résumé/return focus before and after gameplay, repeated directory, route retained through nested résumé and actual WebGL context loss after normal gameplay. Intentional context loss uses WEBGL_lose_context only in the isolated tab. All four primary routes 60.1/60/60/60 renderer submissions/s, p95 19.3/18.9/19.0/18.9ms; one opaque modal draw during 1.8s; no console errors. Return cadence is not GPU utilization nor composited presentation FPS. Native UI separately verified actual coordinates desktop and responsive 390×844/390×568/667×375; landscape directory scroll reaches résumé. Physical phone not tested.
## Actual anatomy gate
```
python3 native-test/build-probes.py trace
npx vite build --outDir facing-dist
cp native-test/clean-main.js main.js
python3 native-test/trace-server.py 18780
```
Open http://127.0.0.1:18780/?facingqa=1. Click actual Begin rounds. Wait for Anatomy trace complete. Actual native 6,996 simulated-clock samples, 17 clean source hashes, world position and actual deformed torso/eyes/toes/heel vectors. Diagnostic camera is intentionally not normal gameplay camera; actual silent canvas recording. Separate independent scorer must pass all actors and negative controls.
## Native required hold / failure
`npm run build` clean, then `python3 native-test/fault-server.py 18781`; open http://127.0.0.1:18781/. Actual hospital GLB delayed 15s then deliberate 503. While 86%, Start disabled, kiosk planned directory and nested résumé work. After explicit failure, fallback directory and résumé remain accessible. No real asset changed.
## Early actual context loss and late success
From High probe build above, run `python3 native-test/fault-server.py 18782 qa-dist late-success`; open http://127.0.0.1:18782/?faultloss=1. This intentionally invokes WebGL loss ~1.5s into actual preparation while hospital is held. Required hospital returns real HTTP 200 after 15s. Wait beyond eventual HTTP success; assert no Ready state, Begin disabled, fallback message preserved, directory remains planned (no Guide), nested résumé and direct Enlace work. Actual server log on final run initial request 17:03:12 ET and hospital response 17:03:28 ET, and visible UI retained 3D unavailable disabled Start. No app production or browser security setting changes; fault test uses only the isolated application's own context.
## Notes
Screenshots in results are actual renderer canvas, not composited DOM captures. Actual DOM screenshots inspected in browser; do not mislabel canvas images as full UI. Limitations: mobile simulated on desktop Chrome not real iPhone; after deliberate post-start context loss, fallback motion label can reflect the earlier entry preference although actual motion was off and fallback starts disabled; known nonblocking polish. Stop only own localhost servers, close only own tabs, reset temporary viewport override, restore exact clean main.
