// Esconde sites adultos dos resultados e barra pesquisas explícitas
(async () => {
  // se a extensão acabou de recarregar, sai sem gerar erro
  const pedir = m => chrome.runtime.sendMessage(m).catch(() => null);
  if (await pedir({ tipo: "pausado" })) return;
  // só passa quem claramente procura ajuda para parar
  const AJUDA = /(parar|largar|vencer|sair|livrar|tratamento|bloquear|quit|stop).{0,30}porn|v[ií]cio (em|de) porn|porn\S{0,6} (addiction|v[ií]cio)|porn.{0,40}(efeitos|danos|c[ée]rebro|estudo|ci[êe]ncia|effects|harm|brain|research|study)/;
  let ultima;
  function conferir() {
    const q = (new URLSearchParams(location.search).get("q") || "").toLowerCase();
    if (q === ultima) return false;
    ultima = q;
    if (AJUDA.test(q) || !/porn|xvideos|xnxx|xhamster|hentai|redtube|brazzers/.test(q)) return false;
    pedir({ tipo: "pesquisa" });
    location.replace(chrome.runtime.getURL("bloqueado.html"));
    return true;
  }
  if (conferir()) return;
  setInterval(() => document.hidden || conferir(), 1000); // buscas que mudam sem recarregar a página
  function destino(a) {
    try {
      const u = new URL(a.href);
      const p = u.searchParams;
      if (u.hostname.endsWith("bing.com") && p.get("u")?.startsWith("a1"))
        return new URL(atob(p.get("u").slice(2).replace(/-/g, "+").replace(/_/g, "/"))).hostname;
      if (p.get("uddg")) return new URL(p.get("uddg")).hostname;
      if (u.pathname === "/url" && p.get("q")) return new URL(p.get("q")).hostname;
      return u.hostname;
    } catch { return ""; }
  }
  const vistos = new WeakMap();
  async function limpar() {
    const itens = [...document.querySelectorAll("a[href], [data-lpage]")].map(el => {
      let host = "";
      if (el.dataset.lpage) { try { host = new URL(el.dataset.lpage).hostname; } catch {} }
      else host = destino(el);
      return { el, host };
    }).filter(i => i.host && vistos.get(i.el) !== i.host);
    if (!itens.length) return;
    itens.forEach(i => vistos.set(i.el, i.host));
    const sim = await pedir({ tipo: "filtrar", hosts: itens.map(i => i.host) });
    itens.forEach((i, n) => {
      if (!sim?.[n]) return;
      let bloco = i.el.closest("[data-lpage], li.b_algo, li[data-layout], article, .g, .MjjYud") || i.el;
      // um bloco com vários resultados: esconde só o link
      if (bloco.querySelectorAll("h2, h3").length > 1) bloco = i.el;
      bloco.style.setProperty("display", "none", "important");
    });
  }
  let espera;
  new MutationObserver(() => { espera ??= setTimeout(() => { espera = null; limpar(); }, 150); })
    .observe(document.documentElement, { childList: true, subtree: true });
  limpar();
})();
