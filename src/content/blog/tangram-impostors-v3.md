---
title: "Tangram 6+1 v3: Adaptive 3 to 6 Triangle Impostor Cutouts"
date: 2026-12-06
tags: [rendering, shaders, impostors, webgl, graphics, technical-artist]
description: "Freeing octahedral tree impostors from horizontal trapezoid bands into 3 to 6 triangle ear-triangulated hulls cuts 32% to 42% more empty sky and removes the overhead conifer crossover."
meta: "WebGL2 · 2026"
featuredPin: 2
repoUrl: "https://github.com/omid3098/tangram-impostors"
translation: "tangram-impostors-v3-fa"
image: "/assets/img/blog/tangram-impostors-v3/cover.jpg"
---

<div class="tangram-embed" data-pagefind-ignore="all">
  <iframe
    src="/demos/tangram-impostors-v3/index.html?embed=1&lang=en&theme=dark"
    title="Interactive Tangram 6+1 v3 octahedral impostor demo"
    loading="eager"
    allow="fullscreen"
  ></iframe>
  <div class="tangram-embed-bar">
    <span>Live WebGL2 demo (v3)</span>
    <a href="/demos/tangram-impostors-v3/?lang=en&theme=dark" target="_blank" rel="noopener noreferrer" data-astro-reload>Open full screen</a>
  </div>
</div>

## What changed in v3:

In the [previous v1 write-up](/writing/tangram-impostors/), **Tangram 6+1** trimmed octahedral tree impostors using 1 to 3 stacked horizontal trapezoids (`2` to `6` active triangles) plus a 1-triangle **Far1** LOD below `18 px`. That beat a 16-triangle star fan on average across all three test trees, but locking every cut to horizontal bands left pockets of sky around leaning limbs and lost to Star 16 when looking straight down at a round conifer crown.

**Tangram 6+1 v3** removes the horizontal band constraint while keeping the exact same ceiling of at most 6 triangles. Each lookup row now stores an adaptive `3` to `6` triangle simple polygon (`5` to `8` free vertices, ear-triangulated with every corner at least `18°`) and packs into `20 B/row` (`6 × RGBA16UI` on the GPU, `1` texel per triangle). The CPU-generated atlas and baked cutout lookup table are byte-for-byte identical across desktop and mobile.

Spin the tree above, toggle **Wire** to inspect the free-vertex mesh, or switch between Broadleaf, Conifer, and Windswept. To benchmark your own GPU, open the <a href="/demos/tangram-impostors-v3/?lang=en&amp;theme=dark#forest" data-astro-reload>50k Forest view</a>.

<video class="tangram-video-wide" controls playsinline preload="metadata" width="1280" height="720" poster="/assets/img/blog/tangram-impostors-v3/video-poster.jpg" aria-label="23-second visual comparison between Tangram 6+1 v1 and v3"><source src="/assets/video/blog/tangram-v3-vs-v1.mp4" type="video/mp4" /></video>

_23-second comparison reel: Broadleaf shear at 51°, all three species at 51° alongside upper-hemisphere means (empty sky and total shaded card), and the 85° overhead Conifer shear. In the pictured 51° views, Broadleaf, Conifer, and Windswept cut empty sky by 33%, 35%, and 39% (17%, 19%, and 25% of total shaded card)._

## Freeing the triangles from horizontal bands:

Horizontal trapezoids work well on a symmetric upright trunk, but trees bend, flare, and overhang. Whenever a branch sticks out on one side, a horizontal band has to stay wide all the way across that height slice, shading empty sky on the opposite side.

![Camera-matched Broadleaf comparison showing v1 horizontal trapezoid bands beside the tighter v3 6-triangle free-vertex cutout](/assets/img/blog/tangram-impostors-v3/broadleaf-v1-vs-v3.jpg)
_Camera-matched 18° Broadleaf view: v1 horizontal trapezoids (left) versus v3 free-vertex triangles (right)._

Letting the `5` to `8` hull vertices move freely lets a single slanted edge trace the trunk base, tuck under lower boughs, and wrap the crown tightly. Averaged across far-tier upper-hemisphere views (before runtime MSAA padding), v3 cuts total shaded card area by **18%**, **17%**, and **26%** for Broadleaf, Conifer, and Windswept, respectively. It cuts the empty sky still shaded by v1 by **38%**, **32%**, and **42%** in the same order. Across tested `4× MSAA` views, v3 clips `0 px` of foliage.

