const $ = id => document.getElementById(id);
const MESES = LANG === "en" ? ["January","February","March","April","May","June","July","August","September","October","November","December"] : ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const estado = () => lerCofre();
const seloDe = h => Array.from(h.slice(0, 2), n => n.toString(16).padStart(2, "0")).join("").toUpperCase();
const nomes = { pausar: "desligar a proteção", removerSite: "remover um site", liberar: "desbloquear um site", removerSenha: "remover o protetor" };
const dois = n => String(n).padStart(2, "0");
const mmss = s => Math.floor(s / 60) + ":" + dois(s % 60);
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto) e.textContent = texto; return e; };

async function enviar(m) {
  const r = await chrome.runtime.sendMessage(m);
  $("erro").textContent = r?.erro || "";
  await mostrar();
  return r;
}

// Proteção, pedido com cronômetro e lista de sites
function mostrarBase(e) {
  mostrarAtualizacao(e);
  mostrarModo(e);
  const agora = Date.now(), pausado = e.pausaAte > agora && e.pausaAte - agora <= 900000;
  $("status").classList.toggle("pausa", pausado);
  $("status").textContent = pausado ? "⏸ Pausada até " + new Date(e.pausaAte).toLocaleTimeString(LANG === "en" ? "en-US" : "pt-BR") : e.modo === "lite" ? "🌱 Modo lite: sem bloqueio" : "✓ Você está protegido";
  $("chave").checked = !pausado;
  const p = e.pedido && !(e.pedido.liberadoEm && agora - e.pedido.liberadoEm > 600000) ? e.pedido : null;
  $("caixaPedido").hidden = !p;
  if (p) {
    const falta = p.liberadoEm ? 0 : Math.max(1, (60 - p.ticks) * 60 - Math.max(0, Math.min(59, Math.floor((agora - p.ultimo) / 1000))));
    $("relogio").style.setProperty("--p", (100 - falta / 36) + "%");
    $("relogio").classList.toggle("livre", !falta);
    $("tempo").textContent = falta ? dois(Math.floor(falta / 60)) + ":" + dois(falta % 60) : "✓";
    $("textoPedido").textContent = "Você pediu para " + nomes[p.acao] + (p.site ? " (" + p.site + ")" : "") + ". " +
      (falta ? "Respire, a vontade passa. A hora só conta com o Chrome aberto." : "Liberado. Ainda quer mesmo?");
    $("formConfirma").hidden = falta > 0;
    $("senhaConfirma").hidden = !e.senha;
    $("senhaConfirma").required = !!e.senha;
  }
  const lista = $("lista"), chave = e.sites.join();
  if (lista.dataset.chave !== chave) {
    const antes = lista.dataset.chave?.split(",");
    lista.dataset.chave = chave;
    lista.replaceChildren(...e.sites.map(site => {
      const li = el("li", antes && !antes.includes(site) ? "novo" : ""), b = el("button", "leve");
      b.dataset.site = site; li.append(site, b); return li;
    }));
  }
  for (const b of lista.querySelectorAll("button")) {
    const site = b.dataset.site, idade = agora - e.novos[site];
    const resta = idade >= 0 && idade < 600000 ? Math.ceil((600000 - idade) / 1000) : 0;
    b.textContent = resta ? "Remover (" + mmss(resta) + ")" : "Pedir remoção";
    b.onclick = () => enviar(resta ? { tipo: "desfazer", site } : { tipo: "pedir", acao: "removerSite", site });
  }
}

