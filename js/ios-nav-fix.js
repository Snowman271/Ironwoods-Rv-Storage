(() => {
  const header = document.querySelector(".site-header");
  if (!header || !window.visualViewport) return;

  const vv = window.visualViewport;
  let rafId = 0;
  let lastY = null;

  // Ensure stable compositing
  header.style.willChange = "transform";
  header.style.transform = "translate3d(0,0,0)";

  function apply() {
    rafId = 0;

    // Round to whole pixels to remove jitter
    const y = Math.round(vv.offsetTop || 0);

    if (y === lastY) return;
    lastY = y;

    header.style.transform = `translate3d(0, ${y}px, 0)`;
  }

  function schedule() {
    if (rafId) return;
    rafId = requestAnimationFrame(apply);
  }

  vv.addEventListener("scroll", schedule, { passive: true });
  vv.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("scroll", schedule, { passive: true });

  // Initial position
  schedule();
})();