| Species | Tree fill | v1 shaded | v3 shaded | Card cut | Empty sky cut |
|---|---:|---:|---:|---:|---:|
| Broadleaf | 28.5% | 54.0% | 44.4% | -18% | -38% |
| Conifer | 20.0% | 43.1% | 35.7% | -17% | -32% |
| Windswept | 13.8% | 34.7% | 25.9% | -26% | -42% |

Every baked triangle is also held to a `>= 18°` minimum corner angle (`0` slivers across all three species). That angle floor keeps runtime MSAA miter offsets bounded and avoids long skinny triangles that waste 2×2 pixel helper quads on modern GPUs.

![Tangram 6+1 v3 Broadleaf hero cutout with six cyan fitted triangles](/assets/img/blog/tangram-impostors-v3/cover.jpg)
_Broadleaf in v3: six fitted triangles follow the trunk, indent below the lower limbs, and keep every corner at or above 18°._

Because the vertex count adapts from `3` to `6` triangles per view, simpler silhouettes drop unused triangles automatically while asymmetric canopies spend all 6 triangles where empty sky would otherwise leak in.

![Broadleaf, Conifer, and Windswept side by side wrapped in Tangram 6+1 v3 free-vertex wireframes](/assets/img/blog/tangram-impostors-v3/species-strip.jpg)
_All three test species in v3: Broadleaf, Conifer, and Windswept wrapped in adaptive 3 to 6 triangle hulls._

## Closing the 85° overhead conifer gap:

In v1, looking almost straight down at a Conifer was the one exception where Star 16 covered less area. At `85°`, the silhouette turns roughly circular. In the view below, v1's horizontal-band family collapses to one wide band made of two triangles, while v3 follows the canopy with four free-vertex triangles. V1's mean shaded area peaked at `52.5%` at `80°`.

![Conifer at 85 degrees from the same camera angle. V1 shades 44.0% with one band and v3 shades 32.6% with four triangles.](/assets/img/blog/tangram-impostors-v3/conifer-85-v1-vs-v3.jpg)
_At 85°, shaded area averaged across 48 far-tier azimuths drops from 44.7% in v1 to 31.3% in v3. In the single pose shown, v1 shades 44.0% with one wide band (two triangles), and v3 shades 32.6% with four triangles._

With free vertices, up to 8 boundary points approximate a round overhead canopy directly instead of boxing it into horizontal slabs. On the 48-azimuth far-tier Conifer mean at `85°` (`19.1%` tree fill), v3 drops shaded card area from **`44.7%` down to `31.3%`**, beating Star 16 (`38.3%`) as well and eliminating the overhead crossover completely.

## Inside the 20-byte LUT and 1-texel shader:

The atlas layout stays the same `8×8` hemi-octahedral grid (`64` tiles at `256 px`, `4 px` gutter) described in the [v1 write-up](/writing/tangram-impostors/), with two targeted changes for tighter fits:

- **Finer `28×28` lookup table.** Subdividing the `7×7` atlas cells `4×` gives `1,568` upper-hemisphere rows and `112` below-horizon rows per distance tier. Conifer and Windswept use two tiers (`>= 6R` far and `2.35R` to `< 6R` near) for **`3,360` rows**. Broadleaf adds a closer upper-hemisphere split at **`3.4R`** for **`4,928` rows**, keeping perspective shift tight at close range.
- **Tighter `A2C` cutoff (`0.37`).** Under blended alpha-to-coverage, v3 uses an alpha cutoff of `0.37` (`A2C_ALPHA_MIN`) instead of v1's `0.01`, trimming barely visible halo texels that used to push cutouts outward.

Each baked Tangram v3 row fits in **`20` bytes** on disk: `16` bytes for up to `8` quantized `(x, y)` vertices in `[-0.25, 1.25]` plus one 32-bit little-endian ear-tree word (`triCount - 3` in bits `0..1` and up to five 6-bit parent-edge pairs in bits `2..31`). A sentinel word of `0xFFFFFFFF` marks an uncertified row and falls back to the 2-triangle card. Far1 stays an `8`-byte row (`896` rows in the comparison table).

![Tangram 6+1 v3 lookup-table layout showing 20 packed bytes per row, 6 RGBA16UI GPU texels, and the 8-byte Far1 row](/assets/img/blog/tangram-impostors-v3/lut-layout.svg)

_Packed 20-byte Tangram v3 row, its 6 × RGBA16UI GPU upload layout (1 texel per triangle), and the 8-byte Far1 row._

At startup, the engine validates both coarse and fine atlas certificates against the live atlas bytes, then expands each valid `20`-byte row into **`6 × RGBA16UI`** texels (`(v0, v1, v2, count | (mask << 3))`). That layout keeps the vertex shader branch-light and cheap: each vertex runs **one `texelFetch`** for its triangle index, unpacks all three corners to compute miter normals, and expands only outer silhouette edges by the runtime MSAA guard while shared internal seams keep just a `1/1024` overlap.

