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

  // 3. Staff Verification Checker (Rich Status Card)
  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const ICON_SHIELD =
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
  const ICON_ALERT =
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;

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
          <div class="verify-card verify-card--warn">
            <div class="verify-card-icon">${ICON_ALERT}</div>
            <div class="verify-card-body">
              <div class="verify-card-top">
                <span class="verify-card-label">Invalid Discord ID Format</span>
              </div>
              <p class="verify-card-title">Paste the numeric 17–19 digit User ID</p>
              <p class="verify-card-sub">Enable Discord Developer Mode, right-click the user, and choose <strong>Copy User ID</strong> — do not enter usernames.</p>
            </div>
          </div>`;
        return;
      }

      if (Object.hasOwn(VERIFIED_STAFF, val)) {
        const entry = VERIFIED_STAFF[val];
        const colMatch = entry.match(/\(([^)]+Collateral)\)/i);
        const collateral = colMatch ? colMatch[1] : "Verified";
        const roleLine = entry.replace(/\s*\([^)]+Collateral\)\s*/i, "").trim();

        box.classList.add("ok");
        box.innerHTML = `
          <div class="verify-card verify-card--ok">
            <div class="verify-card-icon">${ICON_SHIELD}</div>
            <div class="verify-card-body">
              <div class="verify-card-top">
                <span class="verify-card-label">Official Verified Staff</span>
                <span class="verify-pill">${escHtml(collateral)}</span>
              </div>
              <p class="verify-card-title">${escHtml(roleLine)}</p>
              <p class="verify-card-sub">ID <code>${escHtml(val)}</code> matches an official Trust Bridge middleman. Always conduct trades inside an official server ticket.</p>
            </div>
          </div>`;
      } else {
        box.classList.add("bad");
        box.innerHTML = `
          <div class="verify-card verify-card--bad">
            <div class="verify-card-icon">${ICON_ALERT}</div>
            <div class="verify-card-body">
              <div class="verify-card-top">
                <span class="verify-card-label">Unverified ID — Do Not Send Funds</span>
              </div>
              <p class="verify-card-title">Not an official Trust Bridge Middleman</p>
              <p class="verify-card-sub">ID <code>${escHtml(val)}</code> is not on our staff roster. Real middlemen never DM first — stop the trade immediately.</p>
            </div>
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
