const keepFancyboxScrollInside = (event) => {
  if (event.cancelable) event.preventDefault();
  event.stopPropagation();
};

const isMobileFancybox = () => window.matchMedia('(max-width: 576px)').matches;

Fancybox.bind('#gvpages [data-fancybox]', {
  contentClick: () => (isMobileFancybox() ? 'toggleCover' : 'toggleZoom'),
  Images: {
    Panzoom: {
      maxScale: (panzoom) =>
        isMobileFancybox() ? panzoom.coverScale / panzoom.fullScale : 1
    }
  },
  Carousel: {
    preload: 0
  },
  on: {
    initLayout: (fancybox) => {
      fancybox.container.addEventListener('wheel', keepFancyboxScrollInside, {
        passive: false
      });
      fancybox.container.addEventListener('touchmove', keepFancyboxScrollInside, {
        passive: false
      });
    }
  }
});

const indexNav = document.querySelector(".case-index");
const indexToggle = indexNav.querySelector(".index-toggle");
const links = [...indexNav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
indexNav.hidden = false;
function closeIndex() {
  indexToggle.setAttribute("aria-expanded", "false");
}
indexToggle.addEventListener("click", () => {
  indexToggle.setAttribute("aria-expanded", String(indexToggle.getAttribute("aria-expanded") !== "true"));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && indexToggle.getAttribute("aria-expanded") === "true") {
    closeIndex();
    indexToggle.focus();
  }
});
document.addEventListener("pointerdown", event => {
  if (!indexNav.contains(event.target)) closeIndex();
});
indexNav.addEventListener("focusout", event => {
  if (!indexNav.contains(event.relatedTarget)) closeIndex();
});
let activeIndex = -1;
function markSection() {
  const active = sections.reduce((i, section, n) =>
    section.getBoundingClientRect().top <= innerHeight / 2 ? n : i, 0);
  if (activeIndex === active) return;
  links[activeIndex]?.removeAttribute("aria-current");
  activeIndex = active;
  links[active].setAttribute("aria-current", "location");
  indexNav.dataset.section = sections[active].id;
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

// Keep native snapping, but don't let a second flick carry a heading past the top.
function setupSectionPause() {
  const main = document.querySelector("#gvmain");
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let previous, next, held, release, start;
  let touching = false;

  function clearSwipe() {
    previous = next = null;
  }

  function resume() {
    clearSwipe();
    main.removeEventListener("touchmove", finishSnap);
    if (!held) return;
    clearTimeout(release);
    held = null;
    root.classList.remove("section-pause");
  }

  // A second flick can interrupt native snapping before the first one lands.
  // Finish the nearby snap instead of adding the two gestures' momentum.
  function finishSnap(event) {
    if (!event.cancelable || event.touches.length !== 1) return;
    const dx = start.clientX - event.touches[0].clientX;
    const dy = start.clientY - event.touches[0].clientY;
    if (Math.abs(dy) <= Math.abs(dx)) return;
    // The boundary can be reached between touchstart and the first touchmove.
    if (held) {
      event.preventDefault();
      return;
    }
    const target = dy > 0 ? next : previous;
    if (!target || Math.abs(target.getBoundingClientRect().top) > innerHeight / 2) return;
    event.preventDefault();
    target.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  main.addEventListener("touchstart", event => {
    touching = true;
    clearSwipe();
    if (event.touches.length !== 1) return resume();
    start = event.touches[0];
    if (held || !motion.matches
        || window.visualViewport?.scale > 1 || getComputedStyle(root).scrollSnapType === "none") return;

    // Ignore fractional offsets at the current snap point.
    for (const section of sections) {
      const top = section.getBoundingClientRect().top;
      if (top < -1) previous = section;
      if (top > 1) {
        next = section;
        break;
      }
    }
  }, { passive: true });

  function endTouch(event) {
    touching = event.touches.length > 0;
    // Arm before the next touchstart so the compositor waits for its first move.
    if (!touching && (previous || next)) {
      main.addEventListener("touchmove", finishSnap, { passive: false, once: true });
    }
  }
  main.addEventListener("touchend", endTouch, { passive: true });
  main.addEventListener("touchcancel", endTouch, { passive: true });

  window.addEventListener("scroll", () => {
    if (!previous && !next && !held) return;
    if (!held) {
      if (next && next.getBoundingClientRect().top <= 1) held = next;
      else if (previous && previous.getBoundingClientRect().top >= -1) held = previous;
      else return;
      clearSwipe();
      root.classList.add("section-pause");
      release = setTimeout(resume, 300);
    }
    // touch-action only affects new gestures. Stop a flick already in progress.
    const offset = held.getBoundingClientRect().top;
    if (Math.abs(offset) > 1) window.scrollTo({ top: scrollY + offset, behavior: "instant" });
  }, { passive: true });

  // Menu, anchor and keyboard navigation must be able to cross multiple sections.
  document.addEventListener("click", event => {
    if (event.target.closest("a, button")) resume();
  }, true);
  document.addEventListener("keydown", resume);
  window.addEventListener("wheel", resume, { passive: true });
  // An interrupted snap may emit scrollend after the next touchstart.
  window.addEventListener("scrollend", () => {
    if (!touching) {
      clearSwipe();
      main.removeEventListener("touchmove", finishSnap);
    }
  });
  motion.addEventListener("change", resume);
}
setupSectionPause();

function scrollToSection(target) {
  const pin = window.ScrollTrigger?.getAll().find(scene => scene.pin === target);
  // Land on the completed artwork. Keep the carousel and reading holds at their start.
  const reveal = pin?.animation && target.id !== "gvsocialmedia";
  const top = pin
    ? (reveal ? pin.end - 1 : pin.start)
    : window.scrollY + target.getBoundingClientRect().top;

  if (typeof caseScroller !== "undefined" && caseScroller) {
    caseScroller.scrollTo(top, { duration: 1, easing: t => t * t * (3 - 2 * t) });
  } else {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
  }
}

const nextLinks = document.querySelectorAll("#gvsocialmedia .i-scroll, #gvcomingsoon .darr-scroll--first");
[...links, ...nextLinks].forEach(link => link.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  closeIndex();
  const target = document.querySelector(link.hash);
  const section = link.closest("section");
  const pin = section && window.ScrollTrigger?.getAll().find(scene => scene.pin === section);
  if (pin) {
    // Skip the remaining pin distance before animating the move to the next section.
    if (caseScroller) caseScroller.scrollTo(pin.end, { immediate: true });
    else window.scrollTo({ top: pin.end, behavior: "instant" });
  }
  target.tabIndex = -1;
  target.focus({preventScroll:true});
  scrollToSection(target);
  history.replaceState(null, "", link.hash);
  markSection();
}));
