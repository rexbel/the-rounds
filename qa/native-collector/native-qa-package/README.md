# Native browser motion and performance QA (development only)
The shipped app must never include these probes. Work in a new isolated source copy, with permission for the local GPU. The two probes run sequentially, not simultaneously; close only your own local QA tab after each. No external endpoints: capture uses localhost POST, no microphone, no desktop capture and no private browser material.
 
## Reproduce original A3 validated evidence
`python3 prepare.py CLEAN_SOURCE NEW_WORKSPACE --name candidate --mode original-trace`
In NEW_WORKSPACE/candidate: `npm ci && npx vite build --outDir facing-dist`.
From NEW_WORKSPACE: `python3 trace-server.py candidate 18774`.
Open http://127.0.0.1:18774/?facingqa=1 in native Chrome/WebGL and leave it active until “Anatomy trace complete”. It writes results/candidate-motion-telemetry.json and candidate-motion.webm. Source hashes identify the clean pre-probe files, and the same exact collector was used for A2 vs final corrected A3.
 
For future captures use `--mode trace`. This revised clock uses accumulated runtime simulation time (t), logs wallT, actual simDt, and rootEuler. It is packaged for follow-on QA; the original A3 results used wall-clock elapsed t at ≥15ms intervals, so very short apparent speed spikes may arise from sampling cadence. This revised timestamp variant has not yet been run natively.
 
Schedule: staff close fixed offset camera only 0–19s (actual runtime role-driven route); player W/S/W/D/A/W reversals 19–29s; native Guide click 29–37s; actual UI reduced-motion 37–39s. The diagnostic camera is deliberately not standard gameplay framing. Actual deformed skinned chest-front/back, eye vs head, and toe vs heel vectors derive from model vertices (not commanded yaw). Each record includes actor, position, normalized forward, faceForward, feet entries, phase and planted flags, scenario, mode, speed, and for staff goal/behavior. The visual video records the actual renderer canvas. Independent scorer should use actual displacement vs measured anatomical forward, not input intent; compare before/after and fail closed if a required actor is absent. Do not benchmark this forced-draw recording.
 
## Native High end-to-end and cadence
`python3 prepare.py CLEAN_SOURCE ANOTHER_NEW_WORKSPACE --name candidate --mode high`
In isolated candidate: `npm ci && npx vite build --outDir qa-dist`.
From workspace: `python3 qa-server.py 18775`, open http://127.0.0.1:18775/?qa=1 and click Run GPU QA. It performs High quality, arrival/reception/Enlace evidence, modal draw count, manual patient room keyboard path/Guide return, Resume and reduced/reset tests. Four screenshots plus JSON report in results. Renderer return-to-return cadence is not GPU utilization nor composited presentation FPS; native GPU renderer string establishes hardware path. Stop only your own local QA server afterward. Both exact A3 final source and native end-to-end check passed. Local probe does not publish, push, contact any external service, or touch existing checkouts.
