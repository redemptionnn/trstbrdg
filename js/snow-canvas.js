// =========================================================================
// REALISTIC CRYSTALLINE SNOWFLAKES (Subtle opacity, no bottom snowbank)
// =========================================================================
(function initSnowParticles() {
  const reducedMotion = window.TB?.reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.getElementById("snow-particles-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Pre-render 4 distinct 6-branched crystalline snowflake sprites onto 48x48 offscreen canvases
  function buildSnowflakeSprite(variant) {
    const off = document.createElement("canvas");
    off.width = 48;
    off.height = 48;
    const octx = off.getContext("2d");
    const cx = 24;
    const cy = 24;

    const halo = octx.createRadialGradient(cx, cy, 1, cx, cy, 22);
    halo.addColorStop(0, "rgba(255, 255, 255, 0.21)");
    halo.addColorStop(0.55, "rgba(220, 230, 245, 0.05)");
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    octx.fillStyle = halo;
    octx.fillRect(0, 0, 48, 48);

    octx.save();
    octx.translate(cx, cy);
    octx.strokeStyle = "rgba(255, 255, 255, 0.93)";
    octx.lineCap = "round";
    octx.lineJoin = "round";

    for (let b = 0; b < 6; b++) {
      octx.save();
      octx.rotate((Math.PI / 3) * b);
      octx.lineWidth = variant === 3 ? 1.65 : 1.4;

      const armLen = variant === 3 ? 15 : 18.5;
      octx.beginPath();
      octx.moveTo(0, 0);
      octx.lineTo(0, -armLen);
      octx.stroke();

      if (variant === 0 || variant === 1) {
        octx.lineWidth = 1.15;
        octx.beginPath();
        octx.moveTo(0, -12.5);
        octx.lineTo(-4.8, -16.5);
        octx.moveTo(0, -12.5);
        octx.lineTo(4.8, -16.5);
        octx.moveTo(0, -7.2);
        octx.lineTo(-3.4, -10.2);
        octx.moveTo(0, -7.2);
        octx.lineTo(3.4, -10.2);
        octx.stroke();
      }
      if (variant === 1) {
        octx.beginPath();
        octx.moveTo(0, -5.5);
        octx.lineTo(3, -3);
        octx.stroke();
      }
      if (variant === 2) {
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.moveTo(0, -11);
        octx.lineTo(-5.2, -14.8);
        octx.moveTo(0, -11);
        octx.lineTo(5.2, -14.8);
        octx.moveTo(-3.5, -6.1);
        octx.lineTo(3.5, -6.1);
        octx.stroke();
      }
      if (variant === 3) {
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.moveTo(0, -9);
        octx.lineTo(-3.6, -12.2);
        octx.moveTo(0, -9);
        octx.lineTo(3.6, -12.2);
        octx.stroke();
      }
      octx.restore();
    }

    octx.beginPath();
    octx.arc(0, 0, 1.6, 0, Math.PI * 2);
    octx.fillStyle = "#ffffff";
    octx.fill();
    octx.restore();

    return off;
  }

  const sprites = [0, 1, 2, 3].map(buildSnowflakeSprite);

  let flakes = [];
  let rafId = null;
  let lastTime = performance.now();
  let windOffset = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spawnFlakes();
  }

  function spawnFlakes() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w < 640;
    const count = isMobile ? 20 : 68;
    flakes = Array.from({ length: count }, (_, i) => {
      const z = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z,
        size: (isMobile ? 8 : 10) + z * (isMobile ? 10 : 12),
        speedY: 18 + z * 28,
        driftX: (Math.random() - 0.5) * 9,
        swayAmp: 7 + Math.random() * 14,
        swayFreq: 0.4 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.9,
        alpha: 0.25 + z * 0.38,
        sprite: sprites[i % sprites.length]
      };
    });
  }

  window.addEventListener("pointermove", e => {
    windOffset = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 20;
  }, { passive: true });
  window.addEventListener("resize", resize);
  resize();

  function render(now) {
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;
    const t = now * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (!reducedMotion.matches) {
        f.y += f.speedY * dt;
        f.x += (f.driftX + windOffset * f.z * 0.4) * dt;
        f.angle += f.spin * dt;
      }

      const drawX = f.x + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;

      if (!reducedMotion.matches && f.y > h + f.size) {
        f.y = -18 - Math.random() * 24;
        f.x = Math.random() * w;
      }

      if (f.x < -24) f.x = w + 24;
      if (f.x > w + 24) f.x = -24;

      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.translate(drawX, f.y);
      ctx.rotate(f.angle);
      ctx.drawImage(f.sprite, -f.size * 0.5, -f.size * 0.5, f.size, f.size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    if (!reducedMotion.matches && !document.hidden) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  function start() {
    if (!rafId && !document.hidden) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !reducedMotion.matches) {
      start();
    }
  });

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      render(performance.now());
    } else if (!reducedMotion.matches) {
      start();
    }
  });

  start();
})();
