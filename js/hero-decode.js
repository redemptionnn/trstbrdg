// =========================================================================
// HERO TITLE CYBER SCRAMBLE / DECODE ANIMATION (Auto-cycle 8s / 3s only)
// =========================================================================
(function initHeroDecode() {
  const { reducedMotion } = window.TB;
  const heroTitle = document.getElementById("hero-title");
  const heroTextEl = document.getElementById("hero-title-text");
  if (!heroTitle || !heroTextEl) return;

  const PRIMARY = "Trust Bridge";
  const SECONDARY = "Never go first again.";
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+/<>";
  const AUTO_INTERVAL_MS = 8000;
  const HOLD_SECONDARY_MS = 3000;

  let animId = null;
  let currentTarget = PRIMARY;
  let cycleTimer = null;
  let revertTimer = null;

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

  function clearAutoTimers() {
    if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
    if (revertTimer) { clearTimeout(revertTimer); revertTimer = null; }
  }

  function scheduleNextCycle() {
    clearAutoTimers();
    if (document.hidden) return;
    cycleTimer = setTimeout(() => {
      if (document.hidden) return;
      decodeTo(SECONDARY);
      revertTimer = setTimeout(() => {
        decodeTo(PRIMARY);
        scheduleNextCycle();
      }, HOLD_SECONDARY_MS);
    }, AUTO_INTERVAL_MS);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearAutoTimers();
    } else {
      decodeTo(PRIMARY);
      scheduleNextCycle();
    }
  });

  scheduleNextCycle();
})();
