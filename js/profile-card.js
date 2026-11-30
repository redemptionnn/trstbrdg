// =========================================================================
// 3D INTERACTIVE TILT CARD, SPECULAR GLARE & TOOLTIP DISMISSAL
// =========================================================================
(function initProfileCard() {
  const { reducedMotion } = window.TB;
  const card3d = document.getElementById("owner-card");

  if (card3d && window.matchMedia("(hover: hover)").matches) {
    card3d.addEventListener("pointermove", e => {
      if (reducedMotion.matches) return;
      const rect = card3d.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 14;
      const ry = (px - 0.5) * 14;
      card3d.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
      card3d.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card3d.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });

    card3d.addEventListener("pointerleave", () => {
      card3d.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    });
  }

  // Dismiss badge tooltips on Escape (WCAG 1.4.13)
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.activeElement?.classList.contains("badge-btn")) {
      document.activeElement.blur();
    }
  });
})();
