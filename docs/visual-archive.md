# Visual archive: from concept to real-time scene

## Latest D2 scanned slate correction

![Actual native matched before/after wet slate crops](screenshots/d2-native-target-crops.png)

Left is the accepted D1b baseline; right is D2. Actual camera-matched captures show visible physical joints and more irregular damp slate reflection while retaining the existing geometry and foliage. [Full matched native frames](screenshots/d2-native-matched-full.png) · [D2 evidence and reproduction](d2-scanned-slate.md).

## Earlier D1b material correction

![Matched 100% actual native before/after target crops](screenshots/d1b-native-target-crops.png)

Baseline on the left, D1b on the right. Three exact matched view-pairs document the scoped ceiling/fascia and glass correction. [Full native frames](screenshots/d1b-native-matched-full.png) · [D1b material evidence and verification](d1b-glass-ceiling.md).

## Completed campus source milestone

![Authored clinician in retained Golden courtyard](screenshots/rocketbox-game.png)

*Actual prior authored-clinician courtyard, retained by the completed campus.*

![Actual teaching ward with Crowd Dx](screenshots/campus-crowd-dx.png)

![Actual product operations exhibit](screenshots/campus-molt.png)

![Actual innovation lab](screenshots/campus-landingpad.png)

The final three images are actual completed-campus native captures, not concepts. See the [current acceptance evidence](campus-completion.md), [authored clinician](rocketbox-release.md), and [Golden entrance subjective comparison](golden-entrance-visual-gate.md). The archive below is historical.

All runtime images below are actual canvas captures from native Chrome with Apple M4 Pro Metal on Rex's Mac mini, High quality, not generated UI images. Crops were not altered; WebP derivatives are resized proportionally for repository browsing. Raw captures are retained separately by the project owner.

## Target, not a screenshot

![Approved aspirational Blue Hour concept](screenshots/00-approved-concept.webp)

Original generated design reference used to guide art direction. Photo-quality lighting, an organic human, layered urban depth and wet stone were aspirational. It was never rendered as an image backdrop or represented as the playable build.

## 1. Initial native GPU checkpoint

![Blue Hour prior to the irradiance lighting pass](screenshots/01-blue-hour-before-lighting.webp)

Commit [a8791a2](https://github.com/rexbel/the-rounds/tree/a8791a282f05661df032ea6cc64874e9a9a2ba72). Original hospital, doctor, detailed landscape and curved entry; material depth still uneven.

## 2. Geometry-aware lighting

![Blue Hour after baked court illumination](screenshots/02-irradiance-lighting.webp)

Commit [8d7ad20](https://github.com/rexbel/the-rounds/tree/8d7ad2087d75f17d66924ce1cb168814317dbd72). Warm local pools, clearer glazing, more believable contact shading; physically verified after cloud software WebGL became too slow for reliable QA. Native High route remained ~60 FPS.

## 3. Layered street context

![Blue Hour layered streetscape](screenshots/03-layered-streetscape.webp)

Commit [082b66d](https://github.com/rexbel/the-rounds/tree/082b66d986a92a1f3eab888a4ef19b4fd6875864). Setback ward wings, deeper frames, side buildings, overhead foliage, varied reflections. Local Qwen-assisted planning, no paid image generation.

## 4. Three-quarter arrival

![Blue Hour three-quarter arrival with rear-facing taxi](screenshots/04-three-quarter-arrival.webp)

Commit [ee72262](https://github.com/rexbel/the-rounds/tree/ee7226224a5a51fbb7e68c85780605f4b16559e0). Angled composition, actual bending west street, windowed side wall, taxi taillamps and reflected red streaks. Native route held 59.4–60.1 render submissions/s. The nearest lamp clips the far left on widescreen; photo realism and motion remain work in progress.

The images show visible progress and limitations; they are not an objective 90% similarity calculation.
