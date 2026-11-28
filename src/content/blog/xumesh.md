---
title: "XuMesh - Turning a Single Photo into a Clean 3D Asset"
date: 2026-11-28
tags: [3d, project, ai, gltf, webgl, technical-artist]
description: "Turn one photo into a clean, lightweight 3D model ready for the web or games. Spin all four live models directly on the page."
meta: "v1 · 2026"
translation: xumesh-fa
image: "/assets/img/blog/xumesh/cover.jpg"
---

## Idea:

<div class="xu-stage" data-mode="post" data-lang="en"></div>

AI models can already guess a 3D shape from a single photo, and from far away the result looks good. The trouble starts when you actually try to use it. Raw outputs are heavy, full of messy triangles and hidden surfaces inside, with uneven texture layouts that break or turn blurry in real-time tools.

I built XuMesh to bridge that gap. You give it one photo, and it turns it into a clean, lightweight 3D asset (`.glb`) ready for the web, Blender, or a game engine, with no manual cleanup.

## Photo to 3D:

<div class="compare" data-left="Photo" data-right="3D model" data-aria-label="Compare input photo and 3D model" data-tabs-label="Choose a model to compare" data-items='[{"label":"Cloudtilt Sneaker","before":"/assets/img/blog/xumesh/compare-cloudtilt-before.jpg","after":"/assets/img/blog/xumesh/compare-cloudtilt-after.jpg","altBefore":"Cloudtilt sneaker input photo","altAfter":"Cloudtilt sneaker 3D model render"},{"label":"Spider Turret","before":"/assets/img/blog/xumesh/compare-turret-before.jpg","after":"/assets/img/blog/xumesh/compare-turret-after.jpg","altBefore":"Spider turret input image","altAfter":"Spider turret 3D model render"},{"label":"Winter Glove","before":"/assets/img/blog/xumesh/compare-glove-before.jpg","after":"/assets/img/blog/xumesh/compare-glove-after.jpg","altBefore":"Winter glove input photo","altAfter":"Winter glove 3D model render"}]'></div>

_Drag the line left or right to compare the original photo with the 3D result._

For this first version, I tested it on four very different subjects: a fabric-and-wood lounge chair, a mechanical spider turret, a real product photo of an On Cloudtilt sneaker, and a winter glove. All four live models at the top of the page are the exact outputs of the pipeline, floating right over the site with [Xurender](https://xurender.com).

## Clean under the hood:

A good 3D asset is not just a nice silhouette. Under the surface, the mesh needs to stay light and well-structured, and the texture map (UV layout) needs even detail everywhere so one side does not look sharp while the edge next to it turns blurry.

![Six views of the lounge chair wrapped in an even UV checker grid](/assets/img/blog/xumesh/chair-checker.jpg)
_An even UV checker pattern across both the fabric and the wood frame, keeping texture sharpness consistent everywhere._

Instead of a single flat color image, each exported model carries full 2K material textures for color, surface shine and roughness, fine surface depth, and soft contact shadows.

![The four 2K texture maps baked for the lounge chair](/assets/img/blog/xumesh/chair-maps.jpg)
_The 2K material maps baked into the chair file: color, roughness and metalness, fine surface depth, and soft shadow._

## Where a single photo hits its limit:

One photo only shows one side of an object, and no pipeline can know for sure what is hidden behind it. Spin the winter glove at the top of the page around to its palm: the back matches the photo closely, while the unseen palm had to be guessed, so its surface looks softer. Very small printed logos on a product photo can also soften a bit.

## At a glance:

Every model on this page is a single ready-to-use `.glb` file with 2K textures, light enough to load and spin smoothly right in the browser.

| Model | Polygons (triangles) | File size |
|---|---:|---:|
| Lounge Chair | ~30,000 | 13.8 MB |
| Spider Turret | ~48,000 | 23.1 MB |
| On Cloudtilt Sneaker | ~40,000 | 8.0 MB |
| Winter Glove | ~40,000 | 14.0 MB |

XuMesh v1 is a private project for now, so the source code is not public. The live 3D previews here and on the [Showreel](/showreel) run directly on the exported models with [Xurender](https://xurender.com).
