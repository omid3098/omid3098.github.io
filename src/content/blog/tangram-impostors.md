---
title: "Tangram 6+1 - Tighter Octahedral Impostor Cutouts in 2 to 6 Triangles"
date: 2026-12-04
tags: [rendering, shaders, impostors, webgl, graphics, technical-artist]
description: "An interactive WebGL2 demo and engine recipe for cutting octahedral tree impostors down to 1-3 stacked trapezoids plus a 1-triangle far LOD."
meta: "WebGL2 · 2026"
translation: tangram-impostors-fa
image: "/assets/img/blog/tangram-impostors/cover.jpg"
---

<div class="tangram-embed" data-pagefind-ignore="all">
  <iframe
    src="/demos/tangram-impostors/index.html?embed=1&lang=en&theme=dark"
    title="Interactive Tangram 6+1 octahedral impostor demo"
    loading="eager"
    allow="fullscreen"
  ></iframe>
  <div class="tangram-embed-bar">
    <span>Live WebGL2 demo</span>
    <a href="/demos/tangram-impostors/?lang=en&theme=dark" target="_blank" rel="noopener noreferrer" data-astro-reload>Open full screen</a>
  </div>
</div>

## Idea:

I saw [Lincoln Margison's post on X](https://x.com/LincolnMargison/status/2127937794999799898) about using Star Polygon Rays to trim empty pixels around octahedral tree impostors. Plain 2-triangle impostor cards waste a huge amount of fragment work on transparent sky around the canopy (70% to 86% of the card on trees). Wrapping the silhouette in a 16-triangle star fan cuts that overdraw down.

I wanted to see if we could cut the same empty area with far fewer triangles. That turned into **Tangram 6+1**: instead of 16 radial rays, each view folds up to 3 stacked horizontal trapezoids around the tree (2 to 6 active triangles), and switches to a single 1-triangle cutout when a tree gets small on screen.

Spin the live WebGL2 demo above, turn wireframe on, switch between Broadleaf, Conifer, and Windswept, or jump into the 50,000-tree forest and run the benchmark on your own GPU.

## Why 3 trapezoids instead of 16 rays:

<div class="compare" data-left="2-tri card" data-right="Tangram 6" data-aria-label="Compare impostor cutout methods against Tangram 6" data-tabs-label="Choose comparison pair" data-items='[{"label":"Card vs Tangram","left":"2-tri card","right":"Tangram 6","before":"/assets/img/blog/tangram-impostors/compare-card.jpg","after":"/assets/img/blog/tangram-impostors/compare-tangram.jpg","altBefore":"Plain 2-triangle impostor card with wireframe","altAfter":"Tangram 6 stacked trapezoid cutout with wireframe"},{"label":"Star vs Tangram","left":"Star 16","right":"Tangram 6","before":"/assets/img/blog/tangram-impostors/compare-star.jpg","after":"/assets/img/blog/tangram-impostors/compare-tangram.jpg","altBefore":"16-triangle Star Polygon Rays cutout with wireframe","altAfter":"Tangram 6 stacked trapezoid cutout with wireframe"}]'></div>

_Drag the divider or switch tabs to compare the plain 2-triangle card and 16-triangle star against Tangram 6._

A 16-ray star fan always starts from one center point, so every ray has to cover both neighboring wedges without clipping twigs. That leaves pockets of empty space around asymmetric canopies and narrow trunks, while still submitting 16 triangles per tree.

Trees naturally divide along height: trunk at the bottom, wider lower boughs, and a tapering crown. Three stacked horizontal trapezoids follow those slanted sides directly. When a tree only needs 1 or 2 bands from a given angle (like overhead pole views), the unused bands collapse to zero area in the vertex shader, so the GPU rasterizes only 2, 4, or 6 active triangles from one static 3-quad mesh.

![Broadleaf, Conifer, and Windswept tree silhouettes wrapped in Tangram 6 cutouts](/assets/img/blog/tangram-impostors/species-strip.jpg)
_Broadleaf, Conifer, and Windswept trees wrapped in 1 to 3 stacked trapezoids._

If you prefer a short visual walkthrough first, here is a 77-second breakdown of how the cutout, LUT, and 50k-tree forest fit together:

<video class="tangram-video" src="/assets/video/blog/tangram-6-plus-1.mp4" poster="/assets/img/blog/tangram-impostors/video-poster.jpg" width="1080" height="1080" controls playsinline preload="none" aria-label="77-second Tangram 6+1 visual explainer video"></video>

_77-second walkthrough from empty card overdraw to the 50,000-tree forest timings._

## The 1-triangle far LOD:

Once a distant tree shrinks below `18 px` tall on screen, even 6 triangles are mostly tiny subpixel slivers that hurt quad occupancy. At that distance, we swap the instanced draw to **Far1**: a single minimum-area enclosing triangle baked into the same lookup row.

![Distant tree enclosed by a single Far1 cutout triangle](/assets/img/blog/tangram-impostors/far-triangle.jpg)
_Far1 packs the whole distant silhouette into one tight enclosing triangle._

The Far1 mesh uses 4 corners with indices `[0, 1, 2, 0, 2, 3]`. On valid LUT rows, corners 2 and 3 both decode to vertex `C` (`[A, B, C, C]`), so only 1 triangle draws (or you can set the draw range to 3 indices when every far instance is valid). If a row is invalid or too close, the same 4 corners open back up into the full 2-triangle card.

## How to build it in your engine:

Everything below matches the exact code running in the demo, so you can drop the bake and shader straight into Unity, Unreal, Godot, or a custom renderer.

### 1. Atlas setup:

Bake an `8x8` hemi-octahedral grid (`64` views, `7x7 = 49` cells, `98` barycentric view triangles) into two `2048x2048` `RGBA8` textures (`256 px` per tile, `4 px` inner gutter, 4-ring edge-bleed dilation, linear filter, no mipmaps).

The first texture holds Albedo in RGB and binary Alpha in A (`0.5` cutoff, or `0.01` under blended alpha-to-coverage). The second holds World Normal in RGB (`n * 0.5 + 0.5`) and signed depth along tile forward in A (`0.5 + 0.5 * dot(worldPos, forward) / cardHalfExtent`), with parallax UV shift clamped to `±0.18` in tile space. Use orthographic half-extent `radius * (256 / 248) * 1.03` so geometry stays inside the `4 px` gutter.

### 2. Offline bake pipeline:

<ol class="flow">
  <li><b>Bake the 64-view atlas</b><span>Render Albedo+Alpha and World Normal+Depth with a 4 px gutter per 256 px tile and 4 rings of edge bleed.</span></li>
  <li><b>Build an atlas certificate</b><span>Summarize each 4x4 px block as a 16-bit dilated alpha mask plus [minDepth-1, maxDepth+1] so runtime can fall back to the card if the atlas changes.</span></li>
  <li><b>Trace conservative support per LUT row</b><span>Walk a 256x256 card quadtree with interval bounds across every pose, barycentric blend weight, depth parallax shift, and distance tier to collect horizontal [left, right] spans.</span></li>
  <li><b>Fit 1 to 3 trapezoids + Far1 triangle</b><span>Search 1-band, 2-band, and 3-band Y splits, fit outward-quantized hull slopes (or a safe band box at byte limits), and fit the minimum enclosing triangle around the convex hull.</span></li>
  <li><b>Holdout check</b><span>Verify exact containment on all 896 rows, then raster-test 1,018 poses x 4 sampling modes (4,072 cases per species) for 0 clipped pixels.</span></li>
</ol>

### 3. 896-row LUT and 24 B/row packing:

Why `896` rows instead of `98`? At closer distances, perspective ray shift and 3-frame blending move the silhouette inside a single view triangle. Subdividing the `7x7` atlas cells `2x` (`14x14x2 = 392` sub-triangles) and splitting two distance tiers keeps the cutouts tight without clipping:

| Rows | Region | Distance tier |
|---|---|---|
| `0-391` | Upper hemisphere (`14x14x2`) | Far (`>= 6R`, also shadow pass) |
| `392-783` | Upper hemisphere (`+392`) | Near (`2.35R` to `< 6R`) |
| `784-895` | `112` below-horizon rows (`784 + 56*near + 14*edge + seg`) | `sin(elev) >= -0.205` (about `-11.8°`) |

Below `2.35R`, steeper than `-0.205`, or on an invalid row, the shader falls back to the full 2-triangle card. On overhead pole view triangles `48` and `49`, it switches from an upright card basis to the continuous hemi-octahedral basis so the card does not twist at the zenith.

To sanity-check your LUT indexing, test the `+Z` horizon direction `(0, 0, 1)`: it must hit **row `390`** at `8R` and **row `782`** at `4R`.

Each row packs into **6 `RGBA8UI` texels (24 bytes/row, ~21 KB per species)**:

![Single-row 24-byte RGBA8UI LUT layout for Tangram 6 and Far1](/assets/img/blog/tangram-impostors/lut-layout.svg)
_Six RGBA8UI texels per row: 16 bytes for Tangram 6 and 8 bytes for Far1._

| Texel | Channels | Range | Meaning |
|---|---|---|---|
| `0` | `(y0, y1, y2, y3)` | `[-0.25, 1.25]` | Split heights; `y3 == 0` marks invalid row |
| `1-3` | `(l0, r0, l1, r1)` | `[-0.25, 1.25]` | Bottom and top X bounds for bands 0-2 |
| `4` | `(ax, ay, bx, by)` | `[-1.25, 2.25]` | Far1 triangle vertices A and B |
| `5` | `(cx, cy, valid, 0)` | `[-1.25, 2.25]` | Far1 vertex C; `z == 0` marks invalid row |

### 4. Vertex decode, seam pad, and MSAA guard:

Submit a static 3-quad mesh (12 vertices, 6 triangles) with attribute `aPatchCorner = (band, corner)`. Unused bands collapse to `vec2(0.0)`, adjacent bands overlap by a `1/1024` seam pad to prevent T-junction cracks, and under 4x MSAA a slope-aware `guard` expands edges outward so off-center subsamples never clip:

```glsl
// Tangram 6: 3 quads (12 verts), aPatchCorner=(band,c)
vec4 lut(int col, int row) {
  return vec4(texelFetch(uLut, ivec2(col, row), 0))
    * (1.0 / 255.0);
}
vec2 decodeTangram(int row, float guard, out bool ok) {
  int band = int(aPatchCorner.x);
  int c = int(aPatchCorner.y);
  vec4 y = lut(0, row);
  ok = y.w > 0.0;
  if (!ok) return fallbackUV();
  y = y * 1.5 - 0.25;
  vec4 e = lut(band + 1, row) * 1.5 - 0.25;
  float h = y[band + 1] - y[band];
  if (h <= 0.0 || (e.x == e.y && e.z == e.w))
    return vec2(0.0); // hardware-collapsed quad
  bool top = c >= 2;
  vec2 edge = top ? e.zw : e.xy;
  vec2 opp  = top ? e.xy : e.zw;
  float pad = max(1.0 / 1024.0, guard);
  vec2 slope = (edge - opp) / h;
  edge += slope * pad;
  edge += vec2(-1.0, 1.0) * guard
    * sqrt(1.0 + slope * slope);
  float mid = 0.5 * (edge.x + edge.y);
  float x = (c == 1 || c == 2)
    ? max(edge.y, mid) : min(edge.x, mid);
  return vec2(x, y[band + int(top)]
    + (top ? pad : -pad));
}
```

With MSAA off, pass `guard = 0.0`. Keep the `18 px` screen-height LOD split separate from the `6R`/`2.35R` LUT distance tiers: split visible trees into one Tangram 6 instanced draw (`>= 18 px`) and one Far1 instanced draw (`< 18 px`).

## Where it wins and where it doesn't:

Averaged across all 392 far-tier upper-hemisphere LUT rows (before runtime MSAA padding), Tangram 6 trims more empty card area than Star 16 on all three test species, with `0 px` clipped across `4,072` tested cases (`1,018` poses x `4` sampling modes) per species:

| Species | Opaque tree fill | Tangram 6 area | Star 16 area |
|---|---:|---:|---:|
| Broadleaf | 28.5% | 54.0% | 60.3% |
| Conifer | 20.0% | 43.1% | 51.5% |
| Windswept | 13.8% | 34.7% | 42.4% |

There is one honest area crossover. Looking almost straight down at the Conifer (`85°` elevation), the silhouette turns round, so Star 16's 16 radial rays hug it tighter (`39.6%` Star 16 vs `44.7%` Tangram 6):

![Octahedral atlas tiles and Conifer elevation area curve showing the 85 degree crossover](/assets/img/blog/tangram-impostors/atlas-curve.jpg)
_Conifer shaded area across 0 to 85 degrees, including the 85 degree crossover where Star 16 has smaller area._

In the 50,000-tree forest (WebGL2, 4x MSAA, GPU timer queries on an AMD Radeon integrated GPU), Tangram 6+1 still beats Star 16 even at that `85°` crossover, because cutting 16 triangles down to 2-6 (and 1 far) saves more vertex and setup work than a 5-point area gap costs:

![50,000-tree forest showing Tangram 6 mid-range and Far1 distant LOD tinting](/assets/img/blog/tangram-impostors/forest-lod.jpg)
_50,000-tree forest split at 18 px screen height between Tangram 6 and Far1._

| 50k-tree scene | Card 2 | Star 16 | Tangram 6+1 | vs Star 16 |
|---|---:|---:|---:|---:|
| Broadleaf, camera 8° | 103.11 ms | 120.23 ms | 98.13 ms | -18% |
| Conifer, camera 85° | 25.92 ms | 25.69 ms | 20.75 ms | -19% |
| Windswept, camera 85° | 22.28 ms | 23.10 ms | 17.04 ms | -26% |

Those timings come from one integrated GPU in WebGL2, so discrete GPUs and native engines will see different ratios. You can switch the live demo at the top to **Forest (50k)** and run the benchmark directly on your machine. And remember the LUT bounds: below `2.35R` or steeper than `-11.8°` below horizon, it falls back to the full card (close up, your engine should already be on the real 3D mesh).

## Credits:

- Star Polygon Rays cutout idea: [Lincoln Margison](https://x.com/LincolnMargison/status/2127937794999799898)
- Horizontal strip cutout method: Kvyverse ("Octahedral Tree Impostors")
- Octahedral impostors: Ryan Brucks (2018)