function mostrarModo(e) {
  const dias = diasLimpos(e.strikeDesde);
  const lite = e.modo === "lite"; // no lite os dias não contam
  $("dias").textContent = lite ? "⏸" : dias;
  $("diasTexto").textContent = lite ? "no modo lite os dias não contam" : dias === 1 ? "dia seguido sem pornografia" : "dias seguidos sem pornografia";
  $("recorde").textContent = "Recorde: " + Math.max(e.recorde, dias);
  for (const b of document.querySelectorAll("[data-modo]")) b.classList.toggle("on", b.dataset.modo === e.modo);
  if (e.modo === "lite") $("certeza").hidden = true;
}
function ligarModo() {
  const fechar = () => { $("certeza").hidden = true; $("senhaLite").value = ""; };
  for (const b of document.querySelectorAll("[data-modo]")) b.onclick = async () => {
    if (b.dataset.modo === "bloqueio") { fechar(); return enviar({ tipo: "modoBloqueio" }); }
    const e = await estado();
    if (e.modo === "lite") return;
    $("senhaLite").hidden = !e.senha;
    $("certeza").hidden = false;
    $("certeza").scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  $("naoLite").onclick = fechar;
  $("simLite").onclick = async () => {
    const r = await enviar({ tipo: "modoLite", senha: $("senhaLite").value });
    if (!r?.erro) fechar();
  };
  $("jogos").onclick = () => chrome.tabs.create({ url: "jogos.html?l=" + LANG });
  // sem essa opção do Chrome, a Skyline não enxerga a guia anônima
  chrome.extension.isAllowedIncognitoAccess().then(ok => $("anonimo").hidden = ok);
}
function mostrarAtualizacao(e) {
  const atual = chrome.runtime.getManifest().version, a = e.atualizacao;
  const nova = a?.versao && a.versao.localeCompare(atual, undefined, { numeric: true }) > 0;
  $("novaVersao").hidden = !nova;
  $("novaVersao").textContent = nova ? "🎉 Nova versão " + a.versao + " disponível. Ver novidades" : "";
  $("estadoAt").textContent = !a ? "Você usa a versão " + atual + "." : a.erro ? "Não consegui verificar. Tente mais tarde."
    : nova ? "Há uma versão nova: " + a.versao : "✓ Você está na versão mais recente (" + atual + ").";
  $("autoAt").checked = e.autoAtualizar;
}
const abrirLogs = () => chrome.tabs.create({ url: "https://recalltheangels.github.io/skyline/logs.html?v=" + chrome.runtime.getManifest().version + "&l=" + LANG });

// Calendário: dias com tentativa ficam vermelhos
let mes = new Date(new Date().getFullYear(), new Date().getMonth(), 1), dia = null;
const chaveDia = d => d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
function mostrarAgenda(e, forcar) {
  const assinatura = [mes.getTime(), dia, e.diario.length, e.diario.at(-1)?.t, chaveDia(new Date())].join("|");
  const caixa = $("agenda");
  if (!forcar && caixa.dataset.a === assinatura) return;
  const virou = caixa.dataset.m !== String(mes.getTime());
  caixa.dataset.a = assinatura; caixa.dataset.m = mes.getTime();
  const marcados = {};
  for (const d of e.diario) (marcados[chaveDia(new Date(d.t))] ??= []).push(d);
  const topo = el("div", "mesTopo"), ant = el("button", "leve", "‹"), prox = el("button", "leve", "›");
  ant.onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); dia = null; mostrarAgenda(e, true); };
  prox.onclick = () => { mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); dia = null; mostrarAgenda(e, true); };
  topo.append(ant, el("b", "", MESES[mes.getMonth()] + " " + mes.getFullYear()), prox);
  const grade = el("div", "grade" + (virou ? " desliza" : ""));
  for (const s of LANG === "en" ? "SMTWTFS" : "DSTQQSS") grade.append(el("small", "", s));
  for (let i = 0; i < mes.getDay(); i++) grade.append(el("span"));
  const fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  for (let n = 1; n <= fim; n++) {
    const k = chaveDia(new Date(mes.getFullYear(), mes.getMonth(), n));
    const b = el("button", "dia" + (marcados[k] ? " vermelho" : "") + (k === chaveDia(new Date()) ? " hoje" : "") + (k === dia ? " aberto" : ""), String(n));
    b.onclick = () => { dia = dia === k ? null : k; mostrarAgenda(e, true); };
    grade.append(b);
  }
  const detalhe = el("div", "detalhe");
  if (dia) {
    const itens = marcados[dia] || [];
    if (!itens.length) detalhe.append(el("p", "bom", "🌤 Dia limpo. Nada registrado."));
    for (const d of itens) {
      const hora = new Date(d.t).toLocaleTimeString(LANG === "en" ? "en-US" : "pt-BR", { hour: "2-digit", minute: "2-digit" });
      const texto = d.tipo === "site" ? "🚫 " + d.alvo : d.tipo === "acesso" ? "👁 " + d.alvo : d.tipo === "pesquisa" ? "🔎 Pesquisa explícita (" + d.alvo + ")" : "⏻ " + d.alvo;
      detalhe.append(el("p", "", hora + "  " + texto));
    }
  }
  caixa.replaceChildren(topo, grade, detalhe);
}

// Post-its com os motivos
function mostrarNotas(e) {
  const caixa = $("notas"), chave = JSON.stringify(e.notas);
  if (caixa.dataset.n === chave) return;
  caixa.dataset.n = chave;
  caixa.replaceChildren(...e.notas.map((texto, i) => {
    const n = el("div", "postit c" + (i % 4), texto), x = el("button", "x", "×");
    x.title = "Apagar";
    x.onclick = () => enviar({ tipo: "apagarNota", i });
    n.append(x); return n;
  }));
}

function ligarComum() {
  ligarModo();
  $("verificar").onclick = async () => { $("estadoAt").textContent = "Verificando..."; await enviar({ tipo: "verificarAgora" }); };
  $("autoAt").onchange = () => enviar({ tipo: "pref", chave: "autoAtualizar", valor: $("autoAt").checked });
  $("novaVersao").onclick = $("verLogs").onclick = abrirLogs;
  $("formConfirma").onsubmit = async ev => { ev.preventDefault(); await enviar({ tipo: "confirmar", senha: $("senhaConfirma").value }); $("senhaConfirma").value = ""; };
  $("cancelar").onclick = () => enviar({ tipo: "cancelar" });
  $("formSite").onsubmit = async ev => { ev.preventDefault(); const r = await enviar({ tipo: "adicionar", site: $("site").value }); if (!r?.erro) $("site").value = ""; };
  // Botão de desligar: não desliga na hora, abre o pedido de 1 hora
  $("chave").onchange = async () => {
    if ($("chave").checked) return enviar({ tipo: "reativar" });
    const r = await enviar({ tipo: "pedir", acao: "pausar" });
    $("erro").textContent = r?.erro || "Pedido anotado. A proteção continua ligada por 1 hora.";
  };
  $("formNota").onsubmit = async ev => {
    ev.preventDefault();
    const r = await enviar({ tipo: "nota", texto: $("nota").value });
    if (!r?.erro) $("nota").value = "";
  };
}

// vídeos só carregam quando a pessoa pede (deixa as telas leves)
const videoDe = id => "tour/" + (LANG === "en" ? "en/" : "") + id + ".webm";
function tocarVideo(v, id) { if (v.getAttribute("src") !== videoDe(id)) v.src = videoDe(id); v.play().catch(() => {}); }
for (const d of document.querySelectorAll("details.ver")) d.ontoggle = () => { const v = d.querySelector("video"); d.open ? tocarVideo(v, v.dataset.video) : v.pause(); };
