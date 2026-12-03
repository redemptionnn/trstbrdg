// =========================================================================
// HOW ESCROW WORKS — QUADRATIC BEZIER rAF PHYSICS ENGINE (Desktop + Mobile)
// =========================================================================
(function initEscrowStory() {
  const reducedMotion = window.TB?.reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)");
  const section = document.getElementById("how-it-works");
  const track = section?.querySelector(".flow-pulse-track");
  const plane = section?.querySelector(".kinetic-plane");
  const pkg = section?.querySelector(".kinetic-package");
  const payout = section?.querySelector(".kinetic-payout");
  const icons = section ? Array.from(section.querySelectorAll(".flow-icon")) : [];
  const shackle = section?.querySelector(".lock-shackle");
  const ring2 = section?.querySelector(".flow-step--2 .step-ring");
  const swapSvg = section?.querySelector(".swap-svg");
  const swapUp = section?.querySelector(".swap-up");
  const swapDown = section?.querySelector(".swap-down");
  const ring4 = section?.querySelector(".flow-step--4 .step-ring");
  const burst4 = section?.querySelector(".step-burst");
  const checkDraw = section?.querySelector(".check-draw");

  if (!section || !track || icons.length < 4) return;

  let pts = [
    { x: 0, y: 0 },
    { x: 260, y: 0 },
    { x: 520, y: 0 },
    { x: 780, y: 0 }
  ];
  let storyRaf = null;
  let isVisible = true;
  const ACTIVE_MS = 6400;
  const PAUSE_MS = 4000;
  const CYCLE = ACTIVE_MS + PAUSE_MS;

  function measure() {
    const baseRect = track.getBoundingClientRect();
    if (baseRect.width === 0 && baseRect.height === 0) return;
    const centers = icons.map(el => {
      const r = el.getBoundingClientRect();
      return {
        x: (r.left + r.width * 0.5) - baseRect.left,
        y: (r.top + r.height * 0.5) - baseRect.top
      };
    });
    if (centers[3].x > centers[0].x || centers[3].y > centers[0].y) {
      pts = centers;
    }
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(measure).observe(section);
  }
  window.addEventListener("resize", measure);
  measure();

  function ease(u) {
    return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
  }

  function controlPoint(a, b, arc) {
    const dx = Math.abs(b.x - a.x);
    const dy = Math.abs(b.y - a.y);
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    // Horizontal flight arcs upward; vertical mobile flight travels cleanly inside the left icon rail
    if (dx >= dy) {
      return { cx: mx, cy: my - arc };
    }
    return { cx: mx - 6, cy: my };
  }

  function bezierQ(a, b, arc, u) {
    const { cx, cy } = controlPoint(a, b, arc);
    const omt = 1 - u;
    const x = omt * omt * a.x + 2 * omt * u * cx + u * u * b.x;
    const y = omt * omt * a.y + 2 * omt * u * cy + u * u * b.y;
    const dxdt = 2 * omt * (cx - a.x) + 2 * u * (b.x - cx);
    const dydt = 2 * omt * (cy - a.y) + 2 * u * (b.y - cy);
    const deg = Math.atan2(dydt, dxdt) * (180 / Math.PI);
    return { x, y, deg };
  }

  function tickStory(now) {
    if (reducedMotion.matches || document.hidden || !isVisible) {
      storyRaf = null;
      return;
    }

    const isVertical = window.innerWidth <= 560;
    const baseDeg = isVertical ? 90 : 0;
    const elapsed = now % CYCLE;

    // 4-second calm resting state after each completed cycle
    if (elapsed >= ACTIVE_MS) {
      const pauseElapsed = elapsed - ACTIVE_MS;
      const keepDone = pauseElapsed < PAUSE_MS - 350;

      plane.style.opacity = "1";
      plane.style.transform = `translate3d(${pts[0].x.toFixed(2)}px, ${pts[0].y.toFixed(2)}px, 0) rotateZ(${baseDeg}deg) scale(1)`;
      pkg.style.opacity = "0";
      payout.style.opacity = "0";

      icons[1].style.color = "";
      icons[1].style.transform = "";
      shackle.style.transform = "translate3d(0, -2.2px, 0)";
      ring2.style.opacity = "0";

      icons[2].style.color = "";
      swapSvg.style.transform = "";
      swapUp.style.transform = "";
      swapDown.style.transform = "";

      icons[3].style.color = keepDone ? "#34d399" : "";
      icons[3].style.transform = "";
      checkDraw.style.strokeDashoffset = keepDone ? "0" : "20";
      ring4.style.opacity = "0";
      burst4.style.opacity = "0";

      storyRaf = requestAnimationFrame(tickStory);
      return;
    }

    const t = elapsed / ACTIVE_MS;

    // 1) Paper Plane flight: Step 1 -> Step 2 (pure analytic Bezier arc)
    if (t < 0.04) {
      const u = ease(t / 0.04);
      const startY = isVertical ? pts[0].y + 2 * u : pts[0].y - 2 * u;
      const startDeg = baseDeg + (isVertical ? 6 * u : -12 * u);
      plane.style.opacity = "1";
      plane.style.transform = `translate3d(${pts[0].x.toFixed(2)}px, ${startY.toFixed(2)}px, 0) rotateZ(${startDeg.toFixed(2)}deg) scale(${(1 + 0.08 * u).toFixed(3)})`;
    } else if (t < 0.28) {
      const raw = (t - 0.04) / 0.24;
      const u = ease(raw);
      const pos = isVertical
        ? bezierQ({ x: pts[0].x, y: pts[0].y + 2 }, { x: pts[1].x, y: pts[1].y - 1 }, 26, u)
        : bezierQ({ x: pts[0].x, y: pts[0].y - 2 }, { x: pts[1].x, y: pts[1].y + 1 }, 26, u);
      const fadeOut = raw > 0.84 ? Math.max(0, 1 - (raw - 0.84) / 0.16) : 1;
      const sc = raw > 0.84 ? 1.05 - ((raw - 0.84) / 0.16) * 0.7 : 1.08 + Math.sin(raw * Math.PI) * 0.1;
      plane.style.opacity = fadeOut.toFixed(3);
      plane.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0) rotateZ(${pos.deg.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    } else if (t >= 0.90) {
      const u = ease((t - 0.90) / 0.10);
      plane.style.opacity = u.toFixed(3);
      plane.style.transform = `translate3d(${pts[0].x.toFixed(2)}px, ${pts[0].y.toFixed(2)}px, 0) rotateZ(${baseDeg}deg) scale(${(0.85 + 0.15 * u).toFixed(3)})`;
    } else {
      plane.style.opacity = "0";
    }

    // 2) Step 2 Vault Shield recoil + Shackle slam + Halo ring
    if (t >= 0.25 && t < 0.50) {
      const u = (t - 0.25) / 0.25;
      const spring = Math.sin(u * Math.PI * 2.5) * Math.exp(-u * 6.5);
      const sx = 1 + spring * 0.22;
      const sy = 1 - spring * 0.14;
      icons[1].style.color = "#ffffff";
      icons[1].style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

      const lockU = u < 0.15 ? ease(u / 0.15) : (u > 0.85 ? 1 - ease((u - 0.85) / 0.15) : 1);
      shackle.style.transform = `translate3d(0, ${(-2.2 + 2.6 * lockU).toFixed(2)}px, 0)`;

      const ringU = Math.min(1, u / 0.55);
      ring2.style.opacity = (Math.sin(ringU * Math.PI) * 0.85).toFixed(3);
      ring2.style.transform = `scale(${(0.65 + 1.15 * ringU).toFixed(3)})`;
    } else {
      icons[1].style.color = "";
      icons[1].style.transform = "";
      shackle.style.transform = "translate3d(0, -2.2px, 0)";
      ring2.style.opacity = "0";
    }

    // 3) Isometric Package Bezier flight: Step 2 -> Step 3
    if (t >= 0.48 && t < 0.68) {
      const raw = (t - 0.48) / 0.20;
      const u = ease(raw);
      const pos = bezierQ(pts[1], pts[2], 24, u);
      const fade = raw < 0.15 ? raw / 0.15 : (raw > 0.85 ? (1 - raw) / 0.15 : 1);
      const tilt = Math.sin(raw * Math.PI * 2) * 9;
      pkg.style.opacity = Math.max(0, fade).toFixed(3);
      pkg.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0) rotateZ(${tilt.toFixed(2)}deg) scale(${(0.92 + 0.2 * Math.sin(raw * Math.PI)).toFixed(3)})`;
    } else {
      pkg.style.opacity = "0";
    }

    // 4) Step 3 Swap 180deg spin + cross slide
    if (t >= 0.65 && t < 0.80) {
      const raw = (t - 0.65) / 0.15;
      const u = ease(raw);
      const slide = Math.sin(raw * Math.PI) * 3.4;
      icons[2].style.color = "#ffffff";
      swapSvg.style.transform = `rotateZ(${(u * 180).toFixed(2)}deg) scale(${(1 + 0.16 * Math.sin(raw * Math.PI)).toFixed(3)})`;
      swapUp.style.transform = `translate3d(0, ${(-slide).toFixed(2)}px, 0)`;
      swapDown.style.transform = `translate3d(0, ${slide.toFixed(2)}px, 0)`;
    } else {
      icons[2].style.color = "";
      swapSvg.style.transform = "";
      swapUp.style.transform = "";
      swapDown.style.transform = "";
    }

    // 5) Payout $ Coin Bezier flight: Step 3 -> Step 4
    if (t >= 0.77 && t < 0.92) {
      const raw = (t - 0.77) / 0.15;
      const u = ease(raw);
      const pos = bezierQ(pts[2], pts[3], 22, u);
      const fade = raw < 0.15 ? raw / 0.15 : (raw > 0.85 ? (1 - raw) / 0.15 : 1);
      payout.style.opacity = Math.max(0, fade).toFixed(3);
      payout.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0) rotateZ(${(Math.sin(raw * Math.PI) * 14).toFixed(2)}deg) scale(${(0.95 + 0.18 * Math.sin(raw * Math.PI)).toFixed(3)})`;
    } else {
      payout.style.opacity = "0";
    }

    // 6) Step 4 Checkmark draw + pop + burst
    if (t >= 0.89) {
      const raw = (t - 0.89) / 0.11;
      const drawU = ease(Math.min(1, raw * 1.4));
      const pop = Math.sin(raw * Math.PI) * 0.22;
      icons[3].style.color = "#34d399";
      icons[3].style.transform = `scale(${(1 + pop).toFixed(3)})`;
      checkDraw.style.strokeDashoffset = (20 * (1 - drawU)).toFixed(2);
      ring4.style.opacity = (Math.sin(raw * Math.PI) * 0.9).toFixed(3);
      ring4.style.transform = `scale(${(0.7 + 1.1 * raw).toFixed(3)})`;
      burst4.style.opacity = (Math.sin(raw * Math.PI) * 0.85).toFixed(3);
      burst4.style.transform = `scale(${(0.55 + 0.9 * raw).toFixed(3)}) rotateZ(${(raw * 18).toFixed(1)}deg)`;
    } else {
      icons[3].style.color = "";
      icons[3].style.transform = "";
      checkDraw.style.strokeDashoffset = "20";
      ring4.style.opacity = "0";
      burst4.style.opacity = "0";
    }

    storyRaf = requestAnimationFrame(tickStory);
  }

  function startStory() {
    if (!storyRaf && !reducedMotion.matches && !document.hidden && isVisible) {
      measure();
      storyRaf = requestAnimationFrame(tickStory);
    }
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) startStory();
    }, { threshold: 0.05 }).observe(section);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) startStory(); });
  window.addEventListener("resize", startStory);
  startStory();
})();
