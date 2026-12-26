# Public V10: compact arrival

## Why
A visitor should see the authored arrival scene, not a large stack of controls. The annotated mobile arrival showed rotation, map, résumé, case, accessibility and audio controls occupying much of the lower viewport. V10 reduces the initial tray while preserving the complete experience and the direct V9 Quick Tour. No 3D art, camera composition or gameplay redesign is included.

## What
- Arrival begins with one compact row: **Begin rounds**, **Quick Tour**, and **Controls**. The Controls disclosure reveals the existing secondary navigation, résumé, case, reduced-motion, sound, rotate, reset and machine pause controls.
- Only the ready-state message is visually minimized and its completed progress track hidden when collapsed. Loading progress and failure text remain visible and actionable. The physical projected navigation hotspot remains available, independently of disclosure state.
- Existing controls and data are reused. Collapsed groups use the native hidden attribute, disclosure communicates expanded state and controlled groups, and collapse restores focus if a hidden group had focus. Entry Begin/reset restores the compact state. The Quick Tour remains a direct, zero-progress read path.

## How
The [exact public source snapshot](source-snapshots/public-v10-compact-arrival/) includes the session-only disclosure module, scoped stylesheet, deterministic integration script and focused unit test. It is a reference for the hosted release, not a mutation of the separate runnable historical original-art edition in this repository.

The portable patch targets previous hosted public V9 source `890d41aa2acf3bd41ef6e04b32b6f42066c4d466`. Overlay ZIP SHA-256 `f3c8ac638e7cd11cca37f1fb605c1f83f3b7914de69c46a45f3ad2f102cf0baa`.
- `compact-arrival.js`: session-only expanded boolean, native hidden groups, aria-expanded and focus restoration. No storage or network.
- `compact-arrival.css`: responsive three-column tray and ready-only status minimization, retained projection label and existing scene.
- `apply.py`: exact insertion anchors into active arrival, map fallback and reset flows. Original assets, project content, dependencies and gameplay unchanged.
- `test-compact-arrival.mjs`: default collapsed, expand/collapse ARIA and focus, ready-only status, retained independent hotspot and reset. Run the exact applied hosted checkout with `node test-compact-arrival.mjs`, `npm test` and `npm run build`.

## Actual verification

| Gate | Result |
| --- | --- |
| Default mobile 390 px CSS viewport | Observed initial row height 48 px compared with approximately 235 px previous control tray. |
| Other viewport layouts | Native Mac browser desktop, 320 px portrait and 844 px landscape compact and expanded layout passed. |
| Reading and navigation | Actual projected monitor opened map. Quick Tour and close/focus restoration retained. Existing Guide progressed from 11 m to 6 m. |
| Loading / failure | Ready text visually minimized only; actual loading/failure status remained visible. Actual no-model HTTP 404 fallback remained usable. |
| Regressions and security | Public full npm test/build passed, independent native QA/security passed. No new data collection, dependency, storage or remote requests. All 53 existing art files byte-identical to V9. |

These are native browser observations including mobile viewport emulation, not a physical-phone performance test. No portable screenshot was exported for this release, and no earlier image or mockup is labeled as current.

## Exact hosted public release
- Public V10 source commit: `f1a66bbaf843ec3d63e6b0abb18ff8f096f7aeba`.
- Existing [public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site) anonymous root HTTP 200 verified.
- JavaScript `index-DV435vlf.js`, SHA-256 `2acfb5b67ee15a4a21b7b78fb4608c4bda25def1365233df5a9eaca4881fca88`.
- CSS `index-8Y-lNSnQ.css`, SHA-256 `d08fb0ff06a9aeae984617a8834c7ad44e584ee378c3bc767234218d8039eb52`.
- Live JS/CSS exact HTTP 200; complete static output 263,490,970 bytes (251.28 MiB), within 256 MiB. [53 unchanged asset hashes](rendered-asset-manifest.json).

The source identifier verifies the hosted public artifact, not a commit in this separate original-art knowledge archive.
