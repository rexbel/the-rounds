# Public visual parity release (December 25, 2026)

[Open the live public portfolio](https://the-rounds-portfolio.rexbelgarde.chatgpt.site). The hosted public edition is a visual and functional parity release, not the earlier lean, original-art edition archived in this repository.

**Subsequent release:** Public version 4 retains the identical 52 rendered assets and adds dedicated compact mobile arrival framing, typography and navigation. [Measured mobile arrival release and hosted fingerprints](public-mobile-arrival.md). Public version 5 keeps those exact rendered assets and improves mobile gameplay clarity with bounded, measured adaptive resolution and owned-character material tuning. [Mobile gameplay quality release, timing and fingerprints](public-mobile-gameplay-quality.md). Public version 6 adds six evidence-aware story cards and optional nonmusical sound while retaining all 52 rendered hashes. [Native story and sound behavior, test boundaries and release fingerprints](public-story-and-audio.md). Public version 7 adds localized entrance lighting and hero readability polish, preserving all 52 art hashes with modest visual gain rather than claiming concept parity. [Entrance lighting checks, remaining design gap and release fingerprints](public-entrance-lighting.md).

## Why and what changed

The portfolio's design goal is to communicate the experience of entering and walking through a clinical campus. The hosted release retains the full rendered arrival, environment, hospital geometry, character animation, real basement and rooftop routes, lighting, camera, walking, elevators, loading feedback and mobile asset selection. It removes owner-only material and uses fictional public exhibits. Public reading, review and discovery do not imply real clinical actions or treatment advice.

The independent original-art edition in this Git repository remains deliberately self-contained. It has its own original display, direct procedural room alternatives, physical campus exploration and tests. It is a useful reproducible foundation and predecessor, not a byte-for-byte clone of the visually richer hosted deployment.

## How we released and checked it

- 52/52 rendered runtime asset files matched the approved visual reference byte for byte: 44 GLBs and eight environment textures, totaling 251,231,255 bytes across all desktop and mobile variants. This is an inventory total, not an initial network download.
- 39/48 runtime JavaScript modules were unchanged from the visual reference. The remaining modules were changed for public content and privacy boundaries. Core geometry, character motion, lighting, navigation, loading and mobile behavior were preserved.
- Independent source and asset review checked privacy, exact rendered hashes, 415 embedded image metadata records, and removal of owner-only links and stored content. The retained full regression suite passed.
- Native desktop verification showed the full arrival and campus. At a 390 × 844 CSS viewport the public build navigated to the actual basement and rooftop, including elevator transit, loading feedback and return to the campus. These are physical 3D routes in the hosted edition, unlike the original archive's direct procedural alternatives.
- Publication and no-account anonymous access were verified at the live public URL. The separate owner-only edition remained unchanged.

This is focused native desktop/browser-mobile verification, not physical phone hardware testing or a numerical visual similarity score. Earlier README canvas images remain accurately labeled as original-edition native captures rather than presented as this release's visuals.

## Asset verification and reproducibility

The [rendered asset inventory](rendered-asset-manifest.json) records the exact SHA-256 and byte length for every verified render file. Opaque content-derived IDs intentionally omit filenames, discovery spoilers and direct download locations. The full runtime path map remains part of the separately authorized runtime source, not this public Git archive. The inventory does not provide or grant redistribution rights to third-party artwork; individual rights and attribution terms still apply.

For developers with authorized, locally available visual-parity source and optimized runtime assets, place those assets according to that source's runtime path manifest, run its locked dependency installation, retained tests and production build, then verify the resulting asset directory against the inventory before serving it as static files. The public archive does not include those additional runtime files, donor downloads, Blender authoring files or the separate source history. A local copy of this Git repository alone rebuilds the original edition, not the exact hosted parity release. Use the following verification snippet with an authorized built runtime directory containing the visual assets:

```sh
python3 - /path/to/authorized/dist <<'PY'
import collections, hashlib, json, pathlib, sys
dist = pathlib.Path(sys.argv[1])
expected = collections.Counter(
    (entry["sha256"], entry["bytes"])
    for entry in json.loads(pathlib.Path(
        "docs/rendered-asset-manifest.json").read_text())["assets"]
)
actual = collections.Counter()
for folder in ("models", "environment"):
    for file in (dist / folder).rglob("*"):
        if not file.is_file():
            continue
        digest = hashlib.sha256()
        with file.open("rb") as stream:
            while chunk := stream.read(1024 * 1024):
                digest.update(chunk)
        actual[(digest.hexdigest(), file.stat().st_size)] += 1
if actual != expected:
    raise SystemExit("Asset inventory differs; do not promote this build")
print("52/52 rendered asset files match")
PY
```

A matching hash inventory confirms asset bytes, not correct routes, animation, HTML, or a complete reproducible source build. Keep the separate source manifest and behavioral gates with the authorized release. The original public edition remains independently reproducible with `npm ci`, `npm test` and `npm run build` as described in the [README](../README.md).
