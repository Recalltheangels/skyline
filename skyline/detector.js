// Pega sites fora da lista que se declaram adultos no próprio código.
// Só acorda a extensão quando acha a marca: nas outras páginas não custa nada.
if ([...document.querySelectorAll('meta[name="rating" i]')].some(m =>
  /^(adult|mature|rta-5042-1996-1400-1577-rta)$/i.test((m.content || "").trim()))) {
  chrome.runtime.sendMessage({ tipo: "pausado" }).then(pausado => {
    if (pausado) return;
    chrome.runtime.sendMessage({ tipo: "detectado" });
    location.replace(chrome.runtime.getURL("bloqueado.html"));
  });
}
