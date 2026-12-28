const JANELA = 600000, PAUSA = 900000, DESFAZER = 600000, MINUTOS = 60;
// atrasar o relógio não pode esticar a pausa
const estaPausado = ate => ate > Date.now() && ate - Date.now() <= PAUSA;
// telas e sites não mexem direto nos dados salvos
chrome.storage.local.setAccessLevel?.({ accessLevel: "TRUSTED_CONTEXTS" });
importScripts("cofre.js", "avisos.js");
// Só este arquivo grava. Na primeira vez cria a chave e cifra o que já existia.
const pronto = (async () => {
  if (await pegarChave()) return;
  const chave = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const nomesAntigos = Object.keys(PADRAO), antigo = await chrome.storage.local.get(nomesAntigos);
  const { pausaAte, pedido, ...aproveitar } = antigo; // pausas não são herdadas
  await banco("readwrite", st => st.put(chave, "dados"));
  await chrome.storage.local.set({ cofre: await cifrar(chave, { ...PADRAO, ...aproveitar }) });
  await chrome.storage.local.remove(nomesAntigos);
})();
// guarda na memória o que já foi aberto; qualquer mudança no armazenamento descarta
let memoria = null;
chrome.storage.onChanged.addListener(m => { if (m.cofre) memoria = null; });
async function ler() {
  await pronto;
  const dados = memoria ? structuredClone(memoria) : await abrirCofre();
  if (dados) memoria = structuredClone(dados);
  if (dados) return { ...structuredClone(PADRAO), ...dados };
  // dados apagados ou adulterados: proteção ligada e lista recuperada das regras
  const regra = (await chrome.declarativeNetRequest.getDynamicRules()).find(r => r.id === 1);
  const senha = await banco("readonly", st => st.get("senha")); // segunda cópia
  const aviso = await banco("readonly", st => st.get("aviso"));
  return { ...structuredClone(PADRAO), sites: regra?.condition.requestDomains || [], senha: senha || null, aviso: aviso || null };
}
async function gravar(mudancas) {
  const novo = { ...await ler(), ...mudancas };
  await banco("readwrite", st => st.put(novo.senha, "senha"));
  await banco("readwrite", st => st.put(novo.aviso, "aviso"));
  await chrome.storage.local.set({ cofre: await cifrar(await pegarChave(), novo) });
  memoria = null;
}

// Deixa as regras de bloqueio iguais ao estado salvo
async function aplicar() {
  const { sites, liberados, pausaAte, fantasma, pedido, idioma } = await ler();
  const ingles = (idioma || (chrome.i18n.getUILanguage().toLowerCase().startsWith("pt") ? "pt" : "en")) === "en";
  const pausado = estaPausado(pausaAte);
  await selo();
  await chrome.action.setIcon({ path: fantasma ? "icons/f.png" : { 16: "icons/16.png", 48: "icons/48.png" } });
  await chrome.action.setTitle({ title: fantasma ? (ingles ? "Ad Cleaner" : "Limpa Anúncios") : "Skyline" });
  if (pedido && !pedido.liberadoEm && !(await chrome.alarms.get("tique"))) chrome.alarms.create("tique", { periodInMinutes: 1 });
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    pausado ? { disableRulesetIds: ["regras"] } : { enableRulesetIds: ["regras"] });
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1, 2],
    addRules: [
      ...(pausado || !sites.length ? [] : [{ id: 1, priority: 3,
        action: { type: "redirect", redirect: { extensionPath: "/bloqueado.html" } },
        condition: { requestDomains: sites, resourceTypes: ["main_frame", "sub_frame"] } }]),
      // bloqueios que a pessoa desfez por serem engano
      ...(liberados.length ? [{ id: 2, priority: 5, action: { type: "allow" },
        condition: { requestDomains: liberados, resourceTypes: ["main_frame", "sub_frame"] } }] : [])
    ]
  });
  if (pausado) chrome.alarms.create("fim", { when: pausaAte });
}

async function hash(texto, sal) {
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(texto), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 200000,
    salt: Uint8Array.from(sal) }, chave, 256);
  return Array.from(new Uint8Array(bits));
}

