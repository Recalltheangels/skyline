chrome.runtime.sendMessage({ tipo: "fantasmaLigado" }).then(fantasma => {
  if (fantasma) {
    document.title = "Anúncio bloqueado";
    document.body.className = "neutro";
    document.body.textContent = "Anúncio bloqueado.";
  } else if (window === top) {
    chrome.runtime.sendMessage({ tipo: "som" });
    const b = document.getElementById("foiEngano");
    b.hidden = false;
    b.onclick = () => chrome.runtime.sendMessage({ tipo: "abrirEngano" });
  }
  document.body.style.visibility = "visible";
});
