# Architecture and page behavior

[Build guide](README.md) · [Project rules](rules.md) · [Motion and testing](motion-review.md)

## Section map

[SRC/index.html](../SRC/index.html) contains the entire page. Section order matches the imports in [main.scss](../SRC/style/main.scss). The five sections from `gvlogo` to `gvsocialmedia` support desktop scroll scenes. The archive notice and the marketplace overview each hold for half a viewport of scrolling. The gallery stays in document flow.

Each section has an accessible name via `aria-labelledby`. The five artwork sections reference the labelled Lottie canvases. The gallery references the hidden text “Gvinico website gallery”. The remaining sections use visible titles or the archive notice.

The introduction and final `gvsharamoff` section stay in normal flow. The closing section shares the background, divider and minimum height of `100svh` with `gvcomingsoon`. It uses the existing reveal effects and displays [Ihar Sharamau’s logo](../SRC/img/iharsharamau.svg) at up to 300 CSS pixels wide. The logo, heading, body copy, credit and portfolio button share the left edge of the gallery content column. The credit inherits the body typography. The portfolio link and gallery actions share a button style in [_gvpages.scss](../SRC/style/_gvpages.scss).

`gvintro` fills at least 100svh. A single gradient on `#gvintro` draws the white and grey halves. Keep both columns transparent so rounding at odd viewport widths cannot shift the seam. Only the stacked layout at 576 px and below uses separate panel backgrounds. In the two-column layout a shared CSS grid row centres the subtitle and the link group at the same height. The links use the same `.gvmap__link` style as “Explore the interactive map” and lead to `#volume-pricing`, the screenshot PDF and Figma. The archive notice links to `#gvcom`. See [English copy](case-study-copy.md).

On screens wider than 576 px, `gvlogo` uses a full-width grey and white gradient behind the heading and captions. A second full-width gradient spans the bottom grid row behind the two logos. Both use the same `--heading-center` as the canvas. The illustration section uses one continuous gradient. Check the seams at odd and even widths, including during pinned scrolling. Keep individual panel backgrounds for the stacked mobile layout. In the logo grid, the upper row reserves space for the text and the two wordmarks scale to fit the remaining height.

All six heading canvases use the 766 × 250 aspect ratio. In browsers with CSS `round()`, [_grid.scss](../SRC/style/_grid.scss) snaps the centre to a device pixel and rounds canvas widths down to an even number of device pixels. [lottie-animation.js](../SRC/js/lottie-animation.js) updates the pixel size and width step when the display density changes. At odd integer densities the step keeps widths in whole CSS pixels for WebKit. Older browsers retain percentage centring. To check alignment, compare the rendered centre line with the canvas visible and hidden, including at fractional display scales. Leave the animation files unchanged.

| Section ID | Content | Styles |
| --- | --- | --- |
| `gvintro` | Case study and role | [_gvintro.scss](../SRC/style/_gvintro.scss) |
| `gvlogo` | Logo | [_gvlogo.scss](../SRC/style/_gvlogo.scss) |
| `gvillustration` | Wine illustration | [_gvillustration.scss](../SRC/style/_gvillustration.scss) |
| `gvmap` | Wine region map | [_gvmap.scss](../SRC/style/_gvmap.scss) |
| `gvschemes` | Winemaking diagrams | [_gvschemes.scss](../SRC/style/_gvschemes.scss) |
| `gvsocialmedia` | Social media carousel | [_gvsocialmedia.scss](../SRC/style/_gvsocialmedia.scss) |
| `gvcomingsoon` | Archive notice | [_gvcomingsoon.scss](../SRC/style/_gvcomingsoon.scss) |
| `gvcom` | Wholesale ordering and project links | [_gvcom.scss](../SRC/style/_gvcom.scss) |
| `gvpages` | Website gallery | [_gvpages.scss](../SRC/style/_gvpages.scss) |
| `gvsharamoff` | Design, development and impact, with a portfolio link | [_gvsharamoff.scss](../SRC/style/_gvsharamoff.scss) |

[_variables.scss](../SRC/style/_variables.scss) defines shared colors, font families, and breakpoints at 375, 576, 768, 992, 1200, and 1400 px. See [_grid.scss](../SRC/style/_grid.scss) for layout and [_elements.scss](../SRC/style/_elements.scss) for shared elements. The page loads `css/main.css`. Regular body copy inherits Nunito at weight 500 from [_fonts.scss](../SRC/style/_fonts.scss). Preserve the light gallery numbers and stronger emphasis. The closing impact heading shares the gallery heading style in `_grid.scss` and uses sentence case.

## Scrolling and gallery

[gsap-animation.js](../SRC/js/gsap-animation.js) uses GSAP media queries to select and clean up interaction modes. See [motion behavior and testing](motion-review.md) for the pin distances and viewport checks.

- **Native mode** applies to coarse primary pointers, devices without hover, windows smaller than 577 px on either axis, and reduced motion. The carousel uses horizontal CSS Scroll Snap. An IntersectionObserver starts one-time reveals unless reduced motion is enabled.
- **Desktop mode** uses ScrollTrigger with a fine primary pointer, hover support, sufficient viewport space, and no reduced-motion request. The GSAP ticker drives Lenis. ScrollTrigger uses the window scroller. The logo scene is omitted at widths up to 768 px because its central emblem is hidden.
- **Fallback** keeps content visible and the carousel usable if GSAP or ScrollTrigger fails to load. If Lenis alone is unavailable, desktop scenes still work with browser scrolling.

[function.js](../SRC/js/function.js) binds Fancybox to `#gvpages [data-fancybox]`. Its click action depends on width. It uses `toggleCover` up to 576 px and `toggleZoom` above that threshold. A short, wide viewport can use native scrolling with wide gallery controls.

## Animation and assets

The heading renderer is pinned to dotLottie Web 0.62.0. Before changing it, resize a WebKit window several times, visit all six headings, and toggle reduced motion. The unversioned CDN import resolved to 0.85.0 during testing and raised a detached-buffer error in this sequence.

- **Headings.** [lottie-animation.js](../SRC/js/lottie-animation.js) imports DotLottie from jsDelivr. The canvas ID `hdr-<name>-lottie` maps to `SRC/animation/hdr-<name>.lottie`. The new Case study heading uses [its own source](../animations/hdr-intro.json). The other five files are [protected original assets](rules.md#protected-heading-animations). The player initializes within 250 px of the viewport.
- **Map.** The same module uses the separate local `js/lottie.min.js` player for `animation/map.json` in `#map-lottie`. Playback follows visibility instead of a fixed delay. Heading and map players loop independently of scroll progress.
- **Dependencies.** HTML loads GSAP and ScrollTrigger 3.12.5 from cdnjs and Lenis 1.3.15 from unpkg. Updating the npm GSAP package alone does not change the browser version. Fancybox loads locally.
- **Source materials.** Website images live in `SRC/img/` and runtime animation files in `SRC/animation/`. The top-level `animations/` and `_materials/` directories contain After Effects projects, video, and graphics. Gulp does not read those directories.
