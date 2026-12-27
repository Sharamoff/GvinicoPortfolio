# Mobile layout and motion

[Architecture](architecture.md) · [Protected heading animations](rules.md#protected-heading-animations)

## Layout

Each full-screen composition owns its minimum height. The outer `.content` wrapper only establishes positioning. Full-screen grids use `100svh` where stable height matters. Text-heavy compact layouts grow with content. Avoid recalculating the entire page on each browser toolbar movement.

- [_grid.scss](../SRC/style/_grid.scss) renders the six tablet heading canvases at half size, up to 383 × 125 CSS pixels. The tablet layout applies above 576 px on both axes with a coarse primary pointer or no hover. The gap from the canvas to the first caption is 20 px. At tablet widths up to 768 px it is 40 px except in the illustration section, which keeps a 20 px gap.
- [_gvillustration.scss](../SRC/style/_gvillustration.scss) fits all eight glasses into one viewport on tablets in both orientations. Portrait mode raises the right group further and distributes spare space around both groups. On narrow screens the left and right boxes use 5:4 and 7:4 ratios. The short landscape layout uses a 4:3 left box.
- [_gvmap.scss](../SRC/style/_gvmap.scss) keeps the descriptions above the SVG. On compact screens the background is anchored to the bottom of the map area. Its size depends on width, independently of the visible browser bar height.
- [_gvsocialmedia.scss](../SRC/style/_gvsocialmedia.scss) scales the 764 × 709 frame, the 268 × 476 post, and its 54 px top offset from one CSS variable, `--frame`. Adjust this variable to resize the composition.

When both viewport dimensions exceed 576 px, the logo, illustration, map, diagrams and social media sections use one viewport height on desktop and tablets. The shared `wide-scene` mixin sizes the layout independently of scroll pinning. The heading scales proportionally with height and the text takes its natural space. The glass compositions scale inside the remaining area. The map SVG preserves its proportions within its own grid row. The diagrams use four rows of eight images in this layout. The carousel sizes its phone frame, posts, and gaps from the remaining row height using container query units. Smaller windows use width-based sizing and natural page scrolling.

## Desktop scenes

[gsap-animation.js](../SRC/js/gsap-animation.js) sets up desktop scenes only when both dimensions are at least 577 px, the primary pointer is fine, hover is available, and reduced motion is off. A section taller than the viewport pins when its bottom reaches the bottom of the viewport. Other sections pin at the top.

| Section | Scroll distance in viewport heights | Effect |
| --- | ---: | --- |
| Logo | 0.65 | Rotate and scale the emblem above 768 px width |
| Illustration | 2.4 | Stagger glasses and reveal stains |
| Map | 1 | Reveal the map container while its player runs independently |
| Schemes | 3 | Reveal diagrams in sequence |
| Social media | 3 | Move through 23 posts with a single linear index tween |

`gvintro` scrolls freely before the first pin at `gvlogo`. The five animated scenes use a 0.35-second scrub. The two additional holds below keep the section visible for half a viewport of scrolling before releasing it. Together the seven pins use 11.05 viewport heights on wide desktops.

- Coming Soon holds before Gvinico.com.
- Gvinico.com holds before the page gallery.

The gallery stays in normal flow. Its `.block-gvpage` entries alternate between −132 px and +132 px of initial horizontal offset. Other directional reveals start 32 px away. Use `data-reveal` with `left`, `right`, `up`, or `down` for directional desktop entrances. Check final opacity after a ScrollTrigger refresh, especially when using GSAP from-tweens.

Lenis runs only in desktop mode. GSAP drives its clock and Lenis forwards scroll updates to ScrollTrigger. The media cleanup removes external callbacks, destroys Lenis, and clears carousel classes and inline ordering. GSAP reverts the timelines and pin spacers.

## Touch and accessibility

The default carousel contains each post once. Native horizontal scrolling snaps to the center of each post. Previous and next buttons move by one container width. The desktop scene uses the same elements and wraps three neighbors per side with CSS ordering.

In native mode IntersectionObserver triggers short CSS reveals. Reduced motion skips those reveals, pins, and smooth scrolling. Both animation players display a static midpoint frame in this mode. With normal motion, each of the six headings starts at frame zero every time it enters the viewport on desktop and mobile. The separate region map resumes from its paused frame. Switching tabs without leaving the viewport also resumes playback. No scroll timeline changes the heading files or their internal timing.

Preloading and playback are separate. The heading player can load up to 250 px before the canvas enters the viewport. The playback observer requires at least 1% visible area. Edge contact alone can report an intersection while the canvas is still below the fold. If a heading fails to load, its player retries once. On desktop and mobile, scroll through all six headings, continue past the last one, then scroll back up. Verify that every heading starts at frame zero in both directions. The original illustration heading starts moving at frame 16 (about 0.53 seconds at 30 fps).

## Verification

The English portfolio revision was checked in Chrome and WebKit across 88 distinct emulated viewport sizes, including 320 × 480, 577 × 320, 1366 × 768 and 3840 × 2160. With reduced motion enabled, check text bounds, gallery controls, the opening and closing sections and the available space for artwork. Short phone screens allow longer sections to scroll naturally. With motion enabled, the volume pricing link, the archive transition and the combined gallery were tested on desktop and mobile.

- Check scrolling in both directions. Verify the last and first posts, one active desktop card, and no residual spacers after switching modes.
- Test 576/577 px on each axis and 768/769 px in width. Toggle reduced motion without reloading. Check the gallery opens and closes in each mode.
- In touch emulation, compare 390 × 740 with 390 × 844. The frame, left illustration, and map should keep their dimensions. Rotate to 844 × 390 and check an 820 × 1180 tablet. Tap without moving, swipe horizontally, and scroll vertically over the posts.
- On physical iOS Safari and Android Chrome, repeat with browser bars expanded and collapsed, including slow drags and momentum scrolling. Desktop WebKit and Chrome emulation do not reproduce the browser toolbar or device GPU.