function dominio(texto) {
  if (String(texto).length > 300) return null;
  try {
    let t = String(texto).trim().toLowerCase();
    if (!t.includes("://")) t = "http://" + t;
    const h = new URL(t).hostname.replace(/^www\./, "").replace(/\.$/, "");
    const amplo = /^(com|net|org|gov|edu|co)\.[a-z]{2}$/.test(h); // ex.: com.br bloquearia tudo
    return h.length <= 253 && !amplo && /^([a-z0-9_-]+\.)+[a-z0-9-]{2,}$/.test(h) ? h : null;
  } catch { return null; }
}

// o endereço é este site ou um pedaço dele (sub.site.com faz parte de site.com)
const dentro = (host, lista) => lista.some(s => host === s || host.endsWith("." + s));
// buscadores não entram: liberar um deles desligaria a busca segura
const BUSCADOR = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z.]+|brave\.com|ecosia\.org|startpage\.com)$/;
const OBVIO = /xvideos|xnxx|xhamster|redtube|brazzers/;

const iguais = (a, b) => a.length === b.length && a.reduce((d, x, i) => d | (x ^ b[i]), 0) === 0;
const vencido = p => !!p.liberadoEm && (Date.now() - p.liberadoEm > JANELA || Date.now() < p.liberadoEm);

// Um "tique" por minuto real; adiantar o relógio conta só um minuto
async function tique() {
  const { pedido: p } = await ler(), agora = Date.now();
  if (!p || p.liberadoEm) return chrome.alarms.clear("tique");
  if (agora < p.ultimo) p.ultimo = agora;
  else if (agora - p.ultimo >= 50000) { p.ticks++; p.ultimo = agora; if (p.ticks >= MINUTOS) p.liberadoEm = agora; }
  await gravar({ pedido: p });
}

const limparMenu = m => Object.fromEntries(Object.keys(PADRAO.menu).map(k => [k, m?.[k] === true]));

// ---------- backup cifrado ----------
const b64 = bytes => { let s = ""; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
const deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function chaveDoBackup(codigo, sal) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(codigo), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: sal }, base,
    { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const AAD = new TextEncoder().encode("skyline-backup-1");
async function exportar(e) {
  let codigo = "";
  while (codigo.length < 12) { const [n] = crypto.getRandomValues(new Uint8Array(1)); if (n < 250) codigo += n % 10; }
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const { sites, diario, notas, senha, menu, som, aviso } = e;
  const claro = new TextEncoder().encode(JSON.stringify({ sites, diario, notas, senha, menu, som, aviso }));
  const cifra = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: AAD }, await chaveDoBackup(codigo, sal), claro);
  return { codigo, arquivo: JSON.stringify({ skyline: 1, sal: b64(sal), iv: b64(iv), dados: b64(new Uint8Array(cifra)) }) };
}
const bytesValidos = (v, n) => Array.isArray(v) && v.length === n && v.every(x => Number.isInteger(x) && x >= 0 && x < 256);
// Restaurar só SOMA proteção: nunca remove sites, nunca troca a senha atual, nunca pausa
async function importar(e, arquivo, codigo) {
  codigo = String(codigo).replace(/\D/g, "");
  if (codigo.length !== 12) return { erro: "O código tem 12 números." };
  if (typeof arquivo !== "string" || arquivo.length > 1500000) return { erro: "Arquivo grande demais ou inválido." };
  let d;
  try {
    const f = JSON.parse(arquivo);
    if (f.skyline !== 1) throw 0;
    const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deB64(f.iv), additionalData: AAD },
      await chaveDoBackup(codigo, deB64(f.sal)), deB64(f.dados));
    d = JSON.parse(new TextDecoder().decode(claro));
  } catch { return { erro: "Código errado ou arquivo alterado." }; }
  const lista = v => Array.isArray(v) ? v : [];
  const sites = [...new Set([...e.sites, ...lista(d.sites).slice(0, 2000).map(x => typeof x === "string" ? dominio(x) : null).filter(Boolean)])].slice(0, 2000).sort();
  const vistos = new Set(), diario = [...e.diario, ...lista(d.diario).slice(-1000)
      .filter(x => x && Number.isFinite(x.t) && ["site", "pesquisa", "desligar"].includes(x.tipo) && typeof x.alvo === "string")
      .map(x => ({ t: x.t, tipo: x.tipo, alvo: x.alvo.slice(0, 300) }))]
    .filter(x => { const k = x.t + x.tipo + x.alvo; return !vistos.has(k) && vistos.add(k); })
    .sort((a, b) => a.t - b.t).slice(-1000);
  const notas = [...new Set([...e.notas, ...lista(d.notas).filter(x => typeof x === "string").map(x => x.slice(0, 140))])].slice(0, 6);
  const mudancas = { sites, diario, notas, menu: limparMenu(d.menu), som: d.som !== false };
  const s = d.senha;
  if (!e.senha && s && bytesValidos(s.sal, 16) && bytesValidos(s.hash, 32))
    mudancas.senha = { sal: s.sal, hash: s.hash, ...(s.tipo === "convite" ? { tipo: "convite" } : {}) };
  if (!e.aviso && canalValido(d.aviso?.canal)) mudancas.aviso = { canal: d.aviso.canal };
  await gravar(mudancas);
  if (mudancas.aviso) avisoDeRemocao(await ler());
  return { aviso: "Backup restaurado: " + sites.length + " sites na lista." };
}

