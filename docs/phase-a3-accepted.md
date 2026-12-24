# Living Hospital · Phase A3 accepted motion baseline

This is a reproducible archive, **not a merge or deployment of the stable portfolio**. It records the approved clinical-world motion refinement from Phase A, including the actual NPC clone bug and the game-style validation gate developed in response to Rex's review.

## Why
Earlier numerical tests passed while the character visibly moved backward. Neutral model fixtures missed the production clone transform, and slow gait transitions produced discontinuous shoe motion. The goal was evidence-first engineering: the viewer's observed defect must fail a real test before the fix can pass.

## What
- Editable Blender source and original hospital V6 and doctor V5 assets, with 13-joint gait, acceleration-aware movement, independent staff goals, genuine shared-world collision, room/Guide return, camera obstruction safeguards.
- Full-axis rotation initialization corrects inherited Euler decomposition on clone. Angle-aware braking/pivot avoids reverse translation. Actual skinned shoe anchor continuity fixes slow-step jumps.
- `npm test` includes `qa:motion`, independent actual-production clone regression and deliberate inversion; `npm run qa:live -- <native-capture.json>` verifies source hashes, required scenarios and actual anatomical facing.
- Original and intermediate live captures fail; final capture passes all measured actors, 34.7m travel, zero backward distance. 14 anatomy scenarios, 13 actual browser checks, about 60 renderer submissions/s on native Mac mini High. Stylized art and physical mobile measurements are still unresolved.

## How
Start from this branch, `npm ci && npm test && npm run build`, followed by `npm run dev`. See [game-quality-gate.md](game-quality-gate.md), [asset notes](../assets/doctor-v5-notes.md) and [interior notes](../assets/interior-v6-notes.md). To reproduce the captured trace: `gzip -dc qa/evidence/native-final.json.gz > /tmp/rounds-native-final.json` and `npm run qa:live -- /tmp/rounds-native-final.json`. The test-only native collector is in `qa/native-collector/native-qa-package`. All captured portfolio values are synthetic; no private site access, real patients, credentials or live clinical data are included. Third-party reference code was studied, not copied; no project license is granted.

## Next approved design scope
[Phase B design plan](phase-b-design-plan.md) and [arrival/map storyboard](screenshots/phase-b-storyboard.png) are planning assets. B1 implementation must remain isolated until visual/user review.

## Actual visual record

![Native A3 arrival frame](screenshots/phase-a3-arrival-native.webp)

![Native A3 close staff diagnostic frame](screenshots/phase-a3-staff-native.webp)

These are stills extracted from the actual instrumented browser canvas capture on the Mac mini, not concept renders. The second uses the test-only close camera; it is not the normal gameplay framing. The separately illustrated Phase B storyboard is a design sketch only.
