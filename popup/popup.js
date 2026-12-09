// Cada automação: id do checkbox = chave de configuração; contador = chave + "Count".
const automacoes = [
  { key: "shortsAutoScroll", counterEl: "count" },
  { key: "reelsAutoScroll", counterEl: "countReels" },
];

for (const { key, counterEl } of automacoes) {
  const toggle = document.getElementById(key);
  const count = document.getElementById(counterEl);

  chrome.storage.sync.get({ [key]: true }, (d) => (toggle.checked = d[key]));
  chrome.storage.local.get({ [key + "Count"]: 0 }, (d) => (count.textContent = d[key + "Count"]));

  toggle.addEventListener("change", () => {
    chrome.storage.sync.set({ [key]: toggle.checked });
  });
}

document.getElementById("reset").addEventListener("click", () => {
  for (const { key, counterEl } of automacoes) {
    chrome.storage.local.set({ [key + "Count"]: 0 });
    document.getElementById(counterEl).textContent = 0;
  }
});
