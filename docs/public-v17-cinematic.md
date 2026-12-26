# Public V16–V17: live Brief, cinematic tour and project actions

## Why

A recruiter or first-time visitor should be able to see the entire campus without completing an exercise, physically navigating the environment, or knowing where to find the original projects. The existing four-stop Quick Tour remains the direct-reading option; the new optional camera tour gives context across the hospital without awarding visits.

## What shipped

- V16 corrected the Cognitive Healthtech Brief destination to its real, public weekly site, not a fictional sample. V17 promotes the actual verified site/repository links to prominent actions above the exhibit details and Quick Tour story: Crowd Dx live demo and repository, MOLT site, LandingPad repository, Enlace team repository (merged PRs #20 and #21 preserved as contribution evidence), and the live Brief. No verified hosted LandingPad or Enlace demo was invented; rooftop ideas remain an internal fictional exhibit.
- Eight camera chapters: arrival, reception, Enlace, teaching ward, product operations, innovation lab, basement and rooftop. The original proposed 152-second cut was tightened to 100 seconds, excluding buffering. Chapters show remaining time and total position; pause, skip, back and exit are explicit. Reduced motion uses manual static chapters. No player teleport, collision, floor visit, project stamp, mission state or cameo collection is changed by watching.
- Optional original 33-second upbeat instrumental loop, default silent and enabled only on explicit sound control. The authored deterministic synthesis script and exact shipped MP3 are in the source snapshot. Blob loading avoids dependence on byte-range support and is bounded, cancellable and revocable. Ordinary game sound effects retain their existing opt-in setting. No external audio sources, samples or protected music.
- Optional authored TARDIS fan-art display, with actual source role and bounds validation, atomic collider commit and original room routes preserved. No discovery stamp or new route marker; its location is intentionally not documented here.

## How and reproducibility boundary

The snapshot records the public changed-file set between hosted V15 and V17, excluding the path-bearing runtime manifest and two tests containing restricted endpoint or asset inventory identifiers, not a replacement for the runnable original-art archive at this repository's root. To reproduce the deployed edition, start with the corresponding approved hosted V15 source and assets, apply the exact files and run `npm ci`, `npm test` and `npm run build`. The source digest manifest records the exact baseline and live release, the separate 57-entry opaque asset digest manifest records bytes and SHA-256 without publishing the hosted asset-path inventory. The original path-bearing runtime manifest and two source guards (project actions and public parity) are intentionally omitted from the public archive; retain the exact originals from the authorized hosted source if reproducing the full deployment. The unchanged rendered assets are not duplicated here. The independent tour lease imports the existing pure room scene builders, never gameplay floor request/mount. It tracks actual loader promises across sessions and bounds UI waits independently; stale decoding is disposed when it settles. It does not claim that desktop parser work can be forcibly interrupted. No extra actors or roof navigation data requested by the tour.

- Live public release: [The Rounds](https://the-rounds-portfolio.rexbelgarde.chatgpt.site), V17 commit `4a491cbf95ce7a7662739e0b2eb244b7839e4c94`.
- Previous public V16: `acbb39003a9ef157ad29a07b184d87778cce0a81`.
- Compiled live JS `index-BaI2MTUU.js`, SHA-256 `611b47e95543b961295423fd4f4048634e6167366d8e9f7ff8a9b2602cf580d8`.
- Static deployment: 266,764,472 bytes (254.41 MiB), 57 rendered art/audio assets, 55 earlier assets byte unchanged. The exact two added assets are the compact adapted GLB (935,784 bytes, SHA-256 `8bed30ec56e475c3666b44364ea1af56fee44d2f878866611f2f2b35c8ad658c`) and the original MP3 (265,447 bytes, SHA-256 `5dc5cc78d6693c179a3c284937254aa6dbfb15693d59d197e08e155a0a5a4cc0`).
- [Public source snapshot and archived tests](source-snapshots/public-v17-cinematic/), [asset digests](public-v17-asset-digests.json).

## Asset attribution

[10th Doctors Tardis](https://sketchfab.com/3d-models/10th-doctors-tardis-30c155717c12492b9a00c4113042b15d) by [GawkyDevotee86](https://sketchfab.com/GawkyDevotee86), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptation: uniform scale and center-floor origin, compact opaque diffuse and source PBR maps, no authored topology or texture semantics change. Fan art; creator attribution and the author's portfolio display clearance do not assert underlying franchise rights or affiliation. Only the final adapted display asset is archived, not raw donor or editable donor archive.

![Historical actual artist Blender render of the adapted display](screenshots/v17-tardis-historic.png)

*Historical Blender object-only proof, not a live browser screenshot or a location clue. Metadata stripped with pixel equality verified.*

## Actual verification

Both exact public build and complete automated test suite passed. Independent tests cover all eight chapter timings, pause/loading, raw late decode cancellation, score exact bytes/MIME and lazy lifecycle, six CTA targets and external link safety, plus authored object role/bounds, atomic collider, missing/late fallback and real Who KCC route clearance. The independent audio timing/loop checks covered 100,294 samples at 15–120 Hz. Actual Chromium playback length was 33.103447s and loop boundary crossed at ~33/66s (circular seek drift ~0.17s). Actual no-range Blob test completed a skip seek within 44ms. No sound element in default silent portrait flow.

Actual native Mac desktop: normal Guide to LandingPad, keyboard movement and physical discovery prompt, both the display and moving cameo rendered; cameo moved over 2.0m. Adjacent existing sofa collision stopped the visitor. No claim of a direct player collision against the display: separate source-based KCC validation isolated maximum error 2.74e−10m, actual source geometry collision/path verified. Native 390×844 portrait mounted display 10,086 triangles / three draws; all eight chapters, countdown, pause freeze, paused skip, exit/Quick Tour restoration, Begin and ordinary Guide passed. Real HTTP404 display fallback mounted false, collider false, zero display triangles/draws, map progress unchanged. Crowd Dx CTA pair 170×48 and project modal primary 334×48, Tab focuses link and close restores selection/counters; B1 CTA opened the live Brief with actual issue and archive in separate tab. Desktop MOLT top action verified. Earlier 320×568 and landscape layout checks passed; no physical iPhone performance result. No actual live screenshot exported for this release, so the image above is explicitly a historical asset render.

Security: verified public URL allowlist scoped to project actions and Brief config; external anchors use noopener noreferrer. No new external requests until an explicit link click, no new storage or private content in public source. Exact live assets and hosted JS checked anonymously. 
