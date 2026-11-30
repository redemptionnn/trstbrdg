// =========================================================================
// COUNT-UP METRICS, COPY ID BUTTON & STAFF ID VERIFIER
// =========================================================================
(function initInteractions() {
  const { VERIFIED_STAFF, reducedMotion } = window.TB;

  // 1. Animated Count-up Numbers
  if (!reducedMotion.matches) {
    document.querySelectorAll(".count-up").forEach(el => {
      const target = Number(el.dataset.target);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const duration = 1100;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${prefix}${current.toLocaleString()}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // 2. Copy Button (Invoker Commands + Fallback + VoiceOver Dedup)
  const copyTimers = new WeakMap();
  let lastAnnouncement = "";

  function legacyCopy(text) {
    const prev = document.activeElement;
    const field = Object.assign(document.createElement("textarea"), { value: text });
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
    document.body.append(field);
    field.select();
    try {
      return document.execCommand("copy");
    } finally {
      field.remove();
      prev?.focus({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    let msg = ok ? "Copied" : "Copy failed";
    if (msg === lastAnnouncement) msg += "\u00A0";
    lastAnnouncement = msg;
    tip.textContent = "";
    void button.offsetWidth;
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    requestAnimationFrame(() => { tip.textContent = msg; });
    copyTimers.set(button, setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = "";
    }, 1800));
  }

  async function handleCopy(button, target) {
    const text = (target.textContent || "").trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      reportCopy(button, true);
    } catch {
      if (legacyCopy(text)) {
        reportCopy(button, true);
      } else {
        reportCopy(button, false);
      }
    }
  }

  if ("CommandEvent" in window) {
    document.addEventListener("command", e => {
      if (e.command === "--copy") handleCopy(e.source, e.target);
    }, true);
  } else {
    document.addEventListener("click", e => {
      if (e.defaultPrevented) return;
      const btn = e.target.closest('button[command="--copy"]');
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute("commandfor"));
      if (target) handleCopy(btn, target);
    });
  }

  // 3. Staff Verification Checker (Text only, no borders/backgrounds)
  const checkerForm = document.getElementById("staff-checker-form");
  if (checkerForm) {
    checkerForm.addEventListener("submit", e => {
      e.preventDefault();
      const val = document.getElementById("staff-id-input").value.trim();
      const box = document.getElementById("verify-status-box");
      box.className = "verify-status";
      if (!val) return;
      if (Object.hasOwn(VERIFIED_STAFF, val)) {
        box.classList.add("ok");
        box.textContent = `✅ VERIFIED OFFICIAL STAFF: ${VERIFIED_STAFF[val]}`;
      } else {
        box.classList.add("bad");
        box.textContent = "⚠️ WARNING: This ID is NOT an official Trust Bridge Middleman. Do not send funds!";
      }
    });
  }
})();