async function tratar(m) {
  const e = await ler();
  if (m.tipo === "adicionar") {
    const d = dominio(m.site);
    if (!d) return { erro: "Endereço inválido. Exemplo: site.com" };
    // repetir um site já salvo NÃO reinicia os 10 minutos
    if (e.sites.includes(d)) return { erro: "Esse site já está na lista." };
    if (e.sites.length >= 2000) return { erro: "A lista está cheia." };
    await gravar({ sites: [...e.sites, d].sort(), novos: { ...e.novos, [d]: Date.now() },
      liberados: e.liberados.filter(l => !dentro(d, [l]) && !dentro(l, [d])) });
  } else if (m.tipo === "endereco") {
    const d = dominio(m.site);
    return d ? { dominio: d } : { erro: "Endereço inválido. Exemplo: site.com" };
  } else if (m.tipo === "bloquearDeNovo") {
    await gravar({ liberados: e.liberados.filter(s => s !== m.site) });
  } else if (m.tipo === "desfazer") {
    const idade = Date.now() - e.novos[m.site];
    if (!(idade >= 0 && idade < DESFAZER)) return { erro: "Os 10 minutos acabaram. Agora é preciso esperar 1 hora." };
    delete e.novos[m.site];
    await gravar({ sites: e.sites.filter(s => s !== m.site), novos: e.novos });
  } else if (m.tipo === "criarSenha") {
    if (e.senha) return { erro: "Já existe uma senha." };
    if (String(m.senha).length < 8) return { erro: "Use pelo menos 8 caracteres." };
    const sal = Array.from(crypto.getRandomValues(new Uint8Array(16)));
    await gravar({ senha: { sal, hash: await hash(m.senha, sal) } });
  } else if (m.tipo === "criarCanal") {
    if (e.aviso) return { erro: "Os avisos já estão ligados." };
    const codigo = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, "0");
    await gravar({ testeAviso: { canal: novoCanal(), codigo, erros: 0 } });
  } else if (m.tipo === "testarAviso") {
    const t = e.testeAviso;
    if (!t) return { erro: "Comece de novo." };
    if (!(await publicar(t.canal, TEXTOS[idiomaDe(e)].teste(t.codigo)))) return { erro: "Não consegui enviar. Confira a internet." };
    return { aviso: "Teste enviado. Peça o código ao protetor." };
  } else if (m.tipo === "confirmarAviso") {
    const t = e.testeAviso;
    if (!t || e.aviso) return { erro: "Comece de novo." };
    if (String(m.codigo).trim() !== t.codigo) {
      t.erros++;
      await gravar({ testeAviso: t.erros >= 5 ? null : t });
      return { erro: "Código diferente do enviado." };
    }
    await gravar({ aviso: { canal: t.canal }, testeAviso: null });
    const novo = await ler();
    avisoDeRemocao(novo); await sinalDeVida(novo); avisar("ativado");
  } else if (m.tipo === "cancelarAviso") {
    await gravar({ testeAviso: null });
  } else if (m.tipo === "verificarAgora") {
    await verificar();
  } else if (m.tipo === "pedir") {
    if (m.acao === "removerSenha" && !e.senha && !e.aviso) return { erro: "Não há protetor para remover." };
    if (e.pedido && !vencido(e.pedido)) return { erro: "Já há um pedido em andamento." };
    if (!["pausar", "removerSite", "removerSenha", "liberar"].includes(m.acao)) return { erro: "Ação inválida." };
    if (m.acao === "liberar") {
      const d = dominio(m.site);
      if (!d) return { erro: "Endereço inválido. Exemplo: site.com" };
      if (dentro(d, e.sites)) return { erro: "Esse site está na sua lista. Remova-o por lá." };
      if (dentro(d, e.liberados)) return { erro: "Esse site já está liberado." };
      if (BUSCADOR.test(d) || OBVIO.test(d)) return { erro: "Esse endereço não pode ser liberado." };
      if (e.liberados.length >= 200) return { erro: "A lista está cheia." };
      if (!(await bloqueados([d]))[0] && !e.diario.some(x => x.tipo === "site" && x.alvo.replace(/^www\./, "") === d)) return { erro: "Esse site não está bloqueado." };
      m.site = d;
      // nos primeiros 10 minutos sai na hora (com senha de protetor, sempre espera)
      const idade = Date.now() - e.rapidos[d];
      if (!e.senha && idade >= 0 && idade < DESFAZER && await duvidoso(d)) {
        await gravar({ liberados: [...e.liberados, d].sort(), diario: [...e.diario, { t: Date.now(), tipo: "desligar", alvo: "Desbloqueou " + d + " por engano" }].slice(-1000) });
        avisar("liberou");
        await aplicar();
        return { liberado: true };
      }
    }
    await gravar({ pedido: { acao: m.acao, site: m.site || null, ticks: 0, ultimo: Date.now(), liberadoEm: null, erros: 0 } });
    chrome.alarms.create("tique", { periodInMinutes: 1 });
  } else if (m.tipo === "cancelar") {
    await gravar({ pedido: null });
  } else if (m.tipo === "confirmar") {
    const p = e.pedido, agora = Date.now();
    if (!p || !p.liberadoEm || vencido(p)) return { erro: "Ainda não liberado ou já expirou." };
    if (e.senha && !iguais(await hash(e.senha.tipo === "convite" ? String(m.senha || "").toUpperCase().replace(/[^A-Z0-9]/g, "") : String(m.senha || ""), e.senha.sal), e.senha.hash)) {
      p.erros++;
      await gravar({ pedido: p.erros >= 3 ? null : p });
      return { erro: p.erros >= 3 ? "3 erros: pedido cancelado." : "Senha incorreta." };
    }
    if (p.acao === "pausar") { await gravar({ pausaAte: agora + PAUSA }); avisar("pausou"); }
    if (p.acao === "removerSite") { delete e.novos[p.site]; await gravar({ sites: e.sites.filter(s => s !== p.site), novos: e.novos }); avisar("removeuSite"); }
    if (p.acao === "liberar") { await gravar({ liberados: [...new Set([...e.liberados, p.site])].sort() }); avisar("liberou"); }
    if (p.acao === "removerSenha") {
      if (e.aviso) { await calarSinal(e.aviso.canal); await publicar(e.aviso.canal, TEXTOS[idiomaDe(e)].removeu); }
      await gravar({ senha: null, aviso: null, pendentes: [] });
      chrome.runtime.setUninstallURL("");
    }
    await gravar({ pedido: null });
  } else if (m.tipo === "fantasma") {
    await gravar({ fantasma: m.ligar === true });
  } else if (m.tipo === "pref") {
    if (["som", "avisoVisto", "autoAtualizar"].includes(m.chave)) await gravar({ [m.chave]: m.valor === true });
    if (m.chave === "idioma") await gravar({ idioma: ["pt", "en"].includes(m.valor) ? m.valor : null });
    if (m.chave === "menu") await gravar({ menu: limparMenu(m.valor), avisoVisto: true });
  } else if (m.tipo === "nota") {
    const texto = String(m.texto).trim().slice(0, 140);
    if (e.notas.length >= 6) return { erro: "Cabem até 6 post-its." };
    if (texto) await gravar({ notas: [...e.notas, texto] });
  } else if (m.tipo === "apagarNota") {
    await gravar({ notas: e.notas.filter((_, i) => i !== m.i) });
  } else if (m.tipo === "exportar") {
    return exportar(e);
  } else if (m.tipo === "importar") {
    const r = await importar(e, m.arquivo, m.codigo);
    if (r.erro) return r;
    await aplicar();
    return r;
  } else if (m.tipo === "reativar") {
    await gravar({ pausaAte: 0 });
  }
  if (m.tipo === "pedir") {
    const { diario } = await ler();
    const nomes = { pausar: "Tentou desligar a proteção", removerSite: "Pediu para remover " + m.site, liberar: "Pediu para desbloquear " + m.site, removerSenha: "Pediu para remover o protetor" };
    await gravar({ diario: [...diario, { t: Date.now(), tipo: "desligar", alvo: nomes[m.acao] }].slice(-1000) });
    avisar(m.acao);
  }
  await aplicar();
  return {};
}

