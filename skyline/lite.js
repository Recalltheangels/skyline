// Modo lite: não bloqueia. Mostra um recado de apoio de vez em quando, contando o tempo.
// Toda a decisão fica no background; aqui só se conta que a página está à vista e se desenha o aviso.
(() => {
  if (window !== top) return;
  const marcado = [...document.querySelectorAll('head meta[name="rating" i]')].some(m =>
    /^(adult|mature|rta-5042-1996-1400-1577-rta)$/i.test((m.content || "").trim()));
  let relogio, caixa, parado = false;
  async function tique() {
    if (parado || document.visibilityState !== "visible") return;
    const r = await chrome.runtime.sendMessage({ tipo: "liteTique", marcado }).catch(() => null);
    if (!r?.lite || !r.adulto) { parado = true; clearInterval(relogio); return; }
    if (r.aviso) mostrar(r.aviso);
  }
  function mostrar(a) {
    caixa?.remove();
    caixa = document.createElement("div");
    // camada própria e fechada: o estilo do site não mexe no aviso
    const raiz = caixa.attachShadow({ mode: "closed" });
    const lado = ["left:16px", "right:16px", "left:50%;margin-left:-170px"][Math.floor(Math.random() * 3)];
    caixa.style.cssText = "all:initial;position:fixed;top:16px;z-index:2147483647;width:340px;max-width:calc(100vw - 32px);" + lado;
    const estilo = document.createElement("style");
    estilo.textContent = "div{font:600 16px/1.4 system-ui,sans-serif;background:#0d2344;color:#fff;border:2px solid #ffd65a;border-radius:16px;padding:14px 16px;box-shadow:0 14px 40px #0009;animation:d .5s cubic-bezier(.3,1.4,.4,1)}p{margin:0 0 10px}button{font:700 14px system-ui;border:0;border-radius:20px;padding:8px 14px;margin-right:8px;cursor:pointer;background:#ffd65a;color:#0d2344}button+button{background:#ffffff26;color:#fff}@keyframes d{from{transform:translateY(-40px);opacity:0}}@media (prefers-reduced-motion:reduce){div{animation:none}}";
    const corpo = document.createElement("div"), texto = document.createElement("p"), jogar = document.createElement("button"), ok = document.createElement("button");
    texto.textContent = a.texto; jogar.textContent = a.jogar; ok.textContent = a.fechar;
    jogar.onclick = ev => { if (!ev.isTrusted) return; chrome.runtime.sendMessage({ tipo: "abrirJogos" }).catch(() => {}); caixa.remove(); };
    ok.onclick = () => caixa.remove();
    corpo.append(texto, jogar, ok); raiz.append(estilo, corpo);
    document.documentElement.append(caixa);
    const esta = caixa;
    let resta = 12;
    const some = setInterval(() => { if (document.visibilityState === "visible" && --resta <= 0) { clearInterval(some); esta.remove(); } }, 1000);
  }
  tique();
  relogio = setInterval(tique, 15000);
  document.addEventListener("visibilitychange", tique);
})();
