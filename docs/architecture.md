# Architecture and page behavior

[Build guide](README.md) · [Project rules](rules.md) · [Motion and testing](motion-review.md)

## Section map

[SRC/index.html](../SRC/index.html) contains the entire page. Section order matches the imports in [main.scss](../SRC/style/main.scss). The first five sections support desktop scroll scenes. Coming Soon and Gvinico.com each hold for half a viewport of scrolling. The gallery stays in document flow.

| Section ID | Content | Styles |
| --- | --- | --- |
| `gvlogo` | Logo | [_gvlogo.scss](../SRC/style/_gvlogo.scss) |
| `gvillustration` | Wine illustration | [_gvillustration.scss](../SRC/style/_gvillustration.scss) |
| `gvmap` | Wine region map | [_gvmap.scss](../SRC/style/_gvmap.scss) |
| `gvschemes` | Winemaking diagrams | [_gvschemes.scss](../SRC/style/_gvschemes.scss) |
| `gvsocialmedia` | Social media carousel | [_gvsocialmedia.scss](../SRC/style/_gvsocialmedia.scss) |
| `gvcomingsoon` | Coming Soon page | [_gvcomingsoon.scss](../SRC/style/_gvcomingsoon.scss) |
| `gvcom` | Gvinico.com website | [_gvcom.scss](../SRC/style/_gvcom.scss) |
| `gvpages` | Website gallery | [_gvpages.scss](../SRC/style/_gvpages.scss) |

[_variables.scss](../SRC/style/_variables.scss) defines shared colors, font families, and breakpoints at 375, 576, 768, 992, 1200, and 1400 px. See [_grid.scss](../SRC/style/_grid.scss) for layout and [_elements.scss](../SRC/style/_elements.scss) for shared elements. The page loads `css/main.css`.

## Scrolling and gallery

[gsap-animation.js](../SRC/js/gsap-animation.js) uses GSAP media queries to select and clean up interaction modes. See [motion behavior and testing](motion-review.md) for the pin distances and viewport checks.

- **Native mode** applies to coarse primary pointers, devices without hover, windows smaller than 577 px on either axis, and reduced motion. The carousel uses horizontal CSS Scroll Snap. An IntersectionObserver starts one-time reveals unless reduced motion is enabled.
- **Desktop mode** uses ScrollTrigger with a fine primary pointer, hover support, sufficient viewport space, and no reduced-motion request. The GSAP ticker drives Lenis. ScrollTrigger uses the window scroller. The logo scene is omitted at widths up to 768 px because its central emblem is hidden.
- **Fallback** keeps content visible and the carousel usable if GSAP or ScrollTrigger fails to load. If Lenis alone is unavailable, desktop scenes still work with browser scrolling.

[function.js](../SRC/js/function.js) binds Fancybox to `#gvpages [data-fancybox]`. Its click action depends on width. It uses `toggleCover` up to 576 px and `toggleZoom` above that threshold. A short, wide viewport can use native scrolling with wide gallery controls.

## Animation and assets

The heading renderer is pinned to dotLottie Web 0.62.0. Before changing it, resize a WebKit window several times, visit all five headings, and toggle reduced motion. The unversioned CDN import resolved to 0.85.0 during testing and raised a detached-buffer error in this sequence.

- **Headings.** [lottie-animation.js](../SRC/js/lottie-animation.js) imports DotLottie from jsDelivr. The canvas ID `hdr-<name>-lottie` maps to `SRC/animation/hdr-<name>.lottie`. The five files are [protected original assets](rules.md#protected-heading-animations). The player initializes within 250 px of the viewport.
- **Map.** The same module uses the separate local `js/lottie.min.js` player for `animation/map.json` in `#map-lottie`. Playback follows visibility instead of a fixed delay. Heading and map players loop independently of scroll progress.
- **Dependencies.** HTML loads GSAP and ScrollTrigger 3.12.5 from cdnjs and Lenis 1.3.15 from unpkg. Updating the npm GSAP package alone does not change the browser version. Fancybox loads locally.
- **Source materials.** Website images live in `SRC/img/` and runtime animation files in `SRC/animation/`. The top-level `animations/` and `_materials/` directories contain After Effects projects, video, and graphics. Gulp does not read those directories.