// Quais destes endereços são bloqueados? (resultados de busca e histórico)
const AJUDA_SITES = ["yourbrainonporn.com", "yourbrainrebalanced.com", "pornhelp.org", "antipornography.org", "fightthenewdrug.org"];
let base;
const EXPLICITO = /porn|xvideos|xnxx|xhamster|hentai|redtube|brazzers|\.(xxx|adult|sex)$/;
const listaAdulta = () => base ??= fetch(chrome.runtime.getURL("regras.json")).then(r => r.json()).then(r => new Set(r[0].condition.requestDomains));
// pode ter sido engano: fora da lista de sites adultos e sem nome explícito
async function duvidoso(host) {
  const lista = await listaAdulta(), p = host.split(".");
  return !EXPLICITO.test(host) && !p.some((_, i) => i < p.length - 1 && lista.has(p.slice(i).join(".")));
}
async function bloqueados(hosts) {
  const lista = await listaAdulta(), { sites, liberados } = await ler(), meus = new Set(sites);
  return hosts.map(h => {
    h = String(h).toLowerCase().slice(0, 253);
    if (dentro(h, liberados)) return false;
    if (EXPLICITO.test(h)) return true;
    const p = h.split(".");
    if (p.some((_, i) => AJUDA_SITES.includes(p.slice(i).join(".")))) return false;
    return p.some((_, i) => i < p.length - 1 && (lista.has(p.slice(i).join(".")) || meus.has(p.slice(i).join("."))));
  });
}
chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || m.tipo !== "filtrar" || !Array.isArray(m.hosts)) return;
  bloqueados(m.hosts.slice(0, 1000)).then(responder);
  return true;
});

