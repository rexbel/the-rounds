# Native Mac mini Blender art pipeline — verified

## Configuration
- Mac mini (Mac16,11), Apple M4 Pro, 12 CPU cores, 16 GPU cores, 48 GB unified memory, Metal supported.
- Official Apple Silicon Blender 4.5.18 LTS installed in the user Applications folder. Official DMG SHA256 verified; Apple strict/deep code signature valid, Developer ID Stichting Blender Foundation, team 68UA947AUU, build 4b433dc91dcc.
- Project-specific environment uses dedicated Blender config/scripts/data directories. Cycles selected the actual `Apple M4 Pro (GPU - 16 cores)` Metal device with CPU disabled for the GPU runs; no global preferences changed.
- Existing accepted hero .blend opened in memory and rendered with identical camera, neutral plane and three area lights, fixed seed 42 and 32 or 128 samples, adaptive sampling and denoise disabled. Original asset SHA256 f098219a97776e418f7842fc6c6b5301a288d71c4caa2fb567357adb55e113ca unchanged.

| Test | CPU | Metal GPU only |
| --- | ---: | ---: |
| 640 × 360, 32 samples (first GPU compile) | 0.605 s | 29.818 s |
| 1440 × 810, 128 samples (warm kernel cache) | 11.086 s | 2.314 s |

Warm test speedup: **4.79×** for this exact scene, not a promised general speedup. The first GPU run compiled 66 kernels; the first-render startup cost dominates tiny scenes. Both CPU and GPU renders succeeded. This measures Cycles render wall time through image save, not GPU utilization, scene authoring time or browser FPS.

No local inference model was running when checked. No paid tool, runtime source modification or deployment.
