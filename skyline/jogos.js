// Dois passatempos, sem pontuação salva e sem internet.
(() => {
  const $ = id => document.getElementById(id);
  const L = (new URLSearchParams(location.search).get("l") || navigator.language).toLowerCase().startsWith("pt") ? "pt" : "en";
  const T = { pt: ["Um respiro", "Jogue um pouco e deixe a vontade passar.", "🐍 Cobrinha", "🧠 Memória", "Jogar de novo", "Comidas: ", "Jogadas: ", "Muito bem! Feito em ", "Bateu! Comidas: ", "Setas do teclado ou arraste o dedo."],
    en: ["Take a breather", "Play a little and let the urge pass.", "🐍 Snake", "🧠 Memory", "Play again", "Food: ", "Moves: ", "Well done! Finished in ", "Crash! Food: ", "Arrow keys or swipe."] }[L];
  document.documentElement.lang = L === "pt" ? "pt-BR" : "en"; document.title = T[0];
  $("t").textContent = T[0]; $("s").textContent = T[1]; $("novo").textContent = T[4];
  const abas = [...document.querySelectorAll("[data-j]")];
  abas.forEach((b, i) => b.textContent = T[2 + i]);
  let jogo = "cobra";

  // cobrinha
  const ctx = $("c").getContext("2d"), N = 16, Q = 20;
  let cobra, dir, prox, comida, fim, passo, pontos;
  const sorteio = () => { let p; do p = [Math.random() * N | 0, Math.random() * N | 0]; while (cobra.some(c => c[0] === p[0] && c[1] === p[1])); return p; };
  function desenhar() {
    ctx.clearRect(0, 0, 320, 320);
    ctx.fillStyle = "#ffd65a"; ctx.beginPath(); ctx.arc(comida[0] * Q + 10, comida[1] * Q + 10, 8, 0, 7); ctx.fill();
    cobra.forEach((c, i) => { ctx.fillStyle = i ? "#5fd48a" : "#a8f0c2"; ctx.fillRect(c[0] * Q + 1, c[1] * Q + 1, Q - 2, Q - 2); });
  }
  function andar() {
    if (document.hidden) return;
    dir = prox;
    const n = [cobra[0][0] + dir[0], cobra[0][1] + dir[1]], come = n[0] === comida[0] && n[1] === comida[1];
    if (n[0] < 0 || n[1] < 0 || n[0] >= N || n[1] >= N || cobra.slice(0, come ? undefined : -1).some(c => c[0] === n[0] && c[1] === n[1])) {
      clearInterval(passo); fim = true; $("pontos").textContent = T[8] + pontos; return;
    }
    cobra.unshift(n);
    if (come) { pontos++; comida = sorteio(); $("pontos").textContent = T[5] + pontos; } else cobra.pop();
    desenhar();
  }
  function novaCobra() {
    clearInterval(passo);
    cobra = [[5, 8], [4, 8], [3, 8]]; dir = prox = [1, 0]; pontos = 0; fim = false; comida = sorteio();
    $("pontos").textContent = T[9]; desenhar();
  }
  function virar(x, y) {
    if (jogo !== "cobra" || fim || (x === -dir[0] && y === -dir[1])) return;
    prox = [x, y];
    if (pontos === 0 && cobra[0][0] === 5 && cobra[0][1] === 8) { clearInterval(passo); passo = setInterval(andar, 140); }
  }
  const SETAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  addEventListener("keydown", e => { const d = SETAS[e.key]; if (d && jogo === "cobra") { e.preventDefault(); virar(...d); } });
  let toque;
  $("c").onpointerdown = e => toque = [e.clientX, e.clientY];
  $("c").onpointerup = e => {
    if (!toque) return;
    const x = e.clientX - toque[0], y = e.clientY - toque[1]; toque = null;
    if (Math.abs(x) + Math.abs(y) < 15) return;
    if (Math.abs(x) > Math.abs(y)) virar(Math.sign(x), 0); else virar(0, Math.sign(y));
  };

  // memória
  let abertas, achadas, jogadas, rodada = 0;
  function novaMemoria() {
    const figuras = ["🌅", "🌿", "⭐", "🎈", "🐢", "🍎", "☕", "🚲"], cartas = [...figuras, ...figuras];
    for (let i = cartas.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [cartas[i], cartas[j]] = [cartas[j], cartas[i]]; }
    abertas = []; achadas = 0; jogadas = 0; rodada++; $("jogadas").textContent = T[6] + 0;
    $("cartas").replaceChildren(...cartas.map((f, i) => {
      const b = document.createElement("button"); b.setAttribute("aria-label", "? " + (i + 1));
      b.onclick = () => {
        if (abertas.length === 2 || b.classList.contains("aberta")) return;
        b.textContent = f; b.classList.add("aberta"); abertas.push(b);
        if (abertas.length < 2) return;
        $("jogadas").textContent = T[6] + ++jogadas;
        if (abertas[0].textContent === abertas[1].textContent) {
          abertas = []; if (++achadas === figuras.length) $("jogadas").textContent = T[7] + jogadas;
        } else { const desta = rodada; setTimeout(() => { if (desta !== rodada) return; for (const c of abertas) { c.textContent = ""; c.classList.remove("aberta"); } abertas = []; }, 800); }
      };
      return b;
    }));
  }
  function escolher(j) {
    jogo = j; clearInterval(passo);
    abas.forEach(b => b.classList.toggle("on", b.dataset.j === j));
    $("cobra").hidden = j !== "cobra"; $("memoria").hidden = j !== "memoria";
    if (j === "cobra") novaCobra(); else novaMemoria();
  }
  abas.forEach(b => b.onclick = () => escolher(b.dataset.j));
  $("novo").onclick = () => escolher(jogo);
  novaMemoria(); escolher("cobra");
})();
