<p align="center">
  <img src="icons/icon128.png" width="96" alt="Ícone da extensão" />
</p>

<h1 align="center">Pular Shorts e Reels automático</h1>

<p align="center">
  Extensão para Google Chrome que pula vídeos curtos automaticamente.<br/>
  Quando um <b>YouTube Short</b> ou <b>Instagram Reel</b> termina, ela passa para o próximo sozinha.
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black" />
  <img alt="Sem dependências" src="https://img.shields.io/badge/depend%C3%AAncias-0-success" />
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" />
</p>

---

## ✨ Funcionalidades

| Automação | Site | O que faz |
|---|---|---|
| Auto-scroll Shorts | YouTube | Avança para o próximo Short quando o vídeo termina |
| Auto-scroll Reels | Instagram | Avança para o próximo Reel quando o vídeo termina |

- Liga/desliga individual para cada automação pelo popup
- Contador de vídeos pulados
- Não coleta nenhum dado: tudo fica no `chrome.storage` do próprio navegador
- Sem dependências e sem etapa de build: é só carregar a pasta

## 🚀 Instalação (modo desenvolvedor)

1. Baixe este repositório (**Code → Download ZIP**) e extraia, ou faça `git clone`.
2. Abra `chrome://extensions`.
3. Ative o **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e selecione a pasta do projeto, a que contém o `manifest.json`.
5. Recarregue as abas do YouTube/Instagram que já estavam abertas.

## 🧠 Como funciona

Os dois sites deixam o vídeo **em loop**, então o evento `ended` do `<video>` quase nunca dispara. O YouTube usa o atributo `loop`, e o Instagram reinicia o vídeo via JavaScript.

A solução foi criar um **núcleo compartilhado** (`autoscroll-core.js`) que verifica o vídeo ativo a cada 200 ms e considera que ele terminou quando:

1. o `currentTime` chega aos últimos ~0,35 s da duração, **ou**
2. o tempo "volta para o início" logo depois de estar no fim (o loop aconteceu), **ou**
3. o evento `ended` dispara.

Um *cooldown* evita pular dois vídeos de uma vez, e voltar o vídeo manualmente não conta como fim.

Cada site só precisa informar ao núcleo **como achar o vídeo ativo** e **como ir para o próximo**:

```js
MinhasAutomacoes.autoScroll({
  nome: "Shorts",
  configKey: "shortsAutoScroll",
  paginaValida: () => location.pathname.startsWith("/shorts"),
  acharVideo:   () => document.querySelector("#shorts-player video"),
  proximo:      () => { document.querySelector("#navigation-button-down button").click(); return "botão"; },
});
```

A navegação usa o **botão "próximo" do próprio site**. Se ele não existir, as alternativas são a tecla ↓ e a rolagem do container com `scroll-snap`. O seletor do Instagram busca o `aria-label` por regex, então funciona em pt-BR, pt-PT, inglês e espanhol.

## 📁 Estrutura

```
├── manifest.json                  # Manifest V3
├── automacoes/
│   ├── autoscroll-core.js         # lógica compartilhada de detecção de fim
│   ├── shorts-autoscroll.js       # adaptador do YouTube Shorts
│   └── reels-autoscroll.js        # adaptador do Instagram Reels
├── popup/
│   ├── popup.html                 # UI de liga/desliga + contadores
│   └── popup.js
└── icons/
```

## ➕ Adicionando uma nova automação

1. Crie `automacoes/minha-automacao.js`. Para auto-scroll em outro site, basta chamar `MinhasAutomacoes.autoScroll({...})`.
2. Registre o arquivo em `content_scripts` no `manifest.json`, com o padrão de URL do site.
3. Adicione um toggle no `popup.html` e a chave correspondente no array `automacoes` do `popup.js`.

## 🐞 Depuração

Abra o DevTools (F12) na aba do site. A extensão registra no Console linhas como:

```
[Pular Shorts e Reels · Shorts] vídeo conectado, duração 32s
[Pular Shorts e Reels · Shorts] fim detectado (loop) → próximo via botão
```

Se um site mudar o layout, os pontos a ajustar são `acharVideo` e `proximo` no adaptador correspondente.

## 🗺️ Próximos passos

- [ ] Suporte a TikTok Web
- [ ] Opção de assistir cada vídeo N vezes antes de avançar
- [ ] Publicação na Chrome Web Store

## 📄 Licença

[MIT](LICENSE). Projeto pessoal, sem relação com YouTube, Google, Instagram ou Meta.
