# Local art production workflow

## Why the reset mattered
The early procedure generated the character and hospital from parametric shapes and iterated repeatedly on primitive anatomy, cloth and lighting. Refining head and hands was helpful, but the torso and clothes retained a mannequin silhouette. The 13-joint gait and repeated regression/testing effort were useful for stability, not sufficient for high-quality authored art. The first complete-body auto-fit experiment exposed torso/coat intersections and poor knee and arm proportions; it was rejected instead of integrating it. The visual bottleneck was modeling strategy, not Mac GPU capacity.

## What changed
1. Native Apple Silicon Blender 4.5.18 LTS was installed from the official Blender download, checked against its official checksum and app signing identity. Cycles uses the Metal device in isolated project rendering scripts.
2. Warm fixed-scene benchmark: 1440 × 810, 128 samples, seed 42, adaptive and denoise disabled; CPU 11.086 s, Metal GPU only 2.314 s, 4.79× for this specific scene. The small cold GPU test was slower due to first-kernel compilation. This does not measure browser frame rate, art authoring time, GPU utilization, or every possible scene.
3. Art quality gates moved before integration: actual matched renders, full figure/front/side/back and intended gameplay distance; reject flawed anatomy, finish only one substantial visual target.
4. Source quality: the MIT Rocketbox authored medical bodies provided a much stronger silhouette than further procedural shape changes. Openly licensed source geometry and materials are essential because browser-delivered GLBs and the public knowledge repository are redistributable. Standard stock-marketplace licenses may not permit that; no paid assets were purchased.
5. Only then integrate the asset, verify real geometry/skin/rig and motion, run native Mac browser checks, and preserve exact artifacts and negative evidence. A native visual test caught the omitted metallic factor defect; source hashes alone cannot demonstrate the correct appearance or actual mounted optional asset.

## Recreate the local benchmark
See [measured results](../qa/local-metal-benchmark/Local_Blender_Metal_Benchmark.md), [benchmark script](../qa/local-metal-benchmark/compare_cycles_1440.py), and [warm CPU](../qa/local-metal-benchmark/warm-1440/cpu.json) / [warm Metal](../qa/local-metal-benchmark/warm-1440/metal.json) data and images. Use a supported Apple Silicon Mac with an official Blender version and run from the repository root:

```sh
BLENDER=/path/to/Blender.app/Contents/MacOS/Blender
OUT="$(mktemp -d)"
"$BLENDER" --factory-startup -b assets/playable-doctor.blend --python qa/local-metal-benchmark/compare_cycles_1440.py -- cpu "$OUT"
"$BLENDER" --factory-startup -b assets/playable-doctor.blend --python qa/local-metal-benchmark/compare_cycles_1440.py -- metal "$OUT"
```

Run one initial Metal warmup before comparing a second larger render; do not run intensive inference and rendering concurrently. The benchmark scripts select the real Metal GPU and log device information. No global preferences need to change. [Blender GPU rendering documentation](https://docs.blender.org/manual/en/4.5/render/cycles/gpu_rendering.html).

The authored clinician result and source/rebuild are detailed in [Rocketbox release](rocketbox-release.md) and [asset provenance](../assets/rocketbox/README.md). 
