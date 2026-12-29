// Layer the original images in the phone. Wheel, swipe and keys share one index.
const posts = document.querySelector("#posts");
const slides = Array.from(posts.children);
// Decorative slots stay fixed as the images in the phone crossfade.
const previews = [-3, -2, -1, 1, 2, 3].map(offset => {
  const slot = document.createElement("div");
  slot.className = "post-preview";
  slot.setAttribute("aria-hidden", "true");
  slot.style.setProperty("--offset", offset);
  const image = document.createElement("img");
  image.alt = "";
  slot.append(image);
  posts.append(slot);
  return { image, offset };
});
let index = -1;
let postPin = null;

function showPost(next) {
  next = Math.max(0, Math.min(slides.length - 1, next));
  if (next === index) return;
  index = next;
  for (const { image, offset } of previews) {
    const source = slides[(index + offset + slides.length) % slides.length];
    image.src = source.firstElementChild.src;
  }
  slides.forEach((slide, i) => {
    slide.classList.toggle("sa--active", i === index);
    slide.setAttribute("aria-hidden", String(i !== index));
  });
}
showPost(0);

// Manual input must also move the scroll position through the pinned section.
function selectPost(next) {
  const previous = index;
  showPost(next);
  if (!postPin || previous === index) return;

  const progress = index / (slides.length - 1);
  const top = postPin.start + progress * (postPin.end - postPin.start);
  if (caseScroller) caseScroller.scrollTo(top, { immediate: true });
  else window.scrollTo({ top, behavior: "instant" });
  ScrollTrigger.update();
}

function wrapPost(next) {
  return ((next % slides.length) + slides.length) % slides.length;
}

let drag;
posts.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !event.isPrimary) return;
  posts.setPointerCapture(event.pointerId);
  drag = { x: event.clientX, start: index };
});
posts.addEventListener("pointermove", event => {
  if (!drag || !posts.hasPointerCapture(event.pointerId)) return;
  const distance = drag.x - event.clientX;
  const step = Math.max(64, slides[0].clientWidth * 0.4);
  const next = drag.start + Math.round(distance / step);
  const wrap = event.pointerType === "mouse" || (event.pointerType === "touch" && !postPin);
  selectPost(wrap ? wrapPost(next) : next);
});
posts.addEventListener("lostpointercapture", () => { drag = null; });
document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const arrow = event.key === "ArrowRight" || event.key === "ArrowLeft";
  if (!arrow && event.target !== posts) return;
  if (event.target.closest("input, textarea, select, [contenteditable], [role=dialog], .case-index")) return;
  const nav = document.querySelector(".case-index");
  if (nav.dataset.section !== "gvsocialmedia" || nav.querySelector('[aria-expanded="true"]')) return;
  const keys = { ArrowRight: wrapPost(index + 1), ArrowLeft: wrapPost(index - 1), Home: 0, End: slides.length - 1 };
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  selectPost(keys[event.key]);
});

let wheelTime = 0;
posts.addEventListener("wheel", event => {
  if (event.ctrlKey) return;
  const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  if (!horizontal && (postPin || event.deltaY < 0)) return;
  const step = Math.sign(horizontal ? event.deltaX : event.deltaY);
  if (index + step < 0 || index + step >= slides.length) return;
  event.preventDefault();
  event.stopPropagation();
  if (event.timeStamp - wheelTime < 300) return;
  wheelTime = event.timeStamp;
  selectPost(index + step);
}, { passive: false });

function desktopCarousel() {
  postPin = ScrollTrigger.create({
    ...pinOptions("#gvsocialmedia", 6),
    onUpdate(self) {
      // Upward anchor navigation can cross the pin without playing the posts backwards.
      if (self.direction < 0 && self.progress > 0) return;
      showPost(Math.round(self.progress * (slides.length - 1)));
    }
  });
  return () => { postPin = null; };
}

function nativeReveals() {
  if (!("IntersectionObserver" in window)) return;
  const elements = document.querySelectorAll("[data-reveal], .gvschemes__s img");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("reveal-once");
      observer.unobserve(entry.target);
    });
  });
  elements.forEach(element => observer.observe(element));
  return () => {
    observer.disconnect();
    elements.forEach(element => element.classList.remove("reveal-once"));
  };
}

function pinOptions(trigger, screens) {
  return {
    trigger,
    start: self => self.trigger.offsetHeight > innerHeight ? "bottom bottom" : "top top",
    end: () => "+=" + Math.round(innerHeight * screens),
    // Predictive pinning can briefly expose skipped headings during fast scroll jumps.
    pin: true
  };
}

function scene(trigger, screens) {
  return gsap.timeline({
    defaults: { ease: "power2.out" },
    scrollTrigger: { ...pinOptions(trigger, screens), scrub: 0.5 }
  });
}

