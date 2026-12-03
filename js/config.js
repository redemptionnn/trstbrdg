// =========================================================================
// CONFIG & SHARED ENVIRONMENT
// =========================================================================
(function initConfig() {
  const DISCORD_INVITE_CODE = "cZ3mmbVUas";
  const OWNER_DISCORD_ID = "1514199848964980797";

  const VERIFIED_STAFF = {
    "1514199848964980797": "@phidelio - Head Middleman / Founder ($2,000 Collateral)",
    "1566070633681391696": "@.whiteshift. - Senior Middleman ($1,000 Collateral)",
    "1560316732831174720": "@xchiarr - Official Middleman ($500 Collateral)",
    "419633742529953793": "@egoxstaa - Official Middleman ($500 Collateral)",
    "423602743538614302": "@verdantinho - Official Middleman ($500 Collateral)"
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const joinBtn = document.getElementById("hero-join-btn");
  if (joinBtn && DISCORD_INVITE_CODE && DISCORD_INVITE_CODE !== "YOUR_INVITE_CODE") {
    joinBtn.href = `https://discord.gg/${DISCORD_INVITE_CODE}`;
  }

  window.TB = {
    DISCORD_INVITE_CODE,
    OWNER_DISCORD_ID,
    VERIFIED_STAFF,
    reducedMotion
  };
})();
