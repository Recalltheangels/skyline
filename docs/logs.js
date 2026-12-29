const NOTAS = {"pt": ["Novidades da 1.9.0", ["📲 Protetor com avisos no celular (aplicativo ntfy)", "🙋 Desbloqueio de site bloqueado por engano (na hora nos primeiros 10 minutos em bloqueios duvidosos, senão 1 hora) e aviso opcional no GitHub", "🔄 Verificação de atualizações e esta página de Logs", "🏦 Nada é carregado dentro de bancos e páginas de login", "🧹 Opção de limpar histórico removida (menos uma permissão)"], "Segurança e correções", ["Menos falsos bloqueios em sites de ajuda contra o vício", "Busca não esconde mais blocos com vários resultados", "Erros evitados quando a extensão recarrega", "Comparação de senha reforçada"]], "en": ["What's new in 1.9.0", ["📲 Guardian with phone alerts (ntfy app)", "🙋 Unblock a site blocked by mistake (instant within 10 minutes for doubtful blocks, otherwise 1 hour) and optional GitHub report", "🔄 Update checks and this Logs page", "🏦 Nothing is loaded inside banks and login pages", "🧹 History cleaning removed (one permission less)"], "Security and fixes", ["Fewer false blocks on addiction help sites", "Search no longer hides blocks with several results", "Errors avoided when the extension reloads", "Stronger password comparison"]]}, T = {"pt": {"t": "Logs da Skyline", "s": "Tudo o que mudou em cada versão.", "ir": "⬇️ Ir ao GitHub para atualizar", "como": "Como atualizar (3 passos)", "p": ["Baixe o <b>skyline.zip</b> da versão mais nova no GitHub.", "Extraia <b>por cima</b> da mesma pasta de antes, substituindo os arquivos.", "Abra <b>chrome://extensions</b> e clique no botão de <b>recarregar</b> ↻ da Skyline."], "n": "⚠️ Não clique em <b>Remover</b>: isso apaga seus dados e avisa o protetor.", "site": "Voltar ao site"}, "en": {"t": "Skyline Logs", "s": "Everything that changed in each version.", "ir": "⬇️ Go to GitHub to update", "como": "How to update (3 steps)", "p": ["Download the newest <b>skyline.zip</b> from GitHub.", "Extract it <b>over</b> the same folder as before, replacing the files.", "Open <b>chrome://extensions</b> and click Skyline's <b>reload</b> ↻ button."], "n": "⚠️ Do not click <b>Remove</b>: it erases your data and alerts your guardian.", "site": "Back to the website"}};
const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
let L = ["pt", "en"].includes(q.get("l")) ? q.get("l") : navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
let versoes = [];
const el = (tag, texto) => { const e = document.createElement(tag); if (texto) e.textContent = texto; return e; };
// o texto das Releases entra sempre como texto puro, nunca como HTML
function cartao(titulo, data, corpo) {
  const a = el("article"); a.append(el("h2", titulo));
  if (data) a.append(el("small", data));
  let lista = null;
  for (const bruta of corpo.split("\n")) {
    const l = bruta.trim().replace(/\*\*|`/g, "");
    if (!l) continue;
    const item = l.match(/^[-*] (.*)/), sub = l.match(/^#+ (.*)/);
    if (item) { if (!lista) a.append(lista = el("ul")); lista.append(el("li", item[1])); }
    else { lista = null; a.append(el(sub ? "h3" : "p", sub ? sub[1] : l)); }
  }
  return a;
}
// textos de versões antigas, escritos só em inglês no GitHub
const FIXAS = {"1.8.0": {pt: "Primeira versão pública. Bloqueia sites adultos, com modo protetor, modo fantasma e backup criptografado. Em português e inglês.", en: "First public release. Blocks adult websites, with guardian mode, ghost mode and encrypted backup. Portuguese and English."}};
// nas próximas Releases, escreva [PT] numa linha, o texto, depois [EN] numa linha e o texto em inglês
function corpoDe(r) {
  const fixa = FIXAS[String(r.tag_name).replace(/^v/i, "")];
  if (fixa) return fixa[L];
  const partes = {}; let atual = null;
  for (const linha of String(r.body || "").split("\n")) {
    const m = linha.trim().match(/^\[(PT|EN)\]$/i);
    if (m) partes[atual = m[1].toLowerCase()] = [];
    else if (atual) partes[atual].push(linha);
  }
  return partes[L] ? partes[L].join("\n") : String(r.body || "");
}
function desenhar() {
  const t = T[L];
  document.documentElement.lang = L === "pt" ? "pt-BR" : "en";
  for (const k of ["t", "s", "ir", "como", "site"]) $(k).textContent = t[k];
  // textos fixos deste arquivo (têm negrito)
  $("passos").innerHTML = t.p.map(x => "<li>" + x + "</li>").join(""); $("n").innerHTML = t.n;
  for (const b of document.querySelectorAll("[data-l]")) b.classList.toggle("on", b.dataset.l === L);
  const v = q.get("v");
  $("sua").hidden = !/^[0-9.]{1,15}$/.test(v || "");
  $("sua").textContent = (L === "pt" ? "Você está usando a versão " : "You are using version ") + v + ".";
  const n = NOTAS[L], fixa = () => cartao(n[0], "", n[1].map(x => "- " + x).join("\n") + "\n## " + n[2] + "\n" + n[3].map(x => "- " + x).join("\n"));
  const outras = versoes.filter(r => !/^v?(1\.9\.[012]|2\.0\.0)$/i.test(r.tag_name));
  const novas = outras.filter(r => String(r.tag_name).replace(/^v/i, "").localeCompare("2.0.0", undefined, { numeric: true }) > 0);
  // 1.9.1: aparece mesmo quando o GitHub está limitando as consultas
  const pequena = () => cartao("Skyline 1.9.1", "", L === "pt" ? "Pequena atualização.\n- Corrige a verificação de versão nova, que falhava quando o servidor do GitHub limitava as consultas" : "Small update.\n- Fixes the new version check, which failed when GitHub's server limited requests");
  const revisao = () => cartao("Skyline 1.9.2", "", L === "pt" ? "Melhorias de segurança e desempenho, depois de uma revisão do código.\n- Sites adultos escondidos na busca também em páginas que não param de se atualizar\n- A marca de conteúdo adulto agora só vale no cabeçalho da página, para um texto publicado por terceiros não disparar o bloqueio" : "Security and performance improvements after a code review.\n- Adult sites are hidden from search even on pages that never stop updating\n- The adult content label now only counts in the page header, so content posted by third parties does not trigger the block");
  const lite = () => cartao("Skyline 2.0.0", "", L === "pt" ? "Nova versão com o modo lite.\n- 🌱 Modo lite: uma opção sem bloqueio, com recados de apoio conforme o tempo passa\n- 🎮 Dois jogos para distrair: cobrinha e memória\n- 🔥 Contagem de dias seguidos sem pornografia no modo bloqueio, com recorde\n- Mudar para o lite pede confirmação, marca o calendário, zera a contagem (no lite os dias não contam) e avisa o protetor\n- Frases novas são baixadas do site do projeto, no máximo uma vez por dia, sem enviar nada\n- Segurança: com senha de protetor, o lite só liga com a senha; endereços da guia anônima nunca são guardados" : "New version with lite mode.\n- 🌱 Lite mode: an option without blocking, with supportive notes as time goes by\n- 🎮 Two games to distract you: snake and memory\n- 🔥 Count of days in a row without porn in blocking mode, with your best\n- Switching to lite asks for confirmation, marks the calendar, resets the count (days do not count in lite) and alerts the guardian\n- New messages are downloaded from the project website, at most once a day, sending nothing\n- Security: with a guardian password, lite needs the password; incognito addresses are never saved");
  const card = r => cartao(String(r.name || r.tag_name), new Date(r.published_at).toLocaleDateString(L === "pt" ? "pt-BR" : "en-US"), corpoDe(r));
  $("versoes").replaceChildren(...novas.map(card), lite(), revisao(), pequena(), fixa(), ...outras.filter(r => !novas.includes(r)).map(card));
}
for (const b of document.querySelectorAll("[data-l]")) b.onclick = () => { L = b.dataset.l; desenhar(); };
desenhar();
fetch("https://api.github.com/repos/Recalltheangels/skyline/releases?per_page=20").then(r => r.ok ? r.json() : []).then(r => { versoes = r.filter(x => !x.draft && !x.prerelease); desenhar(); }).catch(() => {});
