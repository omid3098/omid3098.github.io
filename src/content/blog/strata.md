---
title: "Strata: Conservative Temporal Raycasting in WebGPU"
date: 2026-12-24
tags: [rendering, webgpu, graphics, shaders, benchmark, technical-artist]
description: "An interactive WebGPU volume viewer with a 16 B/px conservative temporal isosurface raycaster, a progressive path tracer, and honest 3-way GPU benchmarks."
meta: "WebGPU · 2026"
translation: "strata-fa"
image: "/assets/img/blog/strata/cover.jpg"
---

<div class="strata-demo" data-pagefind-ignore="all">
  <video
    controls
    playsinline
    preload="metadata"
    width="1280"
    height="720"
    poster="/assets/img/blog/strata/cover.jpg"
    aria-label="30-second walkthrough of Strata running live in WebGPU: Human Foot CT, Reuse Lens, Engine Block CT, Bonsai Tree CT, Aerospace Gyroid, Visual Controls, and Benchmarks"
  >
    <source src="/assets/video/blog/strata-demo.mp4" type="video/mp4" />
  </video>
  <div class="strata-demo-bar">
    <span>Live WebGPU viewer (requires a WebGPU browser)</span>
    <a class="strata-demo-cta" href="https://strata.omid-saadat.com/" target="_blank" rel="noopener noreferrer">Open strata.omid-saadat.com <span aria-hidden="true">&rarr;</span></a>
  </div>
</div>

## Idea:

When you drag a density slider through a CT scan or an implicit CAD volume, the surface changes on every frame. Traditional Marching Cubes has to rebuild millions of triangles on each step, which eats hundreds of megabytes of VRAM and quickly drops below 60 fps on integrated GPUs. Direct raycasting avoids the mesh, but when the threshold drops and new outer layers appear in front of the old hit, a simple depth cache goes stale and misses the closer surface.

