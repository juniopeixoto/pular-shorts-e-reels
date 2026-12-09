// Núcleo compartilhado: detecta quando o vídeo ativo terminou e chama "proximo()".
//
// Em vez de depender só de eventos do <video> (que os sites às vezes engolem),
// checamos o tempo do vídeo a cada 200 ms:
//   - chegou no finalzinho  → próximo
//   - "voltou para o início" logo depois de estar no fim (loop) → próximo
//   - disparou "ended" → próximo

window.MinhasAutomacoes = window.MinhasAutomacoes || {};

window.MinhasAutomacoes.autoScroll = function ({ nome, configKey, paginaValida, acharVideo, proximo }) {
  const COUNTER_KEY = configKey + "Count";
  const COOLDOWN_MS = 2000;
  const FIM = 0.35; // segundos antes do fim que já contam como "acabou"

  let enabled = true;
  let video = null;
  let lastTime = 0;
  let lastSkip = 0;

  const log = (...a) => console.log(`%c[Pular Shorts e Reels · ${nome}]`, "color:#e53935", ...a);

  chrome.storage.sync.get({ [configKey]: true }, (d) => {
    enabled = d[configKey];
    log("carregada. ativa =", enabled);
  });
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === "sync" && configKey in ch) {
      enabled = ch[configKey].newValue;
      log("ativa =", enabled);
    }
  });

  function pular(motivo) {
    const now = Date.now();
    if (now - lastSkip < COOLDOWN_MS) return;
    lastSkip = now;
    const como = proximo();
    log(`fim detectado (${motivo}) → próximo via ${como}`);
    chrome.storage.local.get({ [COUNTER_KEY]: 0 }, (d) =>
      chrome.storage.local.set({ [COUNTER_KEY]: d[COUNTER_KEY] + 1 })
    );
  }

  function onEnded(e) {
    if (enabled && e.target === video) pular("ended");
  }

  setInterval(() => {
    if (!enabled || !paginaValida()) return;

    const v = acharVideo();
    if (!v) return;
    if (v !== video) {
      if (video) video.removeEventListener("ended", onEnded);
      video = v;
      lastTime = v.currentTime;
      v.addEventListener("ended", onEnded);
      log("vídeo conectado, duração", Math.round(v.duration || 0) + "s");
      return;
    }

    const d = v.duration;
    const t = v.currentTime;
    if (!d || !isFinite(d) || d < 2) { lastTime = t; return; }

    if (!v.paused && t >= d - FIM) pular("chegou ao fim");
    else if (lastTime >= d - 1.5 && t < 1.0) pular("loop");

    lastTime = t;
  }, 200);
};

// Utilitário: o maior vídeo visível que cruza o meio da tela.
window.MinhasAutomacoes.videoNoCentro = function () {
  const mid = innerHeight / 2;
  let best = null, bestArea = 0;
  for (const v of document.querySelectorAll("video")) {
    const r = v.getBoundingClientRect();
    if (r.width === 0 || r.top > mid || r.bottom < mid) continue;
    const area = r.width * r.height;
    if (area > bestArea) { best = v; bestArea = area; }
  }
  return best;
};
