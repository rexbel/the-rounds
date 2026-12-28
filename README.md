# The Rounds · After Hours

**A playable 3D hospital portfolio and reproducible development journal by Rex Belgarde.** This repository is the reproducible original-art public edition, with an original illuminated circular arrival stage, compact navigation, and fictional local exercises. Explore clinical product design, evidence-first AI, and the craft of building an immersive browser experience with Three.js, Rapier, and Blender.

### V35–36 seating reclaim and rendering reliability

The public deployment retains the original R2 seating and compact local fallback; mobile rooftop loading is bounded and buffer changes are coalesced only when drawing. [Implementation, test evidence and limitations](docs/public-v36-reliability.md).

![Actual public V36 reception gameplay canvas](docs/screenshots/v36-native-reception.png)

*Genuine 1920 × 963 native Mac Chrome gameplay canvas of the exact public V36 replica, with the compact local seating fallback. Live R2 delivery was tested separately.*

### V34 default deferred décor and tour-transfer priority

![Actual public V34 atrium gameplay canvas](docs/screenshots/v34-native-atrium.png)

*Genuine 1920 × 963 native Mac Chrome gameplay canvas from exact public V34 source and isolated capture-only exporter, using identical local artwork. Live remote and local opt-out routes were verified separately. [Priority fix, default transport and verification](docs/public-v34-decor-priority.md).*

### V33 optional Cloudflare décor streaming

![Actual public V33 atrium and reception canvas](docs/screenshots/v33-native-atrium.png)

*Genuine 1920 × 963 native Mac Chrome gameplay canvas from exact public V33 source and an isolated capture-only exporter. This capture used identical local model geometry; actual remote delivery verified separately. [Wave 2 provenance, transfer safeguards and verification](docs/public-v33-wave2-decor.md).*

### V32 reliability and camera refinement

| Continuous garden skyline | Wider stable basement view |
| --- | --- |
| ![Actual public V32 compact garden](docs/screenshots/v32-native-garden.png) | ![Actual public V32 compact basement](docs/screenshots/v32-native-basement.png) |

*Genuine 393 × 643 Mac Chrome gameplay canvases from the verified public source and an isolated capture-only exporter, not concepts. [V31 R2 pilot and V32 combined release rationale, measurements and verification](docs/public-v32-combined-release.md).*

### V30 startup refinement: lossless model delivery

| Public arrival, desktop | Public arrival, compact |
| --- | --- |
| ![Actual public V30 desktop campus](docs/screenshots/v30-native-arrival.png) | ![Actual public V30 compact campus](docs/screenshots/v30-native-arrival-compact.png) |

*Actual native Mac Chrome public V30 gameplay canvases, not mockups. Original artwork remains intact. [Measured startup audit and release rationale](docs/public-v30-startup-transport.md).*

### V29 exterior refinement: layered neighborhood garden

| Illuminated library approach | Garden Terrace and Brooklyn rowhouses |
| --- | --- |
| ![Actual public V29 garden and library approach](docs/screenshots/v29-native-garden-oblique.png) | ![Actual public V29 terrace and authored oak variants](docs/screenshots/v29-native-garden-direct.png) |

*Actual 1920 × 963 Mac Chrome public V29 gameplay canvases, not concept renders. New authentic oak variants reuse the resident seasonal textures; the western return uses previously approved Brooklyn architecture. [Release rationale, asset provenance and verification](docs/public-v29-neighborhood-garden.md).*

### V28 immersion refinement: Project Library and Teaching Ward

| Project Library | Teaching Ward |
| --- | --- |
| ![Actual V28 public library with raised media-wall title and walnut acoustic slats](docs/screenshots/v28-native-library.png) | ![Actual V28 public ward with warmer finishes and recessed basin](docs/screenshots/v28-native-ward.png) |

*Actual 1920 × 963 Mac Chrome public V28 cinematic gameplay canvases, not concept renders. Both use the exact validated public artwork and a QA-only canvas exporter; the HTML HUD is not captured. [V28 provenance, implementation and verification](docs/public-v28-library-ward-immersion.md).*

### V26 detail refinement: grounded bicycles

| Before (public V25) | After (public V26) |
| --- | --- |
| ![Original embedded bicycle tyres](docs/screenshots/v25-native-bike-before.png) | ![Grounded tyres and distinct painted frames](docs/screenshots/v26-native-bike-after.png) |

