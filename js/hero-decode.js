// =========================================================================
// HERO TITLE CYBER SCRAMBLE / DECODE ANIMATION
// =========================================================================
(function initHeroDecode() {
  const { reducedMotion } = window.TB;
  const heroTitle = document.getElementById("hero-title");
  const heroTextEl = document.getElementById("hero-title-text");
  if (!heroTitle || !heroTextEl) return;

  const PRIMARY = "Trust Bridge";
  const SECONDARY = "Never go first again.";
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+/<>";
  let animId = null;
  let currentTarget = PRIMARY;

  function decodeTo(target) {
    if (currentTarget === target) return;
    currentTarget = target;

    if (animId) cancelAnimationFrame(animId);

    if (reducedMotion.matches) {
      heroTextEl.textContent = target;
      return;
    }

    const startText = heroTextEl.textContent || PRIMARY;
    const duration = 420;
    const startTime = performance.now();
    heroTitle.classList.add("is-decoding");

    function frame(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const resolvedCount = Math.floor(progress * target.length);
      const activeLen = Math.round(startText.length + (target.length - startText.length) * progress);
      let out = "";

      for (let i = 0; i < activeLen; i++) {
        const targetChar = target[i] ?? "";
        if (i < resolvedCount) {
          out += targetChar;
        } else if (targetChar === " ") {
          out += " ";
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      heroTextEl.textContent = out || target[0];

      if (progress < 1) {
        animId = requestAnimationFrame(frame);
      } else {
        heroTextEl.textContent = target;
        heroTitle.classList.remove("is-decoding");
        animId = null;
      }
    }

    animId = requestAnimationFrame(frame);
  }

  heroTitle.addEventListener("pointerenter", () => decodeTo(SECONDARY));
  heroTitle.addEventListener("pointerleave", () => decodeTo(PRIMARY));
  heroTitle.addEventListener("focus", () => decodeTo(SECONDARY));
  heroTitle.addEventListener("blur", () => decodeTo(PRIMARY));
  heroTitle.addEventListener("click", () => {
    decodeTo(currentTarget === PRIMARY ? SECONDARY : PRIMARY);
  });
})();
