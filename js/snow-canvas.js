// =========================================================================
// HI-RES MONOCHROME 3D CRYPTO COINS BACKGROUND (Extra-Smooth 60/120fps)
// BTC, ETH, USDC, SOL, XMR — Pre-filtered offscreen mipmaps + Retina DPR
// =========================================================================
(function initCryptoCoinsBackground() {
  const reducedMotion = window.TB?.reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.getElementById("snow-particles-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const COIN_NAMES = ["btc", "eth", "usdc", "sol", "xmr"];
  const scriptEl = document.currentScript;
  const assetBase = scriptEl && scriptEl.src
    ? new URL("../assets/coins/bg/", scriptEl.src).href
    : "./assets/coins/bg/";

  // Build two smooth mipmap sizes (96px and 160px) per coin with subtle rim halo
  function buildCoinMipmap(img, dim) {
    const off = document.createElement("canvas");
    off.width = dim;
    off.height = dim;
    const octx = off.getContext("2d");
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";

    const cx = dim * 0.5;
    const cy = dim * 0.5;
    const halo = octx.createRadialGradient(cx, cy, dim * 0.18, cx, cy, dim * 0.5);
    halo.addColorStop(0, "rgba(255, 255, 255, 0.08)");
    halo.addColorStop(0.68, "rgba(203, 213, 225, 0.025)");
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    octx.fillStyle = halo;
    octx.fillRect(0, 0, dim, dim);

    const pad = Math.round(dim * 0.08);
    octx.drawImage(img, pad, pad, dim - pad * 2, dim - pad * 2);
    return off;
  }

  const sprites = new Array(COIN_NAMES.length).fill(null);

  COIN_NAMES.forEach((name, idx) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const finalize = () => {
        sprites[idx] = {
          sm: buildCoinMipmap(img, 96),
          lg: buildCoinMipmap(img, 160)
        };
        if (reducedMotion.matches) render(performance.now());
      };
      if (typeof img.decode === "function") {
        img.decode().then(finalize).catch(finalize);
      } else {
        finalize();
      }
    };
    img.src = `${assetBase}${name}.png`;
  });

  let coins = [];
  let rafId = null;
  let lastTime = performance.now();
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let windTarget = 0;
  let windCurrent = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    spawnCoins();
    if (reducedMotion.matches) render(performance.now());
  }

  function spawnCoins() {
    const isMobile = viewW < 640;
    const count = isMobile ? 14 : 28;
    coins = Array.from({ length: count }, (_, i) => {
      const z = 0.25 + Math.random() * 0.75;
      return {
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        z,
        size: (isMobile ? 22 : 26) + z * (isMobile ? 20 : 28),
        speedY: 14 + z * 22,
        driftX: (Math.random() - 0.5) * 6,
        swayAmp: 8 + Math.random() * 14,
        swayFreq: 0.32 + Math.random() * 0.38,
        tiltBase: (Math.random() - 0.5) * 0.35,
        tiltAmp: 0.12 + Math.random() * 0.16,
        tiltFreq: 0.4 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + z * 0.28,
        coinIdx: i % COIN_NAMES.length
      };
    });
    // Sort far-to-near once so depth overlap looks natural
    coins.sort((a, b) => a.z - b.z);
  }

  window.addEventListener("pointermove", e => {
    windTarget = (e.clientX / Math.max(1, viewW) - 0.5) * 18;
  }, { passive: true });
  window.addEventListener("resize", resize);
  resize();

  function render(now) {
    const rawDt = (now - lastTime) * 0.001;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    lastTime = now;
    const t = now * 0.001;

    // Frame-rate independent exponential smoothing for buttery mouse wind
    const smoothFactor = 1 - Math.exp(-3.8 * dt);
    windCurrent += (windTarget - windCurrent) * smoothFactor;

    ctx.clearRect(0, 0, viewW, viewH);

    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (!reducedMotion.matches) {
        c.y += c.speedY * dt;
        c.x += (c.driftX + windCurrent * c.z * 0.55) * dt;
      }

      const drawX = c.x + Math.sin(t * c.swayFreq + c.phase) * c.swayAmp;
      const angle = c.tiltBase + Math.sin(t * c.tiltFreq + c.phase) * c.tiltAmp;

      if (!reducedMotion.matches && c.y > viewH + c.size) {
        c.y = -c.size - Math.random() * 32;
        c.x = Math.random() * viewW;
      }

      if (c.x < -c.size) c.x = viewW + c.size;
      if (c.x > viewW + c.size) c.x = -c.size;

      const sp = sprites[c.coinIdx];
      if (!sp) continue;
      const tex = c.size * dpr > 76 ? sp.lg : sp.sm;

      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(drawX, c.y);
      ctx.rotate(angle);
      ctx.drawImage(tex, -c.size * 0.5, -c.size * 0.5, c.size, c.size);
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