*Actual 393 × 643 Mac Chrome gameplay canvases, near-matched ordinary navigation captures from the exact public source and art. The normal foreground staff member is not a hidden discovery. [V26 capture provenance and verification](docs/public-v26-bike-grounding.md#native-captures).*

### Campus overview (public V24)

![Actual public V24 hospital arrival](docs/screenshots/v24-native-arrival.png)

*Actual 1920 × 963 Mac Chrome gameplay canvas from exact V24 public source and public art, captured with an isolated QA-only PNG exporter. No HTML HUD; not a concept render.*

![Actual public V24 illuminated library pathway](docs/screenshots/v24-native-library-path.png)

*Current path: cohesive scanned slate, narrow teal inlay and bronze edges, feathered recessed-light halos. [V24 capture provenance](docs/public-v24-path-visibility.md#native-captures).*

### Historical V23 campus captures

![Actual public V23 hospital arrival](docs/screenshots/v23-native-arrival.png)

*Actual 1920 × 963 Mac Chrome gameplay canvas from exact public V23 source and public art, captured with an isolated QA-only PNG exporter. The HTML HUD is not part of the canvas. This is not a concept render.*

| Library approach | Warm Study interior |
| --- | --- |
| ![Actual V23 library approach](docs/screenshots/v23-native-library-approach.png) | ![Actual V23 library interior](docs/screenshots/v23-native-library-interior.png) |

![Actual V23 Garden Terrace](docs/screenshots/v23-native-garden-terrace.png)

[Current V23 capture provenance and exact checksums](docs/public-v23-warm-study.md#native-captures).

### Historical V19 campus captures

![Actual public V19 hospital arrival and illuminated campus](docs/screenshots/v19-native-arrival.png)

*Actual 1920 × 963 native desktop gameplay canvas, captured through a QA-only exporter using the same deployed public V19 source and art. The HTML HUD is not part of the canvas. This is not a mockup.*

| Project Library approach | Garden Terrace |
| --- | --- |
| ![Actual V19 library exterior approach](docs/screenshots/v19-native-library-approach.png) | ![Actual V19 Garden Terrace](docs/screenshots/v19-native-garden-terrace.png) |

*Both actual 1920 × 963 native V19 gameplay canvases. [Capture provenance and exact checksums](docs/public-v19-campus-release.md#captures-and-limitations). [1200 × 630 social launch card](docs/screenshots/v19-social-launch-card.jpg), designed from the actual arrival canvas and now publicly served in V20 metadata; share platforms may cache older previews.*

[Historical original-edition 1440 × 810 campus canvas](docs/screenshots/phase-public-mobile-campus-desktop.png) · [Earlier historical desktop campus capture](docs/screenshots/phase-public-experience-campus.png).

[Run locally](#run-it) · [Explore the campus](#explore-the-campus) · [How it works](#how-it-works) · [Verification](#verification-and-reproduction) · [Knowledge archive](#knowledge-archive)

## Public experience

**Live public portfolio:** [rounds.nextrex.health](https://rounds.nextrex.health). No account required. The [original hosted address](https://the-rounds-portfolio.rexbelgarde.chatgpt.site) still serves the same public edition. The hosted visual parity release preserves the richer 3D campus, actual basement and rooftop routes, avatars, loading and mobile behavior with fictional public content. [Release narrative, 52 exact asset checks and reproduction boundary](docs/public-visual-parity.md). [Version 4 mobile arrival: measured layout improvements and native checks](docs/public-mobile-arrival.md). [Version 5 gameplay rendering and character clarity: measured native results](docs/public-mobile-gameplay-quality.md). [Version 6 evidence-aware stories and optional sound](docs/public-story-and-audio.md). [Version 7 scoped entrance light polish and native acceptance](docs/public-entrance-lighting.md). [Version 8 authored upper window trim, provenance and native verification](docs/public-window-trim.md). [Version 9 Quick Tour: recruiter path, accessible navigation and native verification](docs/public-quick-tour.md). [Version 10 compact arrival controls, focus and fallback verification](docs/public-compact-arrival.md). [Version 11 bounded mobile model stream assembly and launch readiness](docs/public-mobile-stream.md). [Version 12 mobile High safety hotfix and native verification](docs/public-mobile-high-safety.md). [Version 13 mobile room cancellation and startup visual priority](docs/public-mobile-room-startup.md). [Version 14 authored Brooklyn west streetscape, provenance and native verification](docs/public-brooklyn-context.md). [Version 15 authored suspended atrium ceiling, compact geometry and native verification](docs/public-atrium-ceiling.md). [Versions 16–17: live Brief, cinematic campus tour, original score and prominent project links](docs/public-v17-cinematic.md). [Version 18: optional Rounds Relay, Field Journal and Doctor Hunter](docs/public-v18-phase1.md). [Version 19: evidence-first project experiences, Project Library and campus performance](docs/public-v19-campus-release.md). [Version 20: launch metadata and live share card](docs/public-v20-launch.md). [Version 21: measured clinician gait, motion continuity and wayfinding](docs/public-v21-gait.md). [Version 22: lossless room loading](docs/public-v22-room-loading.md). [Version 23: Warm Study, Garden Terrace and grounded shadows](docs/public-v23-warm-study.md). [Version 24: continuous slate, illuminated pathway and character visibility](docs/public-v24-path-visibility.md). [Version 25: measured exact visibility optimization](docs/public-v25-visibility-performance.md). [Version 26: grounded bicycle detail refinement](docs/public-v26-bike-grounding.md). [Version 27: conditional startup loading and measured transfer savings](docs/public-v27-startup-loading.md). [Version 28: library and ward immersion, sign clearance and native verification](docs/public-v28-library-ward-immersion.md). [Version 29: layered garden, authentic oak variants and neighborhood return](docs/public-v29-neighborhood-garden.md). [Version 30: lossless startup transport and measured slower-link improvement](docs/public-v30-startup-transport.md). This Git archive preserves the earlier independently reproducible original-art edition rather than redistributing the additional artwork or separate source history.

[Original-edition mobile release: budgets, provenance, security and verification](docs/public-mobile-release.md). In this archived source, B1 Learning Lab and Rooftop Ideas Terrace are original direct room views rather than physical campus routes. Department signals are collected only through explicit physical exhibit interaction.


This archived original-art edition deliberately uses an original unbranded illuminated circular stage, original public kiosk and clinician, and only actual public-campus destinations. Its layout separates beginning the walk, direct reading/playing, and physical guidance. It is not identical to the owner review build. Exercise completion and physical visits are separate; direct exercises never award hospital visits. No third-party restricted model, private link or private project implementation is needed to build it.

[Public implementation, provenance and verification](docs/public-experience.md)

### Archived original-edition mobile artwork

| Arrival stage | Hospital campus |
| --- | --- |
| ![Actual mobile arrival canvas](docs/screenshots/phase-public-mobile-entry-portrait.png) | ![Actual mobile campus canvas](docs/screenshots/phase-public-mobile-campus-portrait.png) |

*Native Chrome, 375 × 667 CSS viewport, actual 262 × 466 canvas at Low rendering budget. The scrollable HTML navigation was verified independently; these files are canvas-only, not full-page screenshots. The desktop arrival canvas reproduced the existing turntable image byte for byte.*

| B1 Learning Lab (direct view) | Rooftop Ideas Terrace (direct view) |
| --- | --- |
| ![Original public Learning Lab](docs/screenshots/phase-public-mobile-learning-lab.png) | ![Original public Ideas Terrace](docs/screenshots/phase-public-mobile-ideas-studio.png) |

*Actual procedural public exhibit canvases, not physical hospital routes. The local exercises do not increment a physical visit or department signal.*

### Latest release validation

![Public V20 and V21 matched clinician motion diagnostic](docs/screenshots/v21-public-gait-comparison.png)

*Actual public source meshes in matched rear and side phases, rendered offline using Blender from skinned Three.js vertices. This is a model diagnostic, not native gameplay. The narrower V21 stance and shoe angle are visible; the temporal upper-body improvement is quantified in the release note.*

V36 is the current verified [public hosted release](https://rounds.nextrex.health). V35 reclaimed 2.57 MiB of redundant desktop seating delivery while retaining the R2 original and compact local fallback. V36 adds pre-draw buffer coalescing and failure-safe compact rooftop loading with delayed cosmetic admission. All 91 regression commands, native candidate QA, independent security review and exact hosted hashes passed; staged rooftop iPhone acceptance passed. Intermittent device-level flash diagnosis remains open. [V35–36 release narrative](docs/public-v36-reliability.md) · [Scoped reusable source](docs/public-v36-source/).

V34 is an earlier verified [public hosted release](https://rounds.nextrex.health). Optional décor defaults to R2 after Begin, with [local décor opt-out](https://rounds.nextrex.health/?r2Decor=0), identical local fallback and unchanged separate B1 opt-in. A cinematic-floor priority correction cancels in-flight optional work before critical loading, and reschedules after the tour. All 89 regression commands, live mobile/desktop, opt-out, independent security review and physical iPhone acceptance passed. No asset removed. [V34 release narrative](docs/public-v34-decor-priority.md) · [Scoped reusable source](docs/public-v34-source/).

V33 is an earlier verified [public hosted release](https://rounds.nextrex.health). An explicit [Wave 2 test link](https://rounds.nextrex.health/?r2Decor=1) enables R2 for the profile-correct reception seating and atrium ceiling only after Begin. All 89 regression commands, native normal/opt-in mobile and desktop, independent security review, exact hosted checks and physical iPhone acceptance passed. All original local fallback models remain intact. [Wave 2 release narrative](docs/public-v33-wave2-decor.md) · [Scoped reusable source](docs/public-v33-source/).

V32 is an earlier verified [public hosted release](https://rounds.nextrex.health). It combines a continuous skyline, recoverable startup transport and a wider, stable basement camera. V31 introduced the public mobile basement R2 pilot as an explicit opt-in, retaining all on-site fallback assets. V32 preserves this boundary. All 88 regression commands, native gameplay/failure tests, independent security review and both hosted addresses passed. The corresponding owner-review refinements passed physical iPhone acceptance. [Release narrative and native evidence](docs/public-v32-combined-release.md) · [Scoped reusable source](docs/public-v32-source/).

V30 is an earlier verified [public hosted release](https://rounds.nextrex.health). The verified public models are delivered using lossless gzip companions with integrity checks, bounded progress-aware startup and original fallback. At a controlled 10 Mbps in native Mac Chrome, compact readiness improved from 24.46 s to 15.12 s and ready model data fell from 25.71 MB to 13.76 MB; desktop improved from 30.35 s with degraded art to 23.68 s with the full campus. All 85 checks and independent security review passed. The corresponding private build passed physical iPhone acceptance. [Audit and native captures](docs/public-v30-startup-transport.md) · [Reusable transport source](docs/public-v30-source/).

V29 is the preceding verified [public hosted release](https://rounds.nextrex.health). It uses three distinct original oak-pack LOD1 variants, layered planting and textured Brooklyn rowhouses extending around the western return. The accepted owner review build passed physical iPhone testing. All 83 public regression commands, native compact/desktop visual and fallback checks, security review and exact hosted checks passed. Only 252,557 additional static bytes, including a geometry-only 241,180-byte GLB; no duplicate texture downloads or added lights. [Release rationale and public capture provenance](docs/public-v29-neighborhood-garden.md) · [Reusable material batching pattern and original asset provenance](docs/public-v29-source/).

V28 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). The Project Library gains walnut acoustic slats, bronze trim, recessed media frames and a title lifted 75 cm above the mezzanine railing; the Teaching Ward gains a genuine recessed basin, convincing finishes and warmer functional lighting. All 81 public regression commands, exact native compact/desktop QA, security checks and deployment verification passed. The corresponding owner review build passed physical iPhone acceptance. V28 adds 21,935 static bytes and no new asset downloads; desktop library p95 draw cadence remained 17.3 ms in the native comparison. [Release rationale and actual captures](docs/public-v28-library-ward-immersion.md) · [Scoped source snapshots](docs/public-v28-source/).

V27 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). Conditional startup requests avoid 7.12 MB of unnecessary desktop model payload and 0.80 MB on compact devices without changing the artwork. Native healthy and forced fallback tests, all 79 exact public regression invocations and independent security review passed. No local timing or FPS improvement is claimed. [Measured audit and release rationale](docs/public-v27-startup-loading.md) · [Reusable loading policy and test](docs/public-v27-source/). The V26 and V24 screenshots remain representative.

V26 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). Both entrance bicycles now sit on the actual slate surface, with distinct muted painted frames rather than a dark overlapping silhouette. Native compact/Desktop visual QA, all 78 exact public regression commands and independent security review passed; the owner confirmed the corresponding private build on physical iPhone. [Root cause, reusable method and matched actual canvases](docs/public-v26-bike-grounding.md).

V25 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). Exact scene visibility checks accelerate project prompts without changing physical discovery, artwork, or rendering quality. Native compact two-ray p95 dropped from 20.5–23.7 ms to 1.2 ms; native desktop library draw p95 fell from ~35 ms to 18.3 ms. The owner reported marked improvement on iPhone in the corresponding review build. All 77 exact public regressions and independent security checks passed. The older V24 campus overview remains representative; V26 detail captures show the later bicycle correction. [Measured audit, method and accepted/rejected experiments](docs/public-v25-visibility-performance.md) · [Reusable exact-visibility helper and synthetic test](docs/public-v25-source/).

V24 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), refining the outdoor library pathway, adding feathered teal illumination, preserving source vertex colors, and improving a cameo’s proportion and visibility. All 76 public regressions, independent security review and actual compact/desktop native visual QA passed. The owner accepted the equivalent private version on a physical iPhone. [Why, how and verification](docs/public-v24-path-visibility.md) · [Reusable visual primitives](docs/public-v24-source/).

V23 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), adding warm library materials, garden planting and a shorter feathered player shadow with no new asset downloads. All 71 regression invocations, independent security review and compact/desktop native gameplay checks passed. The owner confirmed improved mobile visuals in the equivalent review build. V23, V19 and V21 captures remain explicitly historical. [Release rationale, metrics and verification](docs/public-v23-warm-study.md) · [Scoped exact source and tests](docs/public-v23-source/).

V22 is the preceding verified [public hosted release](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), with lossless mobile room transport for the B1 basement and rooftop. [V22 performance rationale and reproduction](docs/public-v22-room-loading.md) · [Scoped loader, encoder and verification source](docs/public-v22-source/). Native compact Chrome physical room round trips and cinematic chapters 7/8 verified actual room geometry and selected compressed assets; desktop original model selection verified. V21 is the preceding public hosted release, distinct from the runnable original-art code at the repository root. It preserves all previous public artwork and metadata while refining clinician gait, upper-body continuity and garden wayfinding. The exact hosted source passed 68 release scripts and production build. Native Mac Chrome checks passed at 393 × 643 and 1920 × 963 (movement, turn, reverse, guided library entry). The owner accepted the equivalent private gait visually on a physical iPhone; this is not a measured iPhone frame-rate claim. [V21 release and tests](docs/public-v21-gait.md) · [Scoped exact source and motion test archive](docs/public-v21-source/).

V20 added [verified launch metadata and share assets](docs/public-v20-launch.md) to V19, preserving all 60 prior non-HTML static artifacts byte-for-byte. The underlying V19 gameplay verification is below. Fresh exact public-source QA passed all 59 release scripts and build. All 61 static files matched the native-tested artifact; anonymous deployed JS/CSS, roof navigation and original library GLB matched exact digests. [V19 verified features, native evidence and reproduction boundary](docs/public-v19-campus-release.md). [Exact public source subset and original library model](docs/public-v19-source/) · [Library provenance and reuse boundaries](docs/public-v19-wing-provenance.md).

The [57-entry historical V19/V21 opaque art/audio inventory](docs/rendered-asset-manifest.json) totals 239,164,374 bytes, versus [V18's 57-entry inventory](docs/public-v18-asset-digests.json) at 255,090,618 bytes. Five byte-preserving logical-view/image repacks and removal of an unreachable scenery asset recovered capacity before adding the original West Wing library. V19 static output is 251,012,564 bytes (239.38 MiB); V20 totals 251,217,020 bytes, an increase of only 204,456 bytes for metadata/share assets. Remaining V20 headroom beneath the conservative 255 MiB cap is 16,169,860 bytes. [Repack reconciliation and digests](docs/public-v19-repack-digests.json). Previous [V18 Phase 1 validation](docs/public-v18-phase1.md), [V17 digests](docs/public-v17-asset-digests.json), [V15 digests](docs/public-v15-asset-digests.json), [V14 digests](docs/public-v14-asset-digests.json), [V8 digests](docs/public-v8-asset-digests.json) and [V3 digests](docs/public-v3-asset-digests.json) remain archived. These are static artifact bytes, not measured handset memory or a total startup-time claim.

Native Mac desktop/compact viewport checks, actual library project interactions, B1/roof return, direct synthetic evidence receipts, tour fallback and public-only links are documented in the V19 release note. The public edition was independently verified anonymously; actual physical public iPhone, an exact earlier stationary camera replay and all four fresh physical cameo discoveries were not repeated for V19. The three current V19 native gameplay canvases above are separate from the clearly labeled historical canvas and artist images below. The complete hosted source and other rendered assets are intentionally not redistributed; the snapshots and original display asset are development references, not the complete hosted build.

## Why

A portfolio should demonstrate how its builder thinks, not simply present a collection of dashboards. The Rounds makes a clinical and product career explorable as a hospital campus. A visitor moves through an actual 3D world, discovers projects, and can examine the reasoning behind them. That same commitment to evidence extends to the development process: every major visual or interaction milestone has an editable source, a verification method, and recorded results, including experiments that failed.

The central principle is **evidence before action**. At the Enlace exhibit, a fictional source note must support an extracted claim before the visitor records a human review. The experience does not call a live model, advise a patient, change an order, or perform a clinical action.

## Explore the campus

| Destination | Experience |
| --- | --- |
| Arrival courtyard | Start at the bronze directory, explore the hospital, choose a guided route, or access the résumé directly. |
| Reception | Career story, medical and health technology product background. |
| Enlace / Care Transitions | A fictional source-quote verification exercise and explicit human review. |
| Teaching Ward / Crowd Dx | A collaborative diagnostic-clue prototype using fictional examples. |
| Product Operations / MOLT | An illustrative editorial hierarchy and workspace design study, not a clinical product. |
| Innovation Lab / LandingPad | A historical travel disruption recovery example with ranked alternatives and human approval boundaries. No live bookings. |

![Actual guided arrival in the Teaching Ward, with the new authored bed](docs/screenshots/campus-crowd-dx.png)

| Product Operations / MOLT | Innovation Lab / LandingPad |
| --- | --- |
| ![Actual campus MOLT exhibit](docs/screenshots/campus-molt.png) | ![Actual campus LandingPad exhibit](docs/screenshots/campus-landingpad.png) |

*These are actual native browser captures of the completed campus and real project markers. Reading a project directly never awards a physical visit; discovery requires reaching the actual exhibit. Core rounds completion requires physical Enlace review. [Campus implementation and evidence](docs/campus-completion.md).*

## Run it

Use Node.js 22.12+ (tested with Node 24), npm, and a WebGL-capable browser. The compiled glTF models are included, so no Blender installation, API key, model service, or patient data is required to explore the app.

```sh
git clone https://github.com/rexbel/the-rounds.git
cd the-rounds
npm ci
npm test
npm run build
npm run dev
```

For local development only, open the loopback URL Vite prints. Do not expose the development server publicly. For a production build, serve `dist/` at the root of a static HTTP server; do not open the HTML as a local file. The prebuilt assets use root-relative paths. This edition builds upon the completed campus and preserved D1b/D2 material refinements. The current runtime adds an original circular-stage introduction, purposeful staff behavior, physical entrance leaves, optional licensed oak/seating geometry and local fictional exercises. Earlier checkpoints remain in the history below.

**Entry:** Drag the public circular stage to turn it, or use the rotate arrows and Reset view. Reduced motion snaps to the chosen orientation. The separate Campus directory button always works even when the physical map faces away. In the world: **Controls:** Move with WASD or arrow keys, hold Shift to walk faster, drag to orbit the camera, E or tap the visible action to interact. Choose Guide me for a route. Use Map, Resume, Restart, quality settings, and reduced motion as needed. The directory and accessible portfolio expose direct reading paths even when 3D fails. Optional hospital/model assets validate before mounting, and safe fallback paths retain the original experience rather than pretending the enhanced geometry loaded.

![Actual public interactive turntable at its initial orientation](docs/screenshots/phase-public-turntable-default.png)

![Actual public interactive turntable rotated sixty degrees](docs/screenshots/phase-public-turntable-rotated.png)

*Historical actual matched native 1440 × 810 WebGL canvas captures of the preceding public turntable at its initial and settled 60-degree orientations. The original clinician and directory rotate with the illuminated cyan deck, while the warm overhead ring and angled gold wordmark remain stationary. The menu and interaction controls were inspected separately in native desktop and portrait; they are not part of the canvas captures.*

[Historical titled stage before rotation](docs/screenshots/phase-public-titled-entry.png) · [Historical circular stage before the lamp and title](docs/screenshots/phase-public-circular-entry.png) · [Historical public control-room entry](docs/screenshots/phase-public-experience-entry.png).

## How it works

| Layer | Approach |
| --- | --- |
| Runtime | Three.js / WebGL, Vite, bundled glTF with original and openly licensed adapted geometry. |
| Movement and collision | Rapier kinematic control, acceleration/braking, constrained routes, measured displacement-driven pose and distinct staff behavior. |
| Character | An adapted authored 80-joint playable clinician, original face/groom, explicit dielectric cloth/material properties and planted-foot support. Other actors retain their validated rigs. |
| Camera | Physical blockers, safe alternative bearings, clamped interpolation, real geometry line-of-sight and depth silhouette fallback. |
| Environment | Blender-authored geometry, mapped material textures, spatial irradiance, CC0 HDRI and wet pavement reflections. The campus alternate adds role-specific furniture and physical signs. |
| Interaction | One shared directory dataset, in-world markers, DOM dialogs, deterministic local exercises, explicit direct/physical discovery separation and accessible state/focus handling. |
| Verification | Automated asset/rig checks, actual Rapier movement and camera tests, native browser captures, source-bound positive and deliberately failing negative controls. |

[Architecture background](docs/architecture.md) · [Completed campus integration](docs/campus-completion.md) · [Authored clinician and motion](docs/rocketbox-hero-runtime.md)

## Historical visual refinement · D2 scanned wet slate

![Actual native matched slate paving crops: D1b left and D2 right](docs/screenshots/d2-native-target-crops.png)

*Actual 100% browser crops, D1b baseline at left and D2 at right. D2 replaces an overly broad mirror look with irregular scanned mineral detail, damp reflectance and readable existing slab joints, without changing the original courtyard geometry, optics, lighting, characters or vegetation.*

D2 targets the six actual bluestone paver materials: 936 separate modeled slabs and 1,872 horizontal top triangles. A deferred, optional 768×512 data atlas of six seam-free slate scan patches derives from official CC0 Poly Haven textures. It preserves original grouting, contact, original albedo and wet reflector behavior with bounded roughness and normal variation. If the atlas is unavailable or has incorrect dimensions, the accepted material path still works. [Full matched native frames](docs/screenshots/d2-native-matched-full.png) · [D2 design, validation and provenance](docs/d2-scanned-slate.md) · [Source rebuild manifest](assets/d2/README.md).

## Earlier material refinement · D1b

![Matched native entrance, brass fascia and walnut ceiling before versus D1b](docs/screenshots/d1b-native-target-crops.png)

*Actual 100% browser crops: completed-campus baseline on the left, D1b on the right. The ward ceiling moiré and repetitive fascia highlight are substantially reduced; glazing is a subtle thin-dielectric approximation, not ray-traced refraction. This is a scoped material correction, not a broad relight or a concept-fidelity score.*

The update changes only two runtime material implementations (`lookdev.js`, `court-lighting.js`). It preserves the original role geometry, collision, actors, navigation, paving, foliage, global light/exposure, and 12 protected generated material shader fingerprints. Both the completed-campus and original fallback hospital have the targeted satin material correction. [Full matched browser frames](docs/screenshots/d1b-native-matched-full.png) · [D1b design rationale, optical scope, provenance and validation](docs/d1b-glass-ceiling.md).

## Verification and reproduction

The historical D2 native qualification passed **103 actual workflow checks** (48 original, 30 completed-campus, 17 missing-campus fallback, plus four each for missing and wrong-sized optional scan), 40 exact runtime/source/asset hashes and 6,267 recorded motion samples. It validates the three mounted project destinations, the 80-joint player, six actual compiled paver materials, 936 modeled slabs, 1,872 top triangles, 13 shader regression fingerprints, and retained D1b ceiling/fascia/glass roles. Twelve deliberately failing negative controls check actual geometry, shader and texture identity, reflection masks, protected glass and fallback boundaries. Three matched comparisons separately bind 43 baseline and 44 current input fingerprints. Same-hash fallback cannot count as successful mounted campus, and direct reading cannot award a physical visit.

Re-run the current automated CPU regression suite and build:

```sh
npm ci
npm test
npm run build
```

To replay historical exact D2 native evidence, check out its recorded baseline commit (5b38b1a2f28724e85d4e1aac57c01bfd51aadf70) in a separate worktree. The D2 verifier includes the full campus and retained D1b gates, with actual atlas/reflector uniforms, compiled shaders, exact mounted slab geometry, scan fallbacks, collisions, actor identities, physical visit state and workflows. It replays recorded native evidence for the exact source, not a claim about every device. [Historical D2 proof and negative controls](docs/d2-scanned-slate.md) · [Retained D1b proof](docs/d1b-glass-ceiling.md) · [Historical campus verification](docs/campus-completion.md) · [D2 native collector](qa/d2-native-collector/native-test/D2-QA.md).

**Historical performance and visual limits:** on an Apple M4 Pro Mac mini using native Chrome / ANGLE Metal, the recorded High route sustained roughly 53–60 render submissions/s for the core journey and 55–58/s for the new project routes. These are renderer submissions, not compositor frame rate or GPU utilization. Low mode deliberately throttles draws to preserve usability. Responsive portrait viewport tests passed; physical phone performance has not been measured. D1b substantially removes the measured target ceiling moiré and D2 refines the court reflectance. Stylized anatomy, original foliage and other surface details and foreground occlusion still limit fidelity. The aspirational concept is not an achieved photorealistic score or a claimed 90% match.

## Knowledge archive

Each milestone records why it changed, what was delivered, how to reproduce it, and the actual validation and limitations. The standalone source archives preserve earlier runnable snapshots; the public edition preserves the earlier runtime and archive references.

| Milestone | Record |
| --- | --- |
| V2 original baseline | [Historical baseline](docs/V2-baseline.md) · [Original source](https://github.com/rexbel/the-rounds/tree/d6317392f51260cffbaaa04fdf1e718bdec726c4) |
| V3 Blue Hour | [Visual evolution](docs/visual-archive.md) · [Historical reproduction](docs/reproduce.md) · [Archive branch](https://github.com/rexbel/the-rounds/tree/v3/blue-hour) |
| A3 Living Hospital | [Motion and interiors](docs/phase-a3-accepted.md) · [Archive branch](https://github.com/rexbel/the-rounds/tree/phase-a/living-hospital-a3) |
| B1 Night Shift / K1 | [Entry and map](docs/phase-b1-entry-and-map.md), [physical kiosk selection](docs/k1-visible-kiosk-pointer.md) · [Archive branch](https://github.com/rexbel/the-rounds/tree/phase-b/night-shift-b1) |
| B2.1 Clinician | [Independent role-specific art and motion](docs/b2-1-rounds-staff.md) · [Archive branch](https://github.com/rexbel/the-rounds/tree/phase-b/realistic-clinician-b21) |
| Golden Entrance | [Actual visual comparison, subjective rubric, and limits](docs/golden-entrance-visual-gate.md) · [Archive branch](https://github.com/rexbel/the-rounds/tree/phase-b/golden-entrance) |
| Rocketbox clinician | [Authored model, exact runtime and physical motion](docs/rocketbox-release.md) · [Local art pipeline](docs/local-art-pipeline.md) · [Archive branch](https://github.com/rexbel/the-rounds/tree/phase-b/rocketbox-clinician) |
| Campus completion | [Room assets and portfolio discovery](docs/campus-completion.md) · [Verified source archive](https://github.com/rexbel/the-rounds/tree/phase-c/campus-completion) |
| D1b material correction | [Matched native optical/material proof](docs/d1b-glass-ceiling.md) · [Verified source archive](https://github.com/rexbel/the-rounds/tree/release/d1b-materials) |
| D2 wet slate scan (historical) | [Matched native paving proof](docs/d2-scanned-slate.md) · [D2 source and rebuild](assets/d2/README.md) · [Exact capture](qa/d2-native-collector/native-test/D2-QA.md) |
| V8 authored window trim | [Why, how, author credit, actual Blender closeup and native verification](docs/public-window-trim.md) |
| V9 Quick Tour | [Direct portfolio reading path, source snapshot, and verified native accessibility](docs/public-quick-tour.md) |
| V10 compact arrival | [Smaller initial control tray, exact source snapshot and native verification](docs/public-compact-arrival.md) |
| V11 mobile stream and launch readiness | [Allocation design, exact source snapshot, native verification and remaining limits](docs/public-mobile-stream.md) |
| V12 mobile High safety | [Reported crash, guarded quality policy, native evidence and limits](docs/public-mobile-high-safety.md) |
| V13 mobile startup and room cancellation | [Why, exact source/test snapshots, native transport behavior and remaining limits](docs/public-mobile-room-startup.md) |
| V14 Brooklyn west streetscape | [Authored flank geometry, exact source archive, historical Blender comparison and native validation](docs/public-brooklyn-context.md) |
| V15 suspended atrium ceiling | [Authored source, optimized instanced detail, historical Blender comparison and native validation](docs/public-atrium-ceiling.md) |
| V16–17 live Brief, cinematic tour and project links | [Why, source, original score, historical asset render and native QA](docs/public-v17-cinematic.md) |
| V18 optional shift and Field Journal | [Physical dispatch receipts, independent progress, earned stamps, source and verification](docs/public-v18-phase1.md) |

The [local Blender / Metal benchmark](docs/local-art-pipeline.md) documents the actual workflow change, source asset choices, rejected modeling attempts, and a verified 4.79× GPU rendering speedup in one warmed fixed scene. [Decision log](docs/decision-log.md), [design plan](docs/The_Rounds_V3_Design_and_Build_Plan.md), [Phase B plan](docs/phase-b-design-plan.md), and [contributing guide](CONTRIBUTING.md) preserve the reasoning and development history. Earlier verification documents describe historical checkpoints, not current release authorization.

## Sources, attribution and reuse

The original environment and project interaction designs are documented in the [asset register](docs/asset-register.md). Bruno Simon's [portfolio architecture](https://github.com/brunosimon/folio-2025) was studied as a design and implementation reference; his art, branding and audio were not reused. The authored clinician adapts [Microsoft Rocketbox](assets/rocketbox/README.md), with its pinned [MIT license and notice](assets/rocketbox/LICENSE.md); other documented sources include CC0 MakeHuman/MPFB anatomy, Poly Haven lighting and [D2 slate scan](assets/d2/README.md), [Grab3D's hospital bed and ambientCG fabric normal](assets/campus-completion/source-provenance.json), all retained with source and licensing evidence. Public oak adaptation (CC BY 4.0) and reception chair adaptation (CC0) are credited in the [public art manifest](assets/public-art-provenance/README.md). The editable Blender copies have neutralized filepath metadata with [native semantic verification](qa/archive-blender-verification/README.md), preserving geometry, packed textures and runtime fingerprints.

The repository is public for learning and reproducibility but does not currently grant a blanket reuse license for original project code or art. Individual third-party assets and libraries retain their own license terms. The runnable original-art edition has no music; the V17 archive includes its separately documented original score. No real patient data, private project source, clinical advice or live booking functionality is included. The repository archive and hosted portfolio are distinct release histories. See the verified public experience above.
