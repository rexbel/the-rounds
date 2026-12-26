# Public portfolio stories and optional sound

**Archive status:** Public version 6 deployed December 26, 2026 at 00:00:18 UTC and anonymously verified. This record describes the hosted public visual-parity runtime, not a replacement for the independently reproducible original-art Git repository.

## Why

An immersive 3D portfolio should let a visitor understand how its builder approaches a problem, not just discover a collection of objects. The new story cards provide a compact explanation of the problem, role, evidence and outcome limits beside the existing exhibits. Optional interaction sound adds spatial presence without sacrificing silent accessibility or misrepresenting the environment as real clinical care.

## Six evidence-aware stories

| Exhibit | Public story boundary |
| --- | --- |
| Enlace | Evidence-first care transition prototype. Public design-system and bilingual handoff contributions are verifiable through [PR #20](https://github.com/General-Catalyst-Team-11/hackathon-project/pull/20) and [PR #21](https://github.com/General-Catalyst-Team-11/hackathon-project/pull/21). This does not establish production clinical impact. |
| Crowd Dx | A solo prototype and scope/execution example, not evidence of real-world adoption or diagnostic validity. |
| LandingPad | Source/demo of a human-reviewed travel recovery workflow; no live booking or claim of production outcomes. |
| MOLT | Public illustrative editorial information architecture, not a disclosure of the separate implementation or private work. |
| B1 | Public illustrative evidence review and experimentation exhibit with fictional data. |
| Rooftop | Public illustrative idea prioritization exhibit; fictional scenarios, no real plans or private records. |

Each card separates the problem, the builder's role, inspectable evidence, and the limits of the outcome. The public version includes only authorized professional/project content and separately cleared public evidence. Existing fictional challenges, physical exhibit visits, and discovery logic retain their own state and rules. Reading a story does not complete a challenge, award a physical visit, or create a real clinical action.

## Original nonmusical sound

The optional experience is made from local, procedurally generated white noise shaped by filters and short envelopes. No musical composition, melody, recognizable hook, third-party audio sample, microphone, streaming service, or external audio download is used. The browser creates its audio context only after an explicit visitor gesture.

- Sound is off on every new visit. Arrival and world settings offer a clearly labeled pressed-state toggle; settings include volume with a session-only default of 35%.
- Master gain is bounded at 0.20 before the volume multiplier, with at most four concurrent foreground voices. A single room-tone loop is separate from those short voices.
- Courtyard wind and interior/level room tone are subtle filtered noise, not alarm-like signals. Steps are driven by actual measured movement, approximately 0.62m per contact, not an animation timer; rejected movement, teleport/reset and idle do not manufacture steps.
- Accepted UI actions use restrained short cues. Opening a map or modal and elevator travel stop the continuous room tone and steps; only accepted UI/elevator interactions generate their own brief cue. Hidden, fallback, muted or unavailable audio remains silent. Re-enabling is session-only and uses the visitor's explicit opt-in. Audio does not change movement, loading, room logic or clinical decisions.
- Unsupported APIs and failures remain graceful. Transactional cleanup handles partial graph construction, connection and source-start errors, including stale asynchronous resume.
- The diagnostic record is available only on loopback with explicit QA mode; it contains bounded ephemeral state/counters incremented after successful scheduling, not visitor identifiers, remote telemetry or persisted preferences.

## Verification and reproduction

The original-art Git repository remains a standalone foundation; the hosted parity release requires separately authorized runtime source and optimized assets to rebuild exactly. The [asset inventory](public-v3-asset-digests.json) remains 52/52 byte-identical, totaling 251,231,255 bytes; the complete static outputs are approximately 250.66 MiB, not an initial download estimate.

Public source and compiled privacy/security review passed. Deterministic unit tests cover default silence and absence of context creation, explicit opt-in, volume/gain and voice caps, actual-distance foot contacts, idle/teleport rejection, cue throttling, pause/mute/re-enable, hidden enable rejection, unsupported audio, failed graph creation/connection/start and stale resume. Pressure and negative controls check only actual successful events and bounded concurrent voices. Existing retained full core and motion tests, focused audio and story tests, and public source/compiled security review passed.

### Reusable native acceptance

1. Start from a fresh public visitor session without clicking sound. Confirm no audio-context construction, no ambient source and no sound events. Direct résumé, story, challenge and movement controls must work.
2. Open sound explicitly, check pressed state and actual running context, then use volume and mute. Verify mute stops the continuous and scheduled sounds; a fresh visit defaults to off even if the preceding session opted in. Confirm no external audio requests or stored preference.
3. Walk, stop, guide, and switch floors using actual collision-resolved movement. Inspect successful step counters and cues only during real actions, no idle/teleport events, no voice-count overflow. Confirm short cues are not alarms or musical sounds.
4. Verify directory and story/dialog opening pauses ambience and footsteps, with no fabricated loading or challenge progress. Check lift start/travel/end and return, cancellation, map/modal closes and focus restoration. Hidden tab, failure fallback and unavailable audio must remain silent.
5. Check arrival controls and accessible settings on 320 × 568, 375 × 667, 390 × 844, 844 × 390 and desktop. Confirm the added toggle has a minimum 44px target, volume fits, and story cards remain scrollable without clipping existing actions.
6. Test each story's public-only text and evidence links; validate distinct role/evidence/outcome limit and no outcome/adoption/clinical claim beyond supplied evidence. Complete an existing synthetic challenge separately and confirm story reading has not changed its record or the physical visit.
7. Test the exact public compiled artifact, compare all 52 rendered hashes, verify anonymous HTTPS and final release source/JS/CSS fingerprints. A native browser viewport does not replace physical handset or assistive-technology qualification. Archive actual screenshots only if exportable; never substitute mockups or mislabeled historical images.

## Final native observations and hosted release

Native browser checks on the Mac mini verified all six direct stories, their public-only content and evidence boundaries. The existing Crowd Dx local interaction worked. Collapsing the direct Enlace story and reviewing its evidence left physical rounds unchanged. A subsequent actual physical Enlace guide and case review completed the rounds.

| Native check | Observed result |
| --- | --- |
| Fresh visit | Audio context uncreated, zero ambient loops and cues |
| Explicit Sound on | Running context, one ambient loop, one confirmation cue |
| Actual physical Enlace guide | 38 step events, one door cue |
| Open directory during physical guide | Scene paused, zero ambient loops; counts unchanged while paused |
| World settings volume | 0%, 100%, and 35% accepted; mute suspended the context and stopped ambience; re-enabling ran the context |
| Actual B1 physical roundtrip | Two lift-start and two lift-end cues; ambience paused during lifts and restored after; no teleport step events |
| Compact entry direct-action targets | 71 × 44px at 320-pixel width, 85 × 44px at 375-pixel width, 83 × 44px in compact landscape with controls separated on the right |
| Desktop | Existing visual composition preserved |

The captured diagnostic states and counters reflect actual successfully scheduled Web Audio nodes. Direct listening/acoustic quality, system-output capture and a real hidden-tab event were not verified in native QA; hidden-state behavior passed source and deterministic unit checks. No claim is made about physical iPhone Safari, hearing accessibility or handset acoustic behavior. Native visual observations could not be exported as repository screenshot files, so none is substituted or fabricated.

- Public version 6 hosted source commit: `ae18210c6e7adc788b35b7562830e72da88d6296`
- JavaScript SHA-256: `b416270b243fbdc05636fe0079bdd33f762e24ab53055557af67acf036275684`
- CSS SHA-256: `a2ba909c79c6c985cb3aee6fe22a992a3adebd2fb9f9663a70399af1fe7c5de1`
- Anonymous HTTPS: HTTP 200 at the [existing public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site).
- Both approved rendered asset sets match all 52 exact hashes, 251,231,255 art bytes. Static build approximately 250.66 MiB.

The hosted commit identifies the verified public artifact, not a commit in this independently reproducible original-art source archive. The separate owner-only edition retained its audience and is not linked or distributed here.
