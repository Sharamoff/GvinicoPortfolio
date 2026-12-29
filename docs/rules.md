# Gvinico project rules

[Build guide](README.md) · [Section map](architecture.md)

## Before editing

1. Run `git status --short`. Preserve existing user changes, including changes to generated files.
2. Edit the site in `SRC/`. Use Gulp to update `BUILD/`. After removing or renaming resources, save any work that must survive cleanup and run a [clean build](README.md#clean-build).
3. Preserve the archival context and the language of the existing page copy. Write and maintain all project documentation and rules in English. Keep new documentation in `docs/`. Reply to the project owner in Russian. Update the relevant guide whenever the build, structure, or behavior changes.

## Protected heading animations

The owner created the five original heading animations by hand. Preserve `hdr-logo.lottie`, `hdr-illustration.lottie`, `hdr-map.lottie`, `hdr-schemes.lottie`, and `hdr-socialmedia.lottie` in `SRC/animation/` byte for byte. Never edit, re-export, optimize, recompress, or replace them. Preserve their original design source files as well. Of these five packages, publish only the logo. The other four headings use generated JSON display copies.

Keep responsive layout and scroll effects in the surrounding HTML, SCSS, and JavaScript. Preserve the artwork’s aspect ratio and original timing. When changing asset handling, compare source hashes before and after the change and check the built copies against the originals.

The separate Project overview heading uses [hdr-intro.json](../animations/hdr-intro.json). Package it as `animations/intro.json` with the animation ID `intro` in `manifest.json` inside `SRC/animation/hdr-intro.lottie`. Run `gulp animation:build` to copy it to `BUILD/`.

## Editing the page

- Before renaming an ID, class, or attribute, search the HTML, SCSS, and JavaScript for references. Include `gsap.set` initial states, ScrollTrigger selectors, `.sa` slide classes, and `data-fancybox`.
- For a new section, add markup in `SRC/index.html`, a `_<id>.scss` partial in `SRC/style/`, and an import in `main.scss`. Keep pinned scenes in DOM order. Make all content visible when desktop animation is disabled.
- Use shared sizes and colors from `_variables.scss`. When changing thresholds, review both `gsap-animation.js` and `function.js`.
- Preserve script order. Load GSAP and ScrollTrigger before `gsap-animation.js`, the local map player before `lottie-animation.js`, and Fancybox before `function.js`. Keep `type="module"` on `lottie-animation.js`. Edit initialization code and leave minified libraries intact.
- Check asset paths against the output in `BUILD/`. Match filename case and account for deployment under `/_gvinico/`. A leading slash resolves from the domain root.
- When adding a root asset format, update `path.src.static` in `gulpfile.js`. Both `static:build` and `watch` use this pattern. Verify the file appears at the root of `BUILD/`.

- Keep posts in source order without duplicate edge slides. Test taps, horizontal swipes, and vertical scrolling through the carousel.
- Keep scroll scenes inside the GSAP media context. Release custom observers, event handlers, Lenis instances, and ticker callbacks when leaving a mode. Check [motion behavior](motion-review.md) before changing scene timing.

- On phones and tablets, give every section a minimum height of `100svh` and let it grow with its content. Avoid forcing artwork or text into one viewport. In gvschemes, keep the heading above the captions and fit three to eight columns of square diagrams without horizontal scrolling. Cap their size at 140 px.

## Verification

For site changes, run `npx gulp build` or use the active Gulp watcher. Check Sass output and confirm the target file was updated. The project has no automated test command. Select the checks relevant to the change.

| Conditions | What to verify |
| --- | --- |
| 1440 × 900 | Scroll through every section in both directions. Check pinning, transitions, overlaps, and blank screens. |
| 390 × 844 | Check content visibility, carousel swipes, and gallery opening, zooming, and closing. |
| 844 × 390 | Check mobile scrolling with the wide gallery layout. |
| 576 × 800, 577 × 800, 800 × 576, 800 × 577 | Reload at each size and check both boundaries. Resize again without reloading and check cleanup, including at 768 and 769 px. |
| Asset changes | Check network requests and console errors. Verify both the map heading and visibility-based map playback. |

Finish with `git diff --check` and `git status --short`. Review source and output changes separately from unrelated work. For documentation-only changes, check relative links and commands without rebuilding the site.
