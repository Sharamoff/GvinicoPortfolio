# Production performance audit

[Hosting checklist](hosting.md) · [Motion and browser checks](motion-review.md)

## Scope and results

The audit tested the [published case study](https://www.sharamoff.com/_gvinico/) using Lighthouse 13.9.1 in Chrome. Google PageSpeed Insights could not resolve the URL and the API returned a quota error. These are local lab measurements of the hosted page. No PageSpeed Insights scores or real-user Core Web Vitals were available from this test.

| Metric | Mobile | Desktop |
| --- | ---: | ---: |
| Performance, first run | 98 | 100 |
| Performance, second run | 100 | 96 |
| Accessibility, first run | 96 | 100 |
| Best Practices, first run | 100 | 100 |
| SEO, first run | 100 | 100 |
| First Contentful Paint, first run | 1.7 s | 0.4 s |
| Largest Contentful Paint, first run | 1.7 s | 0.4 s |
| Speed Index, first run | 1.9 s | 0.7 s |
| Total Blocking Time, first run | 120 ms | 0 ms |
| Cumulative Layout Shift, first run | 0 | 0.006 |

Chrome and mobile WebKit emulation verified all ten menu destinations, the seven animated headings restarting at frame zero on re-entry and SVG map playback. Desktop Chrome used six ScrollTrigger pins. Touch layouts used native scrolling. Physical phones and their dynamic browser bars were outside this test.

## Initial transfer

A separate Chrome visit recorded 83 resource requests and about 3.56 MB transferred before scrolling. The following groups account for most of that transfer.

| Resource | Approximate transfer | Proposed action |
| --- | ---: | --- |
| DotLottie WASM player | 1,545 KB | Enable server compression first |
| All 23 social posts | 543 KB | Load nearby posts first and prefetch the rest before interaction |
| Map background | 459 KB | Request it as the map approaches the viewport |
| Glasses and stains | 431 KB | Preload before the illustration section enters view |

Local compression of the same WASM binary produced about 566 KB with Brotli and 636 KB with gzip. These are estimates for delivery. Verify actual transfer sizes after deployment. Lighthouse estimated about 1.9 MiB of repeat-visit cache savings. That estimate should not be added to first-load savings.

## Proposed follow-up work

1. Apply the [hosting recommendations](hosting.md). Measure cold and repeat visits separately.
2. Prefetch lower sections one or two viewports ahead. Start loading immediately for menu jumps and direct hash links. Keep the first heading available on entry. Test fast swipes and reverse navigation.
3. Keep DotLottie available for the first screen. Evaluate loading lottie-web with the SVG map and Fancybox before the first gallery trigger in `gvillustration`. Separate Fancybox setup from menu initialisation first so a delayed library cannot break navigation.
4. Evaluate responsive image sizes for the map background, glasses and social posts on high-density screens. Preserve original gallery screenshots, PDF quality, heading artwork and GSAP timing.
5. Add intrinsic dimensions to the large SVG logos, arrows and generated social previews while retaining the existing responsive CSS.
6. Review the white `.gvpage__numb` numerals on `#D2B579`. Mobile Lighthouse measured 1.97:1 against a 3:1 large-text target. If the numbers convey sequence, preserve that information and improve contrast. Any visible colour change needs design review.
7. Add content-based asset URLs to the build before enabling long-lived immutable caching. Verify references in HTML, CSS and dynamic imports as well as runtime requests for the player and animations.

These are recommendations only. Re-run both Lighthouse profiles after each change and compare multiple runs with the same settings. Check the first visible animation separately because text can satisfy the LCP measurement before a heading finishes rendering.
