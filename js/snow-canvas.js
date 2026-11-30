// =========================================================================
// REALISTIC CRYSTALLINE SNOWFLAKES + ACCUMULATING BOTTOM SNOWBANK
// =========================================================================
(function initSnowParticles() {
  const { reducedMotion } = window.TB;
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
    halo.addColorStop(0, "rgba(255, 255, 255, 0.24)");
    halo.addColorStop(0.55, "rgba(220, 230, 245, 0.06)");
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    octx.fillStyle = halo;
    octx.fillRect(0, 0, 48, 48);

    octx.save();
    octx.translate(cx, cy);
    octx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    octx.lineCap = "round";
    octx.lineJoin = "round";

    for (let b = 0; b < 6; b++) {
      octx.save();
      octx.rotate((Math.PI / 3) * b);
      octx.lineWidth = variant === 3 ? 1.7 : 1.45;

      const armLen = variant === 3 ? 15 : 18.5;
      octx.beginPath();
      octx.moveTo(0, 0);
      octx.lineTo(0, -armLen);
      octx.stroke();

      if (variant === 0 || variant === 1) {
        octx.lineWidth = 1.2;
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
        octx.lineWidth = 1.25;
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
        octx.lineWidth = 1.25;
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
    octx.arc(0, 0, 1.7, 0, Math.PI * 2);
    octx.fillStyle = "#ffffff";
    octx.fill();
    octx.restore();

    return off;
  }

  const sprites = [0, 1, 2, 3].map(buildSnowflakeSprite);

  let flakes = [];
  let snowPile = [];
  const COL_W = 4;
  const MAX_PILE = 48;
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

    const cols = Math.ceil(w / COL_W) + 2;
    const prev = snowPile;
    snowPile = new Float32Array(cols);
    for (let i = 0; i < Math.min(cols, prev.length); i++) {
      snowPile[i] = prev[i];
    }
    spawnFlakes();
  }

  function spawnFlakes() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = w < 640 ? 40 : 75;
    flakes = Array.from({ length: count }, (_, i) => {
      const z = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z,
        size: 11 + z * 13,
        speedY: 18 + z * 28,
        driftX: (Math.random() - 0.5) * 9,
        swayAmp: 7 + Math.random() * 14,
        swayFreq: 0.4 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.9,
        alpha: 0.34 + z * 0.52,
        sprite: sprites[i % sprites.length]
      };
    });
  }

  function addSnowAt(x, amount) {
    const cols = snowPile.length;
    if (!cols) return;
    const center = Math.max(0, Math.min(cols - 1, Math.round(x / COL_W)));
    const weights = [0.16, 0.38, 0.62, 0.38, 0.16];
    for (let offset = -2; offset <= 2; offset++) {
      const idx = center + offset;
      if (idx >= 0 && idx < cols) {
        snowPile[idx] = Math.min(MAX_PILE, snowPile[idx] + amount * weights[offset + 2]);
      }
    }

    const start = Math.max(0, center - 10);
    const end = Math.min(cols - 2, center + 10);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = start; i <= end; i++) {
        const diff = snowPile[i] - snowPile[i + 1];
        if (diff > 1.35) {
          const move = (diff - 1.35) * 0.42;
          snowPile[i] -= move;
          snowPile[i + 1] += move;
        } else if (diff < -1.35) {
          const move = (-diff - 1.35) * 0.42;
          snowPile[i + 1] -= move;
          snowPile[i] += move;
        }
      }
    }
  }

  function drawSnowbank(w, h) {
    const cols = snowPile.length;
    if (cols < 2) return;

    let hasSnow = false;
    for (let i = 0; i < cols; i++) {
      if (snowPile[i] > 0.2) { hasSnow = true; break; }
    }
    if (!hasSnow) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - snowPile[0]);

    for (let i = 0; i < cols - 1; i++) {
      const x0 = i * COL_W;
      const y0 = h - snowPile[i];
      const x1 = (i + 1) * COL_W;
      const y1 = h - snowPile[i + 1];
      ctx.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5);
    }

    ctx.lineTo(w, h - snowPile[cols - 1]);
    ctx.lineTo(w, h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, h - MAX_PILE, 0, h);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.65, "rgba(255, 255, 255, 0.96)");
    grad.addColorStop(1, "rgba(242, 245, 250, 0.92)");
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, h - snowPile[0]);
    for (let i = 0; i < cols - 1; i++) {
      const x0 = i * COL_W;
      const y0 = h - snowPile[i];
      const x1 = (i + 1) * COL_W;
      const y1 = h - snowPile[i + 1];
      ctx.quadraticCurveTo(x0, y0, (x0 + x1) * 0.5, (y0 + y1) * 0.5);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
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
      const col = Math.max(0, Math.min(snowPile.length - 1, Math.round(drawX / COL_W)));
      const groundY = h - (snowPile[col] || 0);

      if (!reducedMotion.matches && f.y >= groundY - f.size * 0.25) {
        addSnowAt(drawX, 0.75 + f.z * 0.85);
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

    drawSnowbank(w, h);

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
