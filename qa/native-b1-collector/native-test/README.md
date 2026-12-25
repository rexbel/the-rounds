# Native Phase B1 QA collector
 
All code here is test only. Do not bundle/deploy probes. Copy native-test/ into an isolated clean Phase B1 checkout (never user working tree or production). Install same locked dependencies. Stop any live local inference before GPU tests; test only your new browser tab. Probe generator requires exact draw-hook signatures and hashes all 16 required clean runtime/model paths before writing temporary instrumentation.
 
## Native High
Run:
```
python3 native-test/build-probes.py high
npx vite build --outDir qa-dist
cp native-test/clean-main.js main.js
python3 native-test/qa-server.py 18776
```
Open http://127.0.0.1:18776/?qa=1 on actual native target GPU. Click Run GPU QA; it checks direct résumé/case, truthful progress, focus, reduced Start, physical kiosk real key input, actual shared map, M/focus, Guide pause/resume, and all prior A3 13 workflow tests. Captures original canvas screenshots and JSON report at native-test/results. No telemetry during High measurement other than renderer.render submission cadence. On final M4 Pro 26 checks passed, four primary routes 60.0 renderer draws/s; p95 19.4/18.9/18.7/19.0ms.
 
## Actual live skill gate
Run:
```
python3 native-test/build-probes.py trace
npx vite build --outDir facing-dist
cp native-test/clean-main.js main.js
python3 native-test/trace-server.py 18777
```
Open http://127.0.0.1:18777/?facingqa=1. Explicitly use actual Begin rounds button; never auto-start released app. Wait for Anatomy trace complete; 39 simulation seconds, actor world position, true skinned chest/eye/heel/toe forward vectors, simulation t, wallT, simDt, rootEuler, actor and scenario. Exact source/model hashes included. Canvas-only silent WebM records actual engine rendering; diagnostic camera only (not gameplay normal framing). 7,002 native records final, no console errors. Independent scorer, not FPS alone, must establish correct actual forward travel.
 
## Required asset failure/hold
Build clean uninstrumented `npm run build`. Run `python3 native-test/fault-server.py 18778`. Open http://127.0.0.1:18778/ (actual required hospital file held for 15s, then returns intentional local 503). While pending, progress is 86% with Begin disabled and View résumé still opens/returns focus. After failure, exact fallback message and Begin disabled, Explore case opens actual synthetic evidence dialog. Do not overwrite assets; fault is server-only. No external requests.
 
## Responsive verification
In a separate own browser tab use documented viewport override 390×844; inspect entire entry, title, CTA, direct links, then use actual Enter with focus on document to begin. Open Map, inspect list/route/controls, close and check focus. Reset viewport override and close only own tabs. No physical phone equivalence claimed.
 
Stop only your own localhost servers and restore clean main even if a test fails. Verify original source hashes from source-hashes.json; never package temporary main.js, capture probes, raw telemetry, or test server into public build.
