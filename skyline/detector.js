// Lê UMA coisa: a marca "site adulto" que o próprio site declara.
// Bancos e páginas de login nem carregam este arquivo (veja manifest.json).
// Em página com campo de senha ou cartão ele para sem fazer nada.
(() => {
  if (document.querySelector('input[type="password" i], input[autocomplete^="cc-" i]')) return;
  if (![...document.querySelectorAll('head meta[name="rating" i]')].some(m =>
    /^(adult|mature|rta-5042-1996-1400-1577-rta)$/i.test((m.content || "").trim()))) return;
  chrome.runtime.sendMessage({ tipo: "pausado" }).then(pausado => {
    if (pausado) return;
    chrome.runtime.sendMessage({ tipo: "detectado" }).catch(() => {});
    location.replace(chrome.runtime.getURL("bloqueado.html"));
  }).catch(() => {}); // extensão recarregada no meio do caminho
})();
