chrome.runtime.onMessage.addListener(m => { if (m.tipo === "tocarSom") { const a = document.getElementById("a"); a.currentTime = 0; a.play(); } });
