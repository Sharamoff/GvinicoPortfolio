const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// Keep CSS rounding in device pixels when zoom or the active monitor changes.
function syncHeadingPixel() {
  const ratio = window.devicePixelRatio || 1;
  const style = document.documentElement.style;
  style.setProperty("--heading-pixel", 1 / ratio + "px");
  // Whole CSS pixels also prevent WebKit rounding the canvas on 3x screens.
  const step = Number.isInteger(ratio) && ratio % 2 ? 2 : 2 / ratio;
  style.setProperty("--heading-step", step + "px");
  matchMedia("(resolution: " + ratio + "dppx)").addEventListener("change", syncHeadingPixel, { once: true });
}
syncHeadingPixel();

// Let the players keep their own clocks. Scrolling controls visibility only.
function managePlayback(element, player, still, onEntry) {
  let visible = false;
  let entering = true;
  function sync() {
    if (reduced.matches) {
      player.pause();
      still();
      entering = true;
    } else if (visible && !document.hidden) {
      if (entering && onEntry) onEntry();
      entering = false;
      player.play();
    } else {
      player.pause();
    }
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      // Edge contact counts as intersection even when the canvas is entirely below the fold.
      visible = entry.intersectionRatio >= 0.01;
      if (!visible) entering = true;
      sync();
    }, { threshold: 0.01 });
    observer.observe(element);
  } else {
    visible = true;
  }
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
}

const map = document.getElementById("map-lottie");
const animation = window.lottie.loadAnimation({
  container: map,
  loop: true,
  autoplay: false,
  path: "animation/map.json"
});
animation.addEventListener("DOMLoaded", () => {
  managePlayback(map, animation, () => animation.goToAndStop(Math.floor(animation.totalFrames / 2), true));
});

// Keep the tested renderer. Version 0.85.0 can reuse detached image data after resizing in WebKit.
import("https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web@0.62.0/+esm").then(({ DotLottie }) => {
  function initialize(canvas) {
    const name = canvas.id.replace(/-lottie$/, "");
    const player = new DotLottie({
      canvas,
      src: "animation/" + name + ".lottie",
      autoplay: false,
      loop: true,
      renderConfig: { autoResize: true, freezeOnOffscreen: false }
    });
    player.addEventListener("load", () => {
      managePlayback(canvas, player,
        () => player.setFrame(Math.floor(player.totalFrames / 2)),
        () => player.setFrame(0)
      );
    });
    function retry() {
      player.removeEventListener("loadError", retry);
      player.load({ src: "animation/" + name + ".lottie", autoplay: false, loop: true });
    }
    player.addEventListener("loadError", retry);
  }

  const headings = document.querySelectorAll("canvas.hdr-animation");
  if (!("IntersectionObserver" in window)) {
    headings.forEach(initialize);
    return;
  }
  const preload = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      preload.unobserve(entry.target);
      initialize(entry.target);
    });
  }, { rootMargin: "250px 0px" });
  headings.forEach(canvas => preload.observe(canvas));
});
