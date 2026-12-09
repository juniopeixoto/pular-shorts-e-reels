// YouTube Shorts: passa para o próximo quando o vídeo acaba.
(() => {
  const M = window.MinhasAutomacoes;

  M.autoScroll({
    nome: "Shorts",
    configKey: "shortsAutoScroll",
    paginaValida: () => location.pathname.startsWith("/shorts"),

    acharVideo: () =>
      document.querySelector("ytd-reel-video-renderer[is-active] video") ||
      document.querySelector("#shorts-player video") ||
      M.videoNoCentro(),

    proximo: () => {
      const btn = document.querySelector(
        "#navigation-button-down button, #navigation-button-down [role='button']"
      );
      if (btn) { btn.click(); return "botão"; }

      const opts = { key: "ArrowDown", code: "ArrowDown", keyCode: 40, which: 40, bubbles: true };
      document.dispatchEvent(new KeyboardEvent("keydown", opts));
      document.dispatchEvent(new KeyboardEvent("keyup", opts));
      const c = document.querySelector("#shorts-inner-container");
      if (c) c.scrollBy({ top: innerHeight, behavior: "smooth" });
      return "teclado/rolagem";
    },
  });
})();
