---
title: "XuMesh - Turning a Single Photo into a Clean 3D Asset"
date: 2026-11-28
tags: [3d, project, ai, gltf, webgl, technical-artist]
description: "I built a pipeline that takes one photo and turns it into a clean, watertight, UV-unwrapped glTF model with 2048px PBR textures. Spin all four test models live here."
meta: "v1 · 2026"
translation: xumesh-fa
image: "/assets/img/blog/xumesh/cover.jpg"
---

## Idea:

<div class="xu-stage" data-mode="post" data-default="chair" data-lang="en"></div>

_Spin any of the four test assets right here. The thumbnail in the corner is the single photo that went in. Rendered live in the browser with [Xurender](https://xurender.com)._

Image-to-3D models have gotten surprisingly good at guessing shapes from a single photo. The problem is what comes out of them. You usually get a huge mesh with millions of messy triangles, hidden junk geometry trapped inside, uneven UVs, blurry seams, and textures that fall apart the moment you drop the file into Blender, Unity, or a web viewer.

I wanted a pipeline that starts from a single photo and ends with a real, clean glTF 2.0 (`.glb`) asset you can actually use. Clean silhouette, no hidden interior faces, uniform UV density across every surface, baked 2048px PBR maps, and zero errors in the official Khronos glTF-Validator.

## What goes in and what comes out:

![Lounge chair input photo next to two studio renders of the final GLB](/assets/img/blog/xumesh/chair-photo-compare.jpg)
_The lounge chair: original photo on the left, final imported glTF on the right._

For v1, I kept the focus narrow. One photo goes in, one clean unique-UV glTF asset comes out. No asset-specific rules, no manual cleanup in Blender, and no instancing yet.

I tested it across four very different objects: a fabric-and-wood lounge chair, a hard-surface spider turret, an On Cloudtilt sneaker from a real product photo, and a black winter glove.

![Spider turret concept image next to two studio renders of the final GLB](/assets/img/blog/xumesh/turret-photo-compare.jpg)
_Hard-surface test: the spider turret keeps its crisp armor plates, brass ammo belts, and four mechanical legs._

![On Cloudtilt sneaker product photo next to two studio renders of the final GLB](/assets/img/blog/xumesh/cloudtilt-photo-compare.jpg)
_Real product photo test: the Cloudtilt sneaker holds the hollow sole cavities and laces cleanly._

## How XuMesh cleans the mesh:

Stage 1 uses TRELLIS.2 to turn the photo into a raw high-poly mesh and sparse PBR samples. Everything after that is what XuMesh owns.

<ol class="flow">
  <li><b>Photo to raw 3D</b><span>TRELLIS.2 generates a dense raw mesh and sparse PBR samples from one image</span></li>
  <li><b>Clean high-poly</b><span>Repairs topology, strips hidden internal shells and cavities inside opaque parts, and smooths voxel stair-stepping while keeping sharp creases</span></li>
  <li><b>Low-poly and bake cage</b><span>Simplifies to a watertight low-poly mesh (under 42K triangles by default) and builds a non-intersecting bake cage</span></li>
  <li><b>Uniform UVs</b><span>Cuts and packs UV0 and UV1 with identical seams, zero overlaps, and one uniform packing scale across all charts</span></li>
  <li><b>PBR baking and validation</b><span>Bakes 2048px base color and metallic/roughness natively, tangent normals and contact AO in Cycles, then validates the final GLB with Khronos glTF-Validator</span></li>
</ol>

## The blurry rim problem:

One of the clearest bugs showed up on the lounge chair. In an earlier version, the fabric on top of the seat looked sharp, while the curved front rim right next to it looked soft and blurry. Different UV islands had ended up with different texel scales, and a seam ran right across that front edge.

![Comparison of the earlier blurry chair seat rim against the fixed rim and checker map](/assets/img/blog/xumesh/chair-front-rim.jpg)
_Top left: the earlier blurry rim. Right and bottom: after locking every UV chart to one global packing scale._

Locking every chart to the exact same packing scale (`1.0` ratio across all materials and islands) and moving seam cuts off visible front rims fixed it. You can check the result directly with a numbered checker grid.

![Six views of the lounge chair wrapped in a uniform UV checker grid](/assets/img/blog/xumesh/chair-checker.jpg)
_Uniform checker density across both the fabric and the dark wood frame, with zero overlaps or flipped faces._

## Baked maps:

Instead of dumping a single baked color image, Stage 5 writes four full 2048px maps into the GLB with nearest-active Voronoi gutters so mipmaps do not bleed dark edges at a distance: base color, packed metallic/roughness, tangent-space normal map baked from the cleaned high-poly mesh, and a short-distance contact ambient occlusion map on UV1.

![The four 2048px PBR texture maps for the chair: base color, packed metallic-roughness, tangent normal, and contact AO](/assets/img/blog/xumesh/chair-maps.jpg)
_The four 2048px textures embedded in the chair GLB: base color (top left), packed metallic and roughness (top right), tangent normal (bottom left), and contact AO on UV1 (bottom right)._

## What still breaks:

Single-photo 3D has a real limit, and XuMesh cannot invent detail that the photo never showed. You can see this clearly on the winter glove. The back of the hand matches the input photo closely, including the stitching and wrist strap. Spin it around in the viewer above and look at the palm: Stage 1 had to guess that side, so the palm texture looks softer and blotchier than the back.

![Winter glove input photo, matching back render, and the softer unseen palm side](/assets/img/blog/xumesh/glove-honesty-triptych.jpg)
_Left: input photo. Middle: back of the glove in the final GLB. Right: the unseen palm side guessed from a single view._

Small printed logos on the sneaker also soften a bit compared to the studio photo, because Stage 1 operates at finite voxel resolution before XuMesh cleans and bakes it.

## Numbers:

Every asset below is the unmodified non-instanced v1 GLB loaded in the viewer above. All four include 2048px PBR + Contact AO textures and pass Khronos glTF-Validator with 0 errors and 0 warnings.

| Asset | Triangles | UV charts | UV fill | Density (p95/p5) | GLB size |
|---|---:|---:|---:|---:|---:|
| Lounge Chair | 30,108 | 101 | 61.5% | 1.06x | 13.8 MB |
| Spider Turret | 48,174 | 604 | 45.1% | 1.19x | 23.1 MB |
| On Cloudtilt Sneaker | 40,042 | 51 | 53.2% | 1.09x | 8.0 MB |
| Winter Glove | 39,820 | 173 | 58.4% | 1.10x | 14.0 MB |

The default triangle budget is 42,000 triangles per asset; the spider turret used a manual override to keep its 48K detail.

XuMesh v1 is a private project for now, so the source code is not public. The live 3D previews on this page and in the [Showreel](/showreel) run directly on the exported GLBs using [Xurender](https://xurender.com).