let fila = Promise.resolve();
// bancos e pagamentos ficam fora de tudo
const SENSIVEL = /(\.b\.br|\.bank|(^|\.)(bb\.com\.br|itau\.com\.br|bradesco\.com\.br|santander\.com\.br|caixa\.gov\.br|nubank\.com\.br|inter\.co|paypal\.com|mercadopago\.com(\.br)?))$/;
// Diário das tentativas (fica só neste computador)
function registrar(tipo, alvo) {
  fila = fila.then(async () => {
    const { diario, rapidos } = await ler();
    const agora = Date.now(), d = alvo.replace(/^www\./, "");
    // os 10 minutos contam do PRIMEIRO bloqueio; visitar de novo não recomeça
    if (tipo === "site" && !Object.hasOwn(rapidos, d) && Object.keys(rapidos).length < 500 && await duvidoso(d))
      await gravar({ rapidos: { ...rapidos, [d]: agora } });
    if (diario.some(d => d.tipo === tipo && d.alvo === alvo && agora - d.t < 60000)) return;
    await gravar({ diario: [...diario, { t: agora, tipo, alvo }].slice(-1000) });
    avisar("acesso");
  }).catch(() => {});
}
chrome.webNavigation.onBeforeNavigate.addListener(async d => {
  if (d.frameId !== 0 || !/^https?:/.test(d.url)) return;
  const host = new URL(d.url).hostname;
  if (SENSIVEL.test(host)) return;
  if ((await bloqueados([host]))[0]) registrar("site", host);
});
chrome.runtime.onMessage.addListener((m, quem) => {
  if (quem.id !== chrome.runtime.id || !quem.url?.startsWith("http")) return;
  const host = new URL(quem.url).hostname;
  if (m.tipo === "detectado") registrar("site", host);
  if (m.tipo === "pesquisa") registrar("pesquisa", host);
});

chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || m.tipo !== "fantasmaLigado") return;
  ler().then(e => responder(e.fantasma));
  return true;
});
chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || m.tipo !== "pausado") return;
  // em site liberado, o detector também fica quieto
  const host = quem.url?.startsWith("http") ? new URL(quem.url).hostname : "";
  ler().then(e => responder(estaPausado(e.pausaAte) || dentro(host, e.liberados)));
  return true;
});