## Identical cutouts across desktop and mobile GPUs:

Hardware GPUs do not all rasterize tiny foliage triangles identically along pixel centers. When an engine bakes an octahedral atlas on the GPU at load time, slight driver differences between desktop D3D11 and mobile tile-based GPUs can shift edge alpha by a pixel and trigger certificate fallbacks.

In v3, `src/core/atlas-raster.ts` rasterizes the 64-view atlas on the CPU with the same four rings of edge bleed. The CPU-generated atlas and baked cutout lookup table (LUT) are byte-for-byte identical across renderers. In live shaded views, GPU drivers and rasterizers can still differ slightly at edge pixels.

<img src="/assets/img/blog/tangram-impostors-v3/phone-windswept.png" alt="Windswept in Tangram 6+1 v3 at 32% shaded area on a 14% tree silhouette, captured in a mobile viewport in desktop Chrome" width="1170" height="2532" loading="lazy" style="display: block; max-width: min(320px, 100%); margin: 24px auto;" />

_Windswept in desktop Chrome at a 390×844 mobile viewport, rendered with SwiftShader software WebGL2. Tangram shades 32% of the card on a 14% tree silhouette, compared with 44% for Star 16._

## 50,000-tree Radeon GPU timings (v3 build):

These measurements compare the four cutout methods **inside the shipped v3 build** (`50,000` trees, `4× MSAA`, `18 px` Far1 split, `1440×900` viewport, `979×900` drawing buffer on AMD Radeon integrated graphics, ANGLE D3D11). They are **not** a v3-vs-v1 runtime benchmark. Each cell pools `216` valid WebGL2 `gpu-query` samples across 27 counterbalanced paired passes (`0` frame-interval fallbacks), with identical mid/far LOD splits for Star 16+1 and Tangram 6+1.

Median / p95 GPU time in milliseconds (lower is faster; delta is median vs Star 16+1):

| Scene | Card 2 | Star 16 | Star 16+1 | Tangram 6+1 | vs Star 16+1 |
|---|---:|---:|---:|---:|---:|
| Broadleaf 8° | 82.66 / 86.86 | 97.71 / 102.81 | 92.00 / 96.39 | 78.10 / 82.21 | -15.1% |
| Broadleaf 45° | 68.07 / 73.71 | 76.51 / 81.64 | 74.54 / 80.14 | 62.12 / 66.98 | -16.7% |
| Conifer 45° | 58.30 / 66.00 | 58.78 / 65.88 | 57.70 / 65.54 | 46.92 / 53.11 | -18.7% |
| Conifer 85° | 19.38 / 20.65 | 17.30 / 18.23 | 17.24 / 18.24 | 11.47 / 12.38 | -33.5% |
| Windswept 45° | 45.61 / 51.21 | 42.76 / 47.69 | 41.72 / 47.06 | 29.94 / 34.37 | -28.2% |
| Windswept 85° | 18.36 / 19.58 | 16.02 / 17.42 | 15.96 / 17.30 | 9.71 / 10.65 | -39.2% |

Across all six scenes, Tangram 6+1 uses **`-15.1%` to `-39.2%`** less median GPU time than Star 16+1 (`-18.8%` to `-39.4%` vs Star 16, and `-5.5%` to `-47.1%` vs Card 2). The largest gains land where v3 shaves the most empty sky with minimal vertex overhead: `-33.5%` on Conifer at `85°` and `-39.2%` on Windswept at `85°`. Run the <a href="/demos/tangram-impostors-v3/?lang=en&amp;theme=dark#forest" data-astro-reload>live 50k Forest benchmark</a> to measure all four methods on your own hardware.

## Source, release, and v1 archive:

- **Release package:** [GitHub Release v3.0.0](https://github.com/omid3098/tangram-impostors/releases/tag/v3.0.0)
- **Full source and baker:** [omid3098/tangram-impostors on GitHub](https://github.com/omid3098/tangram-impostors)
- **Original v1 post and demo:** [Tangram 6+1 v1 write-up](/writing/tangram-impostors/)

To build locally or rebake a species from the repository (Node.js 22+ and npm):

```sh
npm ci
npm run build
npm run bake:cutouts -- broadleaf
```

## Credits:

- Star Polygon Rays cutout idea: [Lincoln Margison](https://x.com/LincolnMargison/status/2127937794999799898)
- Horizontal strip cutout method: Kvyverse ("Octahedral Tree Impostors")
- Octahedral impostors: Ryan Brucks (2018)
