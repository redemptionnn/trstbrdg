// =========================================================================
// AUTONOMOUS 3D TILT CARD (LISSAJOUS FIGURE-8 SWEEP) & SPECULAR GLARE
// =========================================================================
(function initProfileCard() {
  const { reducedMotion } = window.TB;
  const card3d = document.getElementById("owner-card");

  if (card3d) {
    let rafId = null;
    let isVisible = true;

    function resetCard() {
      card3d.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      card3d.style.setProperty("--mx", "50%");
      card3d.style.setProperty("--my", "50%");
    }

    function tick(now) {
      if (reducedMotion.matches || document.hidden || !isVisible) {
        rafId = null;
        if (reducedMotion.matches) resetCard();
        return;
      }

      const t = now * 0.001;
      // Figure-8 (Lissajous 1:2) with subtle organic phase drift
      const lx = Math.sin(t * 0.72 + Math.sin(t * 0.23) * 0.18);
      const ly = Math.sin(t * 1.44);

      const px = 0.5 + 0.36 * lx;
      const py = 0.5 + 0.3 * ly;
      const rx = (0.5 - py) * 16;
      const ry = (px - 0.5) * 16;

      card3d.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
      card3d.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card3d.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);

      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && !reducedMotion.matches && !document.hidden && isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
      }, { threshold: 0.05 }).observe(card3d);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) resetCard();
      else start();
    });

    start();
  }

  // Dismiss badge tooltips on Escape (WCAG 1.4.13)
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.activeElement?.classList.contains("badge-btn")) {
      document.activeElement.blur();
    }
  });
})();