I built **Strata** to test whether a fixed, small per-pixel history buffer can speed up live isosurface peeling without ever returning a stale hit, and to pair that engine with a clean interactive WebGPU showcase you can inspect yourself at [strata.omid-saadat.com](https://strata.omid-saadat.com/).

## Two engines on one 4³ grid:

Strata ships with three real CT scans (Human Foot, Engine Block, Bonsai Tree) and a generated `256³` Aerospace Gyroid. Under the hood, two separate WebGPU engines share the exact same raw volume and `4 × 4 × 4` min/max brick acceleration grid:

![Engine Block CT and Bonsai Tree CT rendered with Strata's progressive Cinematic volumetric path tracer](/assets/img/blog/strata/cinematic-specimens.jpg)
_Engine Block CT and Bonsai Tree CT in Cinematic mode at 96 samples per pixel, showing multi-layer density shading._

- **Cinematic** is the default viewing mode. It is a progressive volumetric path tracer using brick-accelerated Woodcock delta tracking, softbox shadows, and multi-layer scattering. Leave the camera still and it accumulates up to `96 spp` (then stops submitting GPU work); orbit or peel and it restarts cleanly. Because it renders multiple translucent layers together rather than one hard surface, it is labeled `Path tracer` in the viewer and sits outside the single-isosurface benchmark.
- **Strata** is the conservative temporal isosurface raycaster. It renders a single sharp surface at the active threshold using exact trilinear cubic root isolation, reusing `16 B/px` of per-pixel history whenever the camera stays fixed and bypassing history cleanly when you orbit.

![Cinematic Human Foot CT with the live Visual Controls drawer open for Skin, Tissue, and Skeleton layers](/assets/img/blog/strata/visual-controls.jpg)
_Visual Controls lets you edit layer ranges, colors, scattering, lighting, and backdrop live, or switch to Neutral grayscale to reveal the scanner bed._

Open **Controls** in the live viewer to adjust each layer's density range, color, scattering, lighting, or backdrop. Hit **Neutral** to strip illustrative colors down to grayscale density shading and inspect the raw scanner bed.

## Inside the 16-byte cache:

The tricky direction for any temporal isosurface cache is **peeling out** (lowering the threshold). When the threshold increases, the surface recedes, so resuming from the previous hit cell is easy. When the threshold drops, a brand-new layer of skin, metal, or foliage can suddenly materialize *closer* to the camera than the bone or core you hit last frame.

To prevent stale hits, Strata packs a two-tier conservative visibility record into `16 B/px` (`vec4<u32>`, fixed at `14.06 MiB` at `1280×720`) along with conservative prefix upper bounds over the `4³` brick grid. On the next frame, each pixel checks whether any brick in front of its cached depth can possibly exceed the new threshold:

![Strata Reuse Lens on Human Foot CT showing Reused pixels in green, Resumed pixels in amber, and freshly Traced pixels in coral, with 14.1 MiB cache](/assets/img/blog/strata/reuse-lens.jpg)
_Reuse Lens during peeling on Human Foot CT: green pixels solve locally in the previous cell, amber pixels resume from a safe prefix point, and coral pixels trace fresh where new foreground surfaces appear._

Switch to **Strata** mode and turn on **Reuse Lens** in the live demo to see this decision per pixel:
- **Green (Reused):** the surface stayed inside the previous cell and no foreground brick can intersect the new threshold.
- **Amber (Resumed):** the ray skips empty space safely up to a certified prefix bound before resuming traversal.
- **Coral (Traced):** a closer brick became active at the new threshold, so the pixel traces fresh from the volume entry.

Across `3,847` audited frames per GPU (all four volumes, four workloads, 240 frames each, plus seven adversarial trap frames built specifically to expose newly appearing foreground surfaces), Strata produced **0 stale foreground or background errors**, **0 classification errors**, and **0.0 max voxel depth error** against an independent cold raycast.

## Benchmarks on Radeon RDNA-2:

Rather than cluttering the comparison with five or six academic variants, the final benchmark compares only the **three practical single-surface renderers** on a consumer integrated GPU (**AMD Radeon RDNA-2**, Windows Chromium WebGPU, `1280×720`, `10 ns` hardware GPU timestamps, `p95` GPU pass time over `3` repeats × `240` frames): **Strata**, **Direct (Warm)** (hierarchical raycasting with a `4 B/px` previous-hit depth cache), and **Marching Cubes** (GPU brick compaction and triangle extraction, reusing its mesh during fixed-layer orbit).

<img class="strata-wide" src="/assets/img/blog/strata/benchmark-radeon-gpu.svg" alt="AMD Radeon RDNA-2 1280x720 GPU p95 pass time chart comparing Strata, Direct (Warm), and Marching Cubes across Peeling out, Peeling in, Jumping, and Orbit workloads" width="960" height="680" />

_AMD Radeon RDNA-2 (`1280×720`, GPU `p95 ms`, lower is better). The dashed line marks the `16.7 ms` (60 fps) GPU budget._

Here are the exact Radeon RDNA-2 `p95` pass times in milliseconds:

| Specimen | Workload | Strata | Direct (Warm) | Marching Cubes |
|---|---|---:|---:|---:|
| Human Foot CT | Peeling out | **2.81 ms** | 4.20 ms | 21.27 ms |
| | Peeling in | **1.90 ms** | 2.12 ms | 20.88 ms |
| | Jumping | **3.20 ms** | 3.97 ms | 21.50 ms |
| | Orbit (fixed) | 5.84 ms | 5.28 ms | **4.30 ms** |
| Aerospace Gyroid | Peeling out | **3.15 ms** | 4.37 ms | 19.46 ms |
| | Peeling in | **2.14 ms** | 2.36 ms | 19.36 ms |
| | Jumping | **3.97 ms** | 5.06 ms | 20.21 ms |
| | Orbit (fixed) | 4.71 ms | **4.66 ms** | 6.58 ms |
| Bonsai Tree CT | Peeling out | **3.34 ms** | 4.45 ms | 12.06 ms |
| | Peeling in | 2.43 ms | **2.41 ms** | 11.69 ms |
| | Jumping | **3.36 ms** | 4.26 ms | 6.40 ms |
| | Orbit (fixed) | 3.55 ms | 3.59 ms | **2.49 ms** |
| Engine Block CT | Peeling out | **2.47 ms** | 3.07 ms | 7.61 ms |
| | Peeling in | 1.86 ms | **1.82 ms** | 6.08 ms |
| | Jumping | **2.19 ms** | 2.93 ms | 5.67 ms |
| | Orbit (fixed) | 3.06 ms | 3.08 ms | **2.83 ms** |

On changing layers, Strata runs **`3.1×` to `11.0×` faster** than GPU Marching Cubes while peeling (`1.9×` to `6.7×` faster when jumping between layers). Marching Cubes breaks the `16.7 ms` (60 fps) frame budget on both Foot (`20.88` to `21.50 ms`) and Gyroid (`19.36` to `20.21 ms`), while Strata stays between `1.86` and `3.97 ms`. Against Direct (Warm), Strata cuts GPU pass time by **`20%` to `33%`** (`0.60` to `1.39 ms`) when peeling outward and **`19%` to `25%`** when jumping between layers.

<img class="strata-wide" src="/assets/img/blog/strata/benchmark-memory.svg" alt="Working memory footprint comparison at 1280x720: Strata fixed 14.1 MiB, Direct Warm fixed 3.5 MiB, and Marching Cubes peak mesh 79.0 to 253.1 MiB" width="960" height="320" />

_Working memory at `1280×720` (excluding shared volume and brick buffers). Strata stays fixed at `14.06 MiB`, `5.6×` to `18.0×` smaller than peak Marching Cubes meshes._

## Where the baselines win or tie:

Temporal raycasting is not a free lunch in every regime, and the live **Benchmark** drawer inside the app reports the trade-offs openly:

![Aerospace Gyroid 256³ lattice rendered at 96 samples per pixel](/assets/img/blog/strata/gyroid-lattice.jpg)
_Aerospace Gyroid (`256³` generated lattice): the one model dense enough that raycasters beat cached Marching Cubes even during fixed-layer camera orbit._

- **Fixed-layer camera orbit:** Once the threshold stops moving, Marching Cubes caches its triangle mesh and simply rasterizes it. On Radeon RDNA-2, cached Marching Cubes wins on all three CT scans (`Foot 4.30` vs `5.84 ms`, `Bonsai 2.49` vs `3.55 ms`, `Engine 2.83` vs `3.06 ms`). Only on the dense `Gyroid` lattice (millions of triangles) do the raycasters stay ahead (`4.66` to `4.71 ms` vs `6.58 ms`).
- **Peeling inward on Engine and Bonsai:** Because Direct (Warm) can already resume inside the previous hit cell when the threshold rises monotonically, it essentially ties Strata on Bonsai (`2.41` vs `2.43 ms`) and Engine (`1.82` vs `1.86 ms`), while Strata keeps a `0.22 ms` edge on Foot and Gyroid.
- **Memory vs Direct (Warm):** Direct (Warm) only stores a `4 B/px` depth cache (`3.52 MiB` at 720p), compared to Strata's `16 B/px` (`14.06 MiB`).
- **Datacenter cross-check (NVIDIA Tesla T4):** I ran the same locked benchmark on a Linux Chromium Tesla T4 (`5` repeats × `3` angles × `240` frames). Strata again passed `0` stale errors across all `3,847` audited frames, beat Marching Cubes on `36/36` changing-layer sweeps (`2.49×` to `36.42×` faster), and cut descending GPU time by `22.6%` to `45.6%` against direct raycasting. However, my original broad hypothesis (beating every Direct variant by `>= 20%` and `>= 1 ms` in all directions) **failed** on the T4: `256³` raycasting already finishes in under `2 ms` there, ascending sweeps tie with Direct (Warm), and cached Marching Cubes still wins `9/12` fixed-layer orbits.

## Live demo and credits:

You can explore all four volumes, toggle **Reuse Lens**, tweak **Visual Controls**, and open the recorded **Benchmark** charts at [strata.omid-saadat.com](https://strata.omid-saadat.com/). Interactive rendering uses WebGPU; on browsers without WebGPU, the page falls back to a static preview and keeps the Benchmark charts readable.

Strata is a private project for now, so the source code is not public.

The three CT scans come from the [Open SciVis datasets](https://github.com/InsightSoftwareConsortium/OMEZarrOpenSciVisDatasets) (originally distributed via `volvis.org`), streamed as `10.41 MiB` of gzip-compressed raw volumes (`40 MiB` decoded):

- **Human Foot CT** (`256 × 256 × 256`): Philips Research, Hamburg, rotational C-arm X-ray
- **Engine Block CT** (`256 × 256 × 128`): General Electric
- **Bonsai Tree CT** (`256 × 256 × 256`): S. Roettger, VIS, University of Stuttgart
- **Aerospace Gyroid** (`256³` uint16): generated locally inside the viewer