function artworkScenes(wide, pinSchemes) {
  if (wide) {
    scene("#gvlogo", 0.65)
      .from(".gvlogo-biglogo img", { opacity: 0, scale: 0.5, rotation: -360, ease: "power2.inOut" });
  }

  scene("#gvillustration", 1.8)
    .from(".ill-l > div", { y: 50, opacity: 0, duration: 1, stagger: 0.38, ease: "power3.out" })
    .from(".ill-r > div", { y: 360, opacity: 0, duration: 1, stagger: 0.45, ease: "power3.out" }, "-=1")
    .from(".blockill-stains", { xPercent: 110, opacity: 0, duration: 1.4 }, "-=0.3")
    .to({}, { duration: 1.3 });

  scene("#gvmap", 0.8)
    .from(".map-animation", { "--map-entry-y": "100px", opacity: 0, duration: 1 })
    .to({}, { duration: 1 });

  if (!pinSchemes) return;
  scene("#gvschemes", 1.6)
    .from(".gvschemes__s img", { y: 70, opacity: 0, duration: 0.6, stagger: 0.09 })
    .to({}, { duration: 2 });
}

function desktopReveals() {
  gsap.from(".results > div", { opacity: 0, y: 12, duration: 0.5, stagger: 0.1,
    scrollTrigger: { trigger: ".results", start: "top 94%", once: true } });
  gsap.utils.toArray("[data-reveal], .darr-scroll--first, .darr-scroll--sec").forEach(element => {
    const direction = element.dataset.reveal;
    const distance = element.matches("#gvpages .block-gvpage") ? 132 : 18;
    gsap.from(element, {
      x: direction === "left" ? -distance : direction === "right" ? distance : 0,
      y: direction === "down" ? -22 : direction === "up" || !direction ? 24 : 0,
      opacity: 0,
      duration: 0.42,
      ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 94%", once: true }
    });
  });
}

// Section navigation shares the desktop scroller only while its media query matches.
let caseScroller = null;

function smoothScroll(overview, gallery) {
  if (!window.Lenis) return;
  let pending = null;
  let releaseAt = 0;
  function clearPause() {
    pending = null;
    releaseAt = 0;
  }
  const lenis = new Lenis({
    duration: 1,
    prevent: node => node.classList.contains("fancybox__container"),
    virtualScroll(input) {
      if (input.event.type !== "wheel" || input.event.ctrlKey || !input.deltaY) return;
      const direction = Math.sign(input.deltaY);
      const current = Math.round(lenis.scroll);
      if (pending && pending.direction !== direction) clearPause();
      if (releaseAt) {
        if (performance.now() < releaseAt) {
          input.event.preventDefault();
          return false;
        }
        clearPause();
      }

      // Stop at the nearest section start in the direction of travel.
      const overviewTop = Math.round(overview.start);
      const galleryTop = Math.round(gallery.start);
      const top = direction > 0
        ? (current < overviewTop ? overviewTop : galleryTop)
        : (current > galleryTop ? galleryTop : overviewTop);
      if ((top - current) * direction <= 0) return;
      const distance = top - lenis.targetScroll;
      if ((input.deltaY - distance) * direction >= 0) {
        pending = { top, direction };
        if (distance * direction <= 0) {
          input.event.preventDefault();
          return false;
        }
        input.deltaY = distance;
      }
    }
  });
  lenis.on("scroll", () => {
    // Discard upward momentum and use the same arrival pause as the other sections.
    // Menu animations track their current position, and manual post changes are instant.
    if (postPin && lenis.direction < 0 && lenis.scroll > postPin.start && lenis.scroll < postPin.end
        && (lenis.isScrolling === "native" || lenis.targetScroll < lenis.scroll)) {
      pending = { top: Math.round(postPin.start), direction: -1 };
      lenis.scrollTo(pending.top, { immediate: true });
      return;
    }
    if (!pending) return;
    const remaining = (pending.top - Math.round(lenis.scroll)) * pending.direction;
    if (remaining < 0 || (releaseAt && remaining > 0)) clearPause();
    else if (!remaining && !releaseAt) releaseAt = performance.now() + 300;
  });
  caseScroller = lenis;
  const tick = time => lenis.raf(time * 1000);
  const resize = () => {
    clearPause();
    lenis.resize();
  };
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  ScrollTrigger.addEventListener("refresh", resize);
  return () => {
    gsap.ticker.remove(tick);
    ScrollTrigger.removeEventListener("refresh", resize);
    caseScroller = null;
    lenis.destroy();
  };
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add({
    all: "all",
    pinSchemes: "(min-width: 992px) and (min-height: 680px)",
    wide: "(min-width: 769px) and (hover: hover) and (pointer: fine)",
    desktop: "(min-width: 577px) and (min-height: 577px) and (hover: hover) and (pointer: fine)",
    reduced: "(prefers-reduced-motion: reduce)"
  }, ({ conditions }) => {
    if (!conditions.desktop || conditions.reduced) {
      return conditions.reduced ? undefined : nativeReveals();
    }

    artworkScenes(conditions.wide, conditions.pinSchemes);
    const stopCarousel = desktopCarousel();
    // A wrapped drag jumps six viewports. Predictive pinning would cover the last post.
    ScrollTrigger.create(pinOptions("#gvcomingsoon", 0.5));
    const overview = ScrollTrigger.create({ trigger: "#gvcom", start: "top top" });
    const gallery = ScrollTrigger.create({ trigger: "#gvpages", start: "top top" });
    const stopScroll = smoothScroll(overview, gallery);
    desktopReveals();
    ScrollTrigger.refresh();
    return () => {
      stopCarousel();
      if (stopScroll) stopScroll();
    };
  });
}
