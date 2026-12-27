// Native scrolling and visible content are the baseline, including when a CDN fails.
const posts = document.querySelector("#posts");
const slides = Array.from(posts.children);
const carousel = posts.parentElement;
const controls = carousel.querySelectorAll("button");

function nativeCarousel(reduced) {
  const [previous, next] = controls;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const update = () => {
    previous.disabled = posts.scrollLeft <= 1;
    next.disabled = posts.scrollLeft + posts.clientWidth >= posts.scrollWidth - 1;
  };

  controls.forEach(button => {
    button.hidden = false;
    button.addEventListener("click", () => {
      posts.scrollBy({
        left: posts.clientWidth * (button === previous ? -1 : 1),
        behavior: reduced ? "instant" : "smooth"
      });
    }, options);
  });
  posts.addEventListener("scroll", update, options);
  window.addEventListener("resize", update, options);
  update();

  return () => {
    controller.abort();
    controls.forEach(button => { button.hidden = true; });
    posts.scrollLeft = 0;
  };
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
    scrollTrigger: { ...pinOptions(trigger, screens), scrub: 0.35 }
  });
}

function artworkScenes(wide) {
  if (wide) {
    scene("#gvlogo", 0.65)
      .from(".gvlogo-biglogo img", { opacity: 0, scale: 0.5, rotation: -360, ease: "power2.inOut" });
  }

  scene("#gvillustration", 2.4)
    .from(".ill-l > div", { y: 50, opacity: 0, duration: 1, stagger: 0.5 })
    .from(".ill-r > div", { y: 600, opacity: 0, duration: 1, stagger: 0.6 }, "-=1")
    .from(".blockill-stains", { xPercent: 110, opacity: 0, duration: 2 })
    .to({}, { duration: 1 });

  scene("#gvmap", 1)
    .from(".map-animation", { y: 100, opacity: 0, duration: 1 })
    .to({}, { duration: 1 });

  scene("#gvschemes", 3)
    .from(".gvschemes__s img", { y: 70, opacity: 0, duration: 0.6, stagger: 0.24 })
    .to({}, { duration: 2 });
}

function desktopCarousel() {
  // Wrap only the three neighbors on either side. Each post exists once in the DOM.
  const positions = ["sa--active", "sa--l", "sa--ll", "sa--lll"];
  const state = { index: 0 };
  let current = -1;
  const clear = () => slides.forEach(slide => {
    slide.classList.remove(...positions);
    slide.style.removeProperty("order");
  });
  const render = () => {
    const index = Math.round(state.index);
    if (current === index) return;
    current = index;
    clear();
    const radius = positions.length - 1;
    for (let offset = -radius; offset <= radius; offset++) {
      const slide = slides[(index + offset + slides.length) % slides.length];
      slide.style.order = offset;
      slide.classList.add(positions[Math.abs(offset)]);
    }
  };

  carousel.classList.add("is-pinned-carousel");
  posts.removeAttribute("tabindex");
  render();
  scene("#gvsocialmedia", 3)
    .to(state, { index: slides.length - 1, duration: slides.length - 1, ease: "none", onUpdate: render }, 2)
    .to({}, { duration: 2 });

  return () => {
    clear();
    carousel.classList.remove("is-pinned-carousel");
    posts.tabIndex = 0;
  };
}

function desktopReveals() {
  gsap.utils.toArray("[data-reveal], .darr-scroll--first, .darr-scroll--sec").forEach(element => {
    const direction = element.dataset.reveal;
    const distance = element.matches("#gvpages .block-gvpage") ? 132 : 32;
    gsap.from(element, {
      x: direction === "left" ? -distance : direction === "right" ? distance : 0,
      y: direction === "down" ? -22 : direction === "up" || !direction ? 24 : 0,
      opacity: 0,
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: { trigger: element, start: "top 94%", once: true }
    });
  });
}

function smoothScroll() {
  if (!window.Lenis) return;
  const lenis = new Lenis({ duration: 1, prevent: node => node.classList.contains("fancybox__container") });
  const tick = time => lenis.raf(time * 1000);
  const resize = () => lenis.resize();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  ScrollTrigger.addEventListener("refresh", resize);
  return () => {
    gsap.ticker.remove(tick);
    ScrollTrigger.removeEventListener("refresh", resize);
    lenis.destroy();
  };
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add({
    all: "all",
    wide: "(min-width: 769px) and (hover: hover) and (pointer: fine)",
    desktop: "(min-width: 577px) and (min-height: 577px) and (hover: hover) and (pointer: fine)",
    reduced: "(prefers-reduced-motion: reduce)"
  }, ({ conditions }) => {
    if (!conditions.desktop || conditions.reduced) {
      const stopCarousel = nativeCarousel(conditions.reduced);
      const stopReveals = !conditions.reduced && nativeReveals();
      return () => {
        stopCarousel();
        if (stopReveals) stopReveals();
      };
    }

    const stopScroll = smoothScroll();
    artworkScenes(conditions.wide);
    const stopCarousel = desktopCarousel();
    for (const section of ["#gvcomingsoon", "#gvcom"]) {
      ScrollTrigger.create({ ...pinOptions(section, 0.5), anticipatePin: 1 });
    }
    desktopReveals();
    ScrollTrigger.refresh();
    return () => {
      stopCarousel();
      if (stopScroll) stopScroll();
    };
  });
} else {
  nativeCarousel(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