// botão "Foi engano?" da página bloqueada: só abre as configurações
chrome.runtime.onMessage.addListener((m, quem) => {
  if (quem.id === chrome.runtime.id && m.tipo === "abrirEngano" && quem.tab && quem.frameId === 0)
    chrome.tabs.update(quem.tab.id, { url: chrome.runtime.getURL("opcoes.html#engano") });
});

// Só aceita comandos das telas da própria extensão; um comando por vez
chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || !quem.url?.startsWith(chrome.runtime.getURL(""))) return;
  if (m.tipo === "abrirEngano" || m.tipo === "tocarSom" || m.tipo === "filtrar" || m.tipo === "pausado" || m.tipo === "fantasmaLigado") return;
  if (m.tipo === "som") { tocar(); return; }
  fila = fila.then(() => tratar(m)).then(responder, () => responder({ erro: "Algo deu errado." }));
  return true;
});
chrome.runtime.onInstalled.addListener(d => {
  aplicar();
  if (d.reason === "install") chrome.tabs.create({ url: "bemvindo.html" });
});

// Som de bloqueio, tocado por uma página invisível
let ultimoSom = 0, abrindo;
async function tocar() {
  const { som, fantasma } = await ler();
  if (!som || fantasma || Date.now() - ultimoSom < 1500) return;
  ultimoSom = Date.now();
  if (!(await chrome.offscreen.hasDocument())) {
    abrindo ??= chrome.offscreen.createDocument({ url: "som.html", reasons: ["AUDIO_PLAYBACK"], justification: "Som de bloqueio" })
      .finally(() => abrindo = null);
    await abrindo;
  }
  await chrome.runtime.sendMessage({ tipo: "tocarSom" });
}
chrome.runtime.onStartup.addListener(aplicar);
chrome.alarms.onAlarm.addListener(a => { if (a.name === "rotina") return rotina().catch(() => {}); fila = fila.then(a.name === "tique" ? tique : aplicar).catch(() => {}); });

// ---------- avisos ao protetor, sinal de vida e atualizações ----------
function avisar(tipo) {
  fila = fila.then(async () => {
    const e = await ler(), agora = Date.now();
    if (!e.aviso || (tipo === "acesso" && agora - (e.avisoEm || 0) < 900000)) return;
    await gravar({ pendentes: [...e.pendentes, { tipo, id: agora + Math.random() }].slice(-20), ...(tipo === "acesso" ? { avisoEm: agora } : {}) });
    enviarPendentes();
  }).catch(() => {});
}
let correio = Promise.resolve();
// a rede fica fora da fila de comandos, para nunca travar as telas
function enviarPendentes() {
  correio = correio.then(async () => {
    const e = await ler();
    if (!e.aviso) return;
    for (const p of e.pendentes) {
      if (!(await publicar(e.aviso.canal, TEXTOS[idiomaDe(e)][p.tipo]))) break; // tenta de novo depois
      await (fila = fila.then(async () => gravar({ pendentes: (await ler()).pendentes.filter(x => x.id !== p.id) })));
    }
  }).catch(() => {});
}
async function selo() {
  const { atualizacao, fantasma } = await ler();
  const nova = !fantasma && atualizacao?.versao && maisNova(atualizacao.versao, chrome.runtime.getManifest().version);
  await chrome.action.setBadgeText({ text: nova ? "NEW" : "" });
  await chrome.action.setBadgeBackgroundColor({ color: "#e0443b" });
}
async function verificar() {
  const versao = await buscarVersao(), { atualizacao } = await ler();
  await gravar({ atualizacao: { versao: versao || atualizacao?.versao || null, checado: Date.now(), erro: !versao } });
  await selo();
}
async function rotina() {
  const e = await ler();
  if (e.aviso) { avisoDeRemocao(e); await sinalDeVida(e); enviarPendentes(); }
  const falhou = e.atualizacao?.erro;
  if (e.autoAtualizar && Date.now() - (e.atualizacao?.checado || 0) >= (falhou ? DIAS : INTERVALO)) fila = fila.then(verificar).catch(() => {});
}
chrome.alarms.get("rotina").then(a => a || chrome.alarms.create("rotina", { delayInMinutes: 1, periodInMinutes: 360 }));
chrome.runtime.onStartup.addListener(() => rotina().catch(() => {}));
