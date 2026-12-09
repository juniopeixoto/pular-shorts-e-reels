// Instagram Reels: passa para o próximo quando o vídeo acaba.
(() => {
  const M = window.MinhasAutomacoes;

  // Funciona em PT-BR ("próximo reel"), PT-PT ("reel seguinte"), EN ("next reel")...
  const PROXIMO = /(próximo|proximo|seguinte|next|siguiente|suivant)/i;

  M.autoScroll({
    nome: "Reels",
    configKey: "reelsAutoScroll",
    paginaValida: () => /^\/reels?\//.test(location.pathname),
    acharVideo: M.videoNoCentro,

    proximo: () => {
      const btn = [...document.querySelectorAll("[aria-label]")].find((el) => {
        const l = el.getAttribute("aria-label");
        return /reel/i.test(l) && PROXIMO.test(l);
      });
      if (btn) { btn.click(); return "botão"; }

      // Plano B: rolar o container com scroll-snap.
      const scroller = [...document.querySelectorAll("div")].find((d) => {
        const s = getComputedStyle(d);
        return /(auto|scroll)/.test(s.overflowY) && s.scrollSnapType.includes("y") &&
          d.scrollHeight > d.clientHeight + 50;
      });
      if (scroller) { scroller.scrollBy({ top: scroller.clientHeight, behavior: "smooth" }); return "rolagem"; }
      return "nenhum (não achei botão nem lista)";
    },
  });
})();
