# Architecture and page behavior

[Build guide](README.md) · [Project rules](rules.md) · [Motion and testing](motion-review.md)

## Section map

[SRC/index.html](../SRC/index.html) contains the entire page. Section order matches the imports in [main.scss](../SRC/style/main.scss). The five sections from `gvlogo` to `gvsocialmedia` support desktop scroll scenes. The archive notice and the marketplace overview each hold for half a viewport of scrolling. The gallery stays in document flow.

Each section except the gallery has an accessible name via `aria-labelledby`. The five artwork sections reference the labelled Lottie canvases. The gallery uses the aria-label “Gvinico website gallery”. The remaining sections use visible titles or the archive notice.

The introduction and final `gvsharamoff` section stay in normal flow. The closing section shares the background, divider and minimum height of `100svh` with `gvcomingsoon`. On desktop, the heading, body copy, credit and portfolio button share the left edge of the gallery content column. On phones, centre all closing content including the three metrics, using the same breakpoints as the introduction. The credit inherits the body typography. The portfolio link and gallery actions share a button style in [_gvpages.scss](../SRC/style/_gvpages.scss).

`gvintro` fills at least 100svh. A single gradient on `#gvintro` draws the white and grey halves. Keep both columns transparent so rounding at odd viewport widths cannot shift the seam. The stacked layout uses separate panel backgrounds on narrow screens and on landscape phones up to 576 px tall. In the two-column layout a shared CSS grid row centres the subtitle and the link group at the same height. The links use the same `.gvmap__link` style as “Explore the interactive map” and lead to `#volume-pricing`, the original screenshot PDF, Figma and the closing results section. The archive notice links to `#gvcom`. See [English copy](case-study-copy.md).

On screens wider than 576 px, `gvlogo` uses a full-width grey and white gradient behind the heading and captions. A second full-width gradient spans the bottom grid row behind the two logos. Both use the same `--heading-center` as the canvas. The illustration section uses one continuous gradient. Check the seams at odd and even widths, including during pinned scrolling. Keep individual panel backgrounds for the stacked mobile layout. In the logo grid, the upper row reserves space for the text and each wordmark is centred in its lower panel. Position the circular emblem at the top of grid row three so its centre tracks the colour boundary. Limit its diameter to 55% of that row to clear the wordmarks on short screens. Use white text for the brief heading on the dark panel.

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

[_navigation.scss](../SRC/style/_navigation.scss) shows compact dots on wide desktops and a circular 44 px hamburger button labelled “Section menu” elsewhere. The active section has `aria-current`. Keep section names unnumbered and respect the system motion preference. Navigation labels fade and slide in and out over 0.3 seconds with ease timing. The map link opens the live site directly in a new tab using a native anchor with target="_blank" and rel="noopener noreferrer".

The introduction, map, ordering, gallery and portfolio actions share their base style in [_gvpages.scss](../SRC/style/_gvpages.scss). Action links use 26 px type, normal letter spacing and 8 × 14 px padding. Hover uses white text on `#1A1C1F`. Background and text colours transition over 0.3 seconds with `ease` on both pointer entry and exit. Keyboard focus uses white text on `#3C3F42`. In the introduction the navigation group owns the 30 px top margin. Links inside it have no margins and a 15 px gap on both axes. The stacked mobile layout centres the title, copy and action rows. The Gvinico wordmark uses -0.03rem letter spacing on phones. Short phones can use two columns of actions. The hamburger icon morphs into a close icon and back over 0.3 seconds with `ease`, following `aria-expanded`. The mobile menu fades and slides over 0.3 seconds with `ease` on opening and closing. A black backdrop fades between 0% and 50% opacity underneath it. Tapping the backdrop closes the menu. The menu toggle stays fully opaque while expanded and fades back to 50% when closed. Mouse hover also raises its opacity. Desktop label backgrounds use 50% opacity with solid white text. The navigation dots animate their background colour, opacity and scale. Both use a 0.3-second `ease` transition in each direction.

In the two-column ordering section, centre the logo on the heading row, including when the heading wraps. On stacked screens keep the logo above the title. On phones, centre gallery numbers, titles, descriptions, screenshot rows and action links. The mobile map artwork sits 50 px lower than its percentage-based position, with the caption and launch button unchanged. In wide scenes, keep the map at its 1400 × 720 aspect ratio when width limits the artwork. Align its top edge with the launch button by accounting for the button height and the caption gutters. The diagrams and social media captions use equal columns and shared `.taskdesc` padding. Closing metric labels use League Gothic at 20 px.

[gsap-animation.js](../SRC/js/gsap-animation.js) uses GSAP media queries to select and clean up interaction modes. See [motion behavior and testing](motion-review.md) for the pin distances and viewport checks.

- **Native mode** applies to coarse primary pointers, devices without hover, windows smaller than 577 px on either axis, and reduced motion. The phone displays one post at a time with a crossfade. An IntersectionObserver starts one-time reveals unless reduced motion is enabled.
- **Desktop mode** uses ScrollTrigger with a fine primary pointer, hover support, sufficient viewport space, and no reduced-motion request. The GSAP ticker drives Lenis. ScrollTrigger uses the window scroller. The logo scene is omitted at widths up to 768 px because its central emblem is hidden.
- **Fallback** keeps content visible and the carousel usable if GSAP or ScrollTrigger fails to load. If Lenis alone is unavailable, desktop scenes still work with browser scrolling.

[function.js](../SRC/js/function.js) binds Fancybox to `#gvpages [data-fancybox]`. Its click action depends on width. It uses `toggleCover` up to 576 px and `toggleZoom` above that threshold. A short, wide viewport can use native scrolling with wide gallery controls.

## Animation and assets

The heading renderer is pinned to dotLottie Web 0.62.0. Before changing it, resize a WebKit window several times, visit all six headings, and toggle reduced motion. The unversioned CDN import resolved to 0.85.0 during testing and raised a detached-buffer error in this sequence.

- **Headings.** [lottie-animation.js](../SRC/js/lottie-animation.js) imports DotLottie and configures its WASM path locally. The canvas ID `hdr-<name>-lottie` maps to `SRC/animation/hdr-<name>.lottie`. The new Case study heading uses [its own source](../animations/hdr-intro.json). The other five files are [protected original assets](rules.md#protected-heading-animations). The player initializes within 250 px of the viewport.
- **Map.** The same module uses the separate local `js/lottie.min.js` player for `animation/map.json` in `#map-lottie`. Playback follows visibility instead of a fixed delay. The map loops while visible. Each heading pauses at its readable midpoint until it leaves the viewport.
- **Dependencies.** GSAP and ScrollTrigger 3.12.5, Lenis 1.3.15, DotLottie and fonts are served from `vendor/`. Fancybox loads locally and applies only to the website gallery.
- **Source materials.** Website images live in `SRC/img/` and runtime animation files in `SRC/animation/`. The top-level `animations/` and `_materials/` directories contain After Effects projects, video, and graphics. Gulp does not read those directories.
