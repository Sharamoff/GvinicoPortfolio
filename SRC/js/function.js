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

links.forEach((link, i) => link.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  closeIndex();
  const target = sections[i];
  target.tabIndex = -1;
  target.focus({preventScroll:true});
  scrollToSection(target);
  history.replaceState(null, "", link.hash);
  markSection();
}));
