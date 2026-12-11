(() => {
  const gameOrigin = "https://mai-amber.github.io";
  const local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const endpoint = local
    ? document.currentScript.dataset.previewEndpoint
    : "https://hanukkah-room-110.amb-mai.chatgpt.site/room110-analytics/events";
  if (!endpoint || (!local && location.origin !== gameOrigin)
      || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1"
      || !crypto.randomUUID) return;

  const key = "room110-analytics-session-v1";
  const once = new Set(["room_loaded", "play_started", "table_reached"]);
  const repeat = new Set(["dreidel_spun", "candle_lit", "candle_put_out", "jelly_burst", "placement_opened"]);
  let session = { id: crypto.randomUUID(), counts: {} };
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved?.id && saved.counts) session = saved;
  } catch {}

  let timer;
  let pending = true;
  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!pending || !session.counts.room_loaded) return;
    pending = false;
    fetch(endpoint, {
      method: "POST",
      body: JSON.stringify(session),
      credentials: "omit",
      keepalive: true,
      referrerPolicy: "no-referrer",
    }).then(response => {
      if (!response.ok) pending = true;
    }).catch(() => { pending = true; });
  }

  function record(event) {
    if (!once.has(event) && !repeat.has(event)) return;
    const previous = session.counts[event] || 0;
    const count = once.has(event) ? 1 : Math.min(previous + 1, 1000);
    if (count !== previous) {
      session.counts[event] = count;
      pending = true;
      try { sessionStorage.setItem(key, JSON.stringify(session)); } catch {}
    }
    if (pending && !timer) timer = setTimeout(flush, 300);
  }

  window.room110Analytics = record;
  document.getElementById("place").addEventListener("click", event => {
    if (!event.isTrusted) return;
    record("placement_opened");
    flush();
  }, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("pagehide", flush);

  // The room can finish loading before the analytics script on a slow connection.
  if (document.getElementById("load").hidden) {
    record("room_loaded");
    if (!document.getElementById("controls").open) record("play_started");
  }
})();
