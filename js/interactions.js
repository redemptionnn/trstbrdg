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

  // 3. Staff Verification Checker (Minimal callout style)
  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const ICON_CHECK =
    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  const ICON_ALERT =
    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

  const checkerForm = document.getElementById("staff-checker-form");
  if (checkerForm) {
    checkerForm.addEventListener("submit", e => {
      e.preventDefault();
      const rawInput = document.getElementById("staff-id-input").value || "";
      const val = rawInput.replace(/[<@!>\s]/g, "");
      const box = document.getElementById("verify-status-box");
      box.className = "verify-status";
      box.innerHTML = "";
      if (!val) return;

      if (!/^\d{15,21}$/.test(val)) {
        box.classList.add("warn");
        box.innerHTML = `
          <div class="verify-notice verify-notice--warn">
            <div class="verify-notice-head">${ICON_ALERT}<span>Invalid Discord ID format</span></div>
            <p class="verify-notice-meta">Paste the 17–19 digit numerical User ID from Discord (Developer Mode → Copy User ID).</p>
          </div>`;
        return;
      }

      if (Object.hasOwn(VERIFIED_STAFF, val)) {
        box.classList.add("ok");
        box.innerHTML = `
          <div class="verify-notice verify-notice--ok">
            <div class="verify-notice-head">${ICON_CHECK}<span>Verified Official Staff - ${escHtml(VERIFIED_STAFF[val])}</span></div>
            <p class="verify-notice-meta">Matched Discord ID: <code>${escHtml(val)}</code> · Trade inside an official server ticket only.</p>
          </div>`;
      } else {
        box.classList.add("bad");
        box.innerHTML = `
          <div class="verify-notice verify-notice--bad">
            <div class="verify-notice-head">${ICON_ALERT}<span>Unverified ID - Do not send funds</span></div>
            <p class="verify-notice-meta">ID <code>${escHtml(val)}</code> is not on our official staff list. Real middlemen never DM first.</p>
          </div>`;
      }
    });
  }

  // 4. Compact Escrow Fee Calculator
  const calcInput = document.getElementById("fee-calc-amount");
  const calcTier = document.getElementById("fee-calc-tier");
  const calcFee = document.getElementById("fee-calc-fee");
  const calcNet = document.getElementById("fee-calc-net");

  function updateFeeCalc() {
    if (!calcInput || !calcTier || !calcFee || !calcNet) return;
    const amount = parseFloat(calcInput.value);
    if (!Number.isFinite(amount) || amount < 0) {
      calcTier.textContent = "—";
      calcFee.textContent = "—";
      calcNet.textContent = "—";
      return;
    }

    let tier = "";
    let fee = 0;
    if (amount <= 20) {
      tier = "FREE (0%)";
      fee = 0;
    } else if (amount <= 100) {
      tier = "€5 Flat";
      fee = 5;
    } else if (amount <= 500) {
      tier = "4.0%";
      fee = amount * 0.04;
    } else if (amount <= 1500) {
      tier = "3.0%";
      fee = amount * 0.03;
    } else {
      tier = "2.0% VIP";
      fee = amount * 0.02;
    }

    const net = Math.max(0, amount - fee);
    calcTier.textContent = tier;
    calcFee.textContent = `€${fee.toFixed(2)}`;
    calcNet.textContent = `€${net.toFixed(2)}`;
  }

  if (calcInput) {
    calcInput.addEventListener("input", updateFeeCalc);
    updateFeeCalc();
  }
})();
