// =========================================================================
// LIVE DISCORD MEMBER COUNT & OWNER PROFILE (Invite API + Lanyard API)
// =========================================================================
(function initDiscordLive() {
  const { DISCORD_INVITE_CODE, OWNER_DISCORD_ID } = window.TB;

  async function loadLiveServerCounts() {
    const metricEl = document.getElementById("metric-members");
    if (!metricEl || !DISCORD_INVITE_CODE || DISCORD_INVITE_CODE === "YOUR_INVITE_CODE") {
      return;
    }
    try {
      const res = await fetch(`https://discord.com/api/v9/invites/${DISCORD_INVITE_CODE}?with_counts=true`);
      if (!res.ok) throw new Error("Invite fetch failed");
      const data = await res.json();
      if (data.approximate_member_count) {
        metricEl.textContent = data.approximate_member_count.toLocaleString();
      }
    } catch {
      // Keeps default 715 fallback
    }
  }

  function applyLanyardData(d) {
    if (!d || !d.discord_user) return;
    const u = d.discord_user;

    const displayEl = document.getElementById("owner-display-name");
    const userEl = document.getElementById("owner-username");
    const avatarEl = document.getElementById("owner-avatar");
    const ringEl = document.getElementById("owner-status-ring");
    const actBox = document.getElementById("owner-activity");
    const actText = document.getElementById("owner-activity-text");

    if (u.global_name) displayEl.textContent = u.global_name;
    if (u.username) userEl.textContent = "@" + u.username.replace(/^@/, "");

    if (u.avatar) {
      const ext = u.avatar.startsWith("a_") ? "gif" : "png";
      avatarEl.src = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=256`;
    }

    if (d.discord_status) {
      ringEl.setAttribute("data-status", d.discord_status);
    }

    const activities = Array.isArray(d.activities) ? d.activities : [];
    if (d.listening_to_spotify && d.spotify) {
      actText.textContent = `🎵 Listening to ${d.spotify.song} — ${d.spotify.artist}`;
      actBox.classList.add("visible");
    } else {
      const game = activities.find(a => a.type === 0);
      if (game) {
        actText.textContent = `🎮 Active: ${game.name}`;
        actBox.classList.add("visible");
      } else {
        actBox.classList.remove("visible");
      }
    }
  }

  async function initLanyard() {
    try {
      const res = await fetch(`https://api.lanyard.rest/v1/users/${OWNER_DISCORD_ID}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) applyLanyardData(json.data);
      }
    } catch {
      // Fallback keeps static @phidelio card
    }

    try {
      const ws = new WebSocket("wss://api.lanyard.rest/socket");
      let heartbeatTimer = null;
      ws.addEventListener("message", event => {
        const payload = JSON.parse(event.data);
        if (payload.op === 1) {
          ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: OWNER_DISCORD_ID } }));
          heartbeatTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op: 3 }));
          }, payload.d.heartbeat_interval);
        } else if (payload.op === 0 && (payload.t === "INIT_STATE" || payload.t === "PRESENCE_UPDATE")) {
          applyLanyardData(payload.d);
        }
      });
      ws.addEventListener("close", () => {
        if (heartbeatTimer) clearInterval(heartbeatTimer);
      });
    } catch {
      // Ignore websocket fallback error
    }
  }

  loadLiveServerCounts();
  initLanyard();
})();
