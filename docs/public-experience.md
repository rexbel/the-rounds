# Public edition — implementation and verification boundary

This source branch is reconstructed on verified public D2 commit `5b38b1a2f28724e85d4e1aac57c01bfd51aadf70`, rather than exporting a separate owner-only experience or source history. The purpose is an independently runnable, privacy-safe portfolio whose mechanisms can be inspected, with synthetic examples and appropriately licensed original/derived art.

## Changed components

- `door-motion.js`: moving entrance panels use synchronized visual and Rapier collision transforms; a capsule cannot walk through a visually closed leaf. Eased duration, obstruction guard, reduced motion, and covered single-commit transfer primitives are independently testable.
- `npc-station.js`: reception and nurse stations have distinct bounded task poses, dwell, turn and short KCC-resolved movement, with independent anatomy and contact validation. Outdoor staff keep their previously verified shared-world motion authority.
- `explore-games.js` and `handoff-exercise.js`: fictional Crowd Dx collaborative clue pattern, an illustrative editorial improvement exercise with protected approval, fictional LandingPad constraint-sensitive recovery, and evidence-linked handoff review that never asserts unconfirmed coverage. No actual care decision, project deployment, provider request or booking. Exercise receipts cannot grant physical discovery; restart clears local state.
- `lazy-floor.js`: opt-in level loader lifecycle with a single in-flight promise, cancellation generation guard, validation, fallback/retry, and no late mount. It is a generic mechanism; only routes implemented in the public edition are exposed as physical destinations.
- `oak-pair.js`, `planter-oak.js`, and `reception-seating.js`: optional derived authored runtime assets verify every original targeted mesh/index signature and intentionally preserve existing collision footprints. The original landscape and furniture remain fallback. [Source/license details](../assets/public-art-provenance/README.md).

## Reproduce

```sh
npm ci
npm test
npm run build
npm run dev
```

The original public D2 native reports still qualify that earlier exact source, available from [D2 release](https://github.com/rexbel/the-rounds/tree/release/d2-paving). They are historical evidence and not claimed for this changed public runtime. Public visual evidence must come from a fresh capture of this exact source, not the owner-only preview or externally supplied concept. Independent CPU tests cover current geometry, route/rig/collision and local UI mechanisms; a native-browser run and screenshots are a distinct release check.

The public edition does not include private records, personal notes, private project source, third-party fan assets, models with insufficient redistribution rights, or any user account data. All applications are local illustrative demonstrations and use only fictional content.

## Original arrival and shared map

The procedural control room is authored in public-control-room.js: 264 simple geometric meshes with generic window silhouettes, cyan tile accents, glass and a lighted presentation deck. It uses no remote imagery, imported control machine or external textures. entry-experience.js mounts the public kiosk and clinician with independent stage lifetime. The adjacent compact start rail has direct directory, résumé, evidence and Begin rounds. The stage map face and rail button open the same DirectoryFlow instance; the map contains only the current real public floorplan and validated destinations. The current route guidance remains separate from reading or playing offline demonstrations. Mobile retains a scrollable directory content area plus sticky close and action controls.

test-public-control-room.mjs checks stage ownership and disposal, seven desktop and mobile projections, one canonical map, and clickable directory placement outside the intended navigation overlay. It is not a browser screenshot or visual acceptance test. Actual public-only native workflow QA was completed against source commit `9179c2d708915fd4a1e6fd4d0afe73186f56c4f7`, on Mac mini M4 Pro at 1440 × 810 and 390 × 844. Direct Crowd Dx opened before Begin; closing restored the directory and keyboard focus, zero of four challenges and no physical visit. Begin then Guide moved the player from 11 m to 6 m; portrait close remained 44 × 44 CSS px and restored focus/paused guide. Zero observed console errors. Native WebGL canvas captures: [entry](screenshots/phase-public-experience-entry.png) and [campus](screenshots/phase-public-experience-campus.png). The HTML overlay was independently visually inspected but is not part of these canvas captures. This is a focused native smoke, not a complete replay of the historical D2 workflow suite.

## Circular stage refinement · native smoke

The next original public stage removes every window, skyline, wall and tile. It keeps the same public doctor and kiosk, stage floor height, camera framing, directory face interaction and compact navigation. A circular matte charcoal deck has a brass inlay and restrained cyan luminous edge, set against a near-black void. Two subtle procedural contact pools ground the existing actors; all 15 scene meshes use only cylinders, rings or circles, with no textures or additional props. The unchanged projection test covers seven viewports and the actor anchors remain inside the deck. Previous screenshots and native interaction results above are retained as earlier exact-runtime history.

The circular stage was natively rendered from public runtime commit c57169ca145acc99ab97d28526c2395f27fba182 on the Mac mini using a temporary source-side canvas-only capture hook and a 1440 × 810 stage viewport (pixel ratio 1). [Actual current circular entry capture](screenshots/phase-public-circular-entry.png) has SHA-256 8660bfce0e8201557f160ebe3e33671f5bbb538f486c0e53719fd970140a2337. No capture hooks or test server changes are included in the release. Native interaction smoke: tap the actual public kiosk, open the single planned directory, Play/read Crowd Dx, close and restore exact focus, zero challenge receipts, begin rounds, Guide from 11 m to 5 m, open current-position map with explicit guide pause, close and restore Map focus. The compact menu and scene were independently visually inspected; the PNG is canvas only, not a screenshot of the HTML overlay. The existing portrait projection tests passed; this focused repeat did not rerun native portrait interaction, console-log qualification, or the complete D2 release suite.

## Warm overhead lamp and gold wordmark · native smoke

The public-only circular stage now adds one original circular brass luminaire with a warm light above the title. A transparent, texture-generated gold wordmark uses a small medical cross, single-line tracked sans-serif title with explicit slash, small tracked sans-serif subtitle and fine rules on an angled invisible plane. No external art or private scanner is involved. The HTML heading remains available to assistive technology and in the 3D-failure fallback, while avoiding a second competing visible title in the main scene. The original public kiosk and clinician, circular deck, shared map and navigation remain intact. Responsive tests verify the actual projected four title corners and the lamp above it across seven viewports. Native capture is a separate gate.

Actual native smoke on Mac mini used exact public runtime 96066e152263d314576a09ca339aa94fa6c39106 and a temporary canvas-only capture hook at 1440 × 810 (pixel ratio 1). [Current titled entrance](screenshots/phase-public-titled-entry.png), SHA-256 0be0d9b30939501385a6584aebb1f62b20d81b9a1aa7757d432cb1813785f62d, displays the warm ring above the cross and single-line sans gold text. The visible menu and single semantic heading were independently checked. Native desktop actual kiosk → planned directory → résumé → close/restored résumé-button focus; Begin → Guide from 11 m to 8 m → live map reports guide paused. Native 390 × 844 portrait confirmed visible title, stage and menu; actual kiosk → directory → Close restores kiosk focus. This focused smoke is not the complete historical D2 native suite or a physical-phone test. The temporary capture instrumentation and server are excluded from release.
