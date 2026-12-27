# Mobile layout and motion

[Architecture](architecture.md) · [Protected heading animations](rules.md#protected-heading-animations)

## Layout

Each full-screen composition owns its minimum height. The outer `.content` wrapper only establishes positioning. Full-screen grids use `100svh` where stable height matters. Text-heavy compact layouts grow with content. Avoid recalculating the entire page on each browser toolbar movement.

- [_grid.scss](../SRC/style/_grid.scss) renders the six tablet heading canvases at half size, up to 383 × 125 CSS pixels. The tablet layout applies above 576 px on both axes with a coarse primary pointer or no hover. The gap from the canvas to the first caption is 20 px. At tablet widths up to 768 px it is 40 px except in the illustration section, which keeps a 20 px gap.
- [_gvillustration.scss](../SRC/style/_gvillustration.scss) fits all eight glasses into one viewport on tablets in both orientations. Portrait mode raises the right group further and distributes spare space around both groups. Phones use two 4:3 compositions, stacked in portrait and side by side above 576 px in landscape. Size the glasses relative to their column and keep both groups visible.
- [_gvmap.scss](../SRC/style/_gvmap.scss) keeps the descriptions above the SVG. On narrow phones the map fits the column width so the eastern and western edges remain visible. On compact screens the background is anchored to the bottom of the map area. Its size depends on width, independently of the visible browser bar height.
- [_gvsocialmedia.scss](../SRC/style/_gvsocialmedia.scss) scales the 764 × 709 frame, the 268 × 476 post, and its 54 px top offset from one CSS variable, `--frame`. Adjust this variable to resize the composition.

When both viewport dimensions exceed 576 px, the logo, illustration, map, diagrams and social media sections use one viewport height on desktop and tablets. The shared `wide-scene` mixin sizes the layout independently of scroll pinning. The heading scales proportionally with height and the text takes its natural space. The glass compositions scale inside the remaining area. The map SVG preserves its proportions within its own grid row. The diagrams use four rows of eight images in this layout. The carousel sizes its phone frame, posts, and gaps from the remaining row height using container query units. Smaller windows use width-based sizing and natural page scrolling.

## Desktop scenes

[gsap-animation.js](../SRC/js/gsap-animation.js) sets up desktop scenes only when both dimensions are at least 577 px, the primary pointer is fine, hover is available, and reduced motion is off. A section taller than the viewport pins when its bottom reaches the bottom of the viewport. Other sections pin at the top.

| Section | Scroll distance in viewport heights | Effect |
| --- | ---: | --- |
| Logo | 0.65 | Rotate and scale the emblem above 768 px width |
| Illustration | 1.8 | Stagger glasses and reveal stains |
| Map | 0.8 | Reveal the map container while its player runs independently |
| Schemes | 1.6 | Reveal diagrams in sequence |
| Social media | 6 | Map pin progress directly to the 23 posts |

`gvintro` scrolls freely before the first pin at `gvlogo`. The four artwork scenes use a 0.5-second scrub. Social posts follow pin progress directly and crossfade in CSS. The two additional holds below keep the section visible for half a viewport of scrolling before releasing it. Together the seven pins use 11.85 viewport heights on wide desktops.

- Coming Soon holds before Gvinico.com.
- Gvinico.com holds before the page gallery.

The gallery stays in normal flow. Its `.block-gvpage` entries alternate between −132 px and +132 px of initial horizontal offset. Other directional reveals start 18 px away. Use `data-reveal` with `left`, `right`, `up`, or `down` for directional desktop entrances. Check final opacity after a ScrollTrigger refresh, especially when using GSAP from-tweens.

Section navigation uses the current ScrollTrigger pin positions on every click. Artwork links land one pixel before the end of the pin so the artwork is fully revealed. The social media section and the two reading holds start at the beginning of their pins. Other destinations use the section’s document position. The desktop Lenis instance handles the one-second transition. Native scrolling uses smooth behaviour unless reduced motion is enabled, in which case navigation is immediate.

Lenis runs only in desktop mode. GSAP drives its clock and Lenis forwards scroll updates to ScrollTrigger. The media cleanup removes external callbacks, destroys Lenis, and releases desktop control of the post index. GSAP reverts the timelines and pin spacers.

## Touch and accessibility

The phone layers 23 images in one grid cell. Changing the active post fades opacity over 300 ms without translating the images. Above 576 px, three fixed greyscale previews on each side show neighbouring posts in cyclic order. Their opacity falls from 60% to 20% towards the edges. Narrow screens show only the phone. Desktop scrolling advances the index through ScrollTrigger over six viewport heights. Left and Right arrow keys, left-button mouse drags and native touch swipes wrap from post 23 to 1 and from 1 to 23. Wheel input stops at the ends. On desktop, dragging, horizontal wheel input and keyboard selection also move the scroll position to the matching point in the pin. Test by dragging to post 23 and scrolling down one notch. The archive section should immediately begin entering the viewport. Outside desktop mode, wheel input over the phone advances posts and passes through at the ends. Use Left and Right while the social section is active. With the phone focused, Home and End select the first and last posts. Keep touch scrolling vertical and leave both posts and diagrams outside Fancybox.

In native mode IntersectionObserver triggers short CSS reveals. Reduced motion skips those reveals, pins, and smooth scrolling. Both animation players display a static midpoint frame in this mode. With normal motion, each of the six headings starts at frame zero every time it enters the viewport on desktop and mobile, then holds at its midpoint. The separate region map resumes from its paused frame. Switching tabs without leaving the viewport also resumes playback. No scroll timeline changes the heading files or their internal timing.

Preloading and playback are separate. The heading player can load up to 250 px before the canvas enters the viewport. The playback observer requires at least 1% visible area. Edge contact alone can report an intersection while the canvas is still below the fold. If a heading fails to load, its player retries once. On desktop and mobile, scroll through all six headings, continue past the last one, then scroll back up. Verify that every heading starts at frame zero in both directions. The original illustration heading starts moving at frame 16 (about 0.53 seconds at 30 fps).

## Verification

The latest layout check covered 67 emulated viewport sizes each in Chrome and WebKit from 320 × 480 to 3840 × 2160, including short landscape windows. With reduced motion enabled, the check measured opening and closing heights, section text bounds, logo centres, map alignment and caption widths. Separate interaction checks covered all ten navigation destinations with motion enabled, the volume pricing anchor, and opening and closing both the product gallery and combined gallery. Verify that dragging, wheel input and the external map link still work after interaction changes.

- Check scrolling in both directions. Verify the last and first posts, one active post, and no residual spacers after switching modes.
- Test 576/577 px on each axis and 768/769 px in width. Toggle reduced motion without reloading. Check the gallery opens and closes in each mode.
- In touch emulation, compare 390 × 740 with 390 × 844. The frame, left illustration, and map should keep their dimensions. Rotate to 844 × 390 and check an 820 × 1180 tablet. Tap without moving, swipe horizontally, and scroll vertically over the posts.
- On physical iOS Safari and Android Chrome, repeat with browser bars expanded and collapsed, including slow drags and momentum scrolling. Desktop WebKit and Chrome emulation do not reproduce the browser toolbar or device GPU.
