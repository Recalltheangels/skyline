chrome.runtime.sendMessage({ tipo: "fantasmaLigado" }).then(fantasma => {
  if (fantasma) {
    document.title = "Anúncio bloqueado";
    document.body.className = "neutro";
    document.body.textContent = "Anúncio bloqueado.";
  } else if (window === top) chrome.runtime.sendMessage({ tipo: "som" });
  document.body.style.visibility = "visible";
});
