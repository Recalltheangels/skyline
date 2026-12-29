async function mostrar() {
  const e = await estado();
  mostrarBase(e); mostrarAgenda(e); mostrarNotas(e);
  $("temProtetor").hidden = !e.senha && !e.aviso;
  $("linhaAvisos").hidden = !e.aviso; $("linhaSenha").hidden = !e.senha;
  $("semSenha").hidden = !!e.senha; $("semAvisos").hidden = !!e.aviso;
  $("criarCanal").hidden = !!e.testeAviso; $("passosCanal").hidden = !e.testeAviso;
  $("canal").textContent = e.testeAviso?.canal || "";
  mostrarEngano(e);
}
// Bloqueios por engano: atalhos dos últimos bloqueados e a lista do que foi liberado
function mostrarEngano(e) {
  const digitado = $("siteEngano").value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  const idade = Date.now() - e.rapidos[digitado];
  const resta = !e.senha && idade >= 0 && idade < 600000 ? Math.ceil((600000 - idade) / 1000) : 0;
  const texto = traduzir(resta ? "Desbloquear agora (" + mmss(resta) + ")" : "Desbloquear");
  if ($("desbloquear").textContent !== texto) $("desbloquear").textContent = texto;
  const recentes = [...new Set(e.diario.filter(d => d.tipo === "site").map(d => d.alvo.replace(/^www\./, "")).filter(s => !s.includes(" ")).reverse())]
    .filter(s => !e.liberados.includes(s)).slice(0, 3);
  const chave = recentes.join() + "|" + e.liberados.join();
  if ($("engano").dataset.chave === chave) return;
  $("engano").dataset.chave = chave;
  $("recentes").replaceChildren(...recentes.map(site => {
    const b = el("button", "leve", site); b.type = "button";
    b.onclick = () => { $("siteEngano").value = site; mostrar(); };
    return b;
  }));
  $("liberados").replaceChildren(...e.liberados.map(site => {
    const li = el("li"), b = el("button", "leve", "Bloquear de novo");
    b.onclick = () => enviar({ tipo: "bloquearDeNovo", site });
    li.append(site, b); return li;
  }));
}
$("formEngano").onsubmit = async ev => {
  ev.preventDefault();
  const r = await enviar({ tipo: "pedir", acao: "liberar", site: $("siteEngano").value });
  if (!r?.erro) { $("siteEngano").value = ""; if (!r.liberado) scrollTo({ top: 0, behavior: "smooth" }); }
};
// Nada é enviado sozinho: abre o GitHub com o texto pronto, e a pessoa decide se publica
$("siteEngano").oninput = () => mostrar();
$("report").onclick = async () => {
  const r = await enviar({ tipo: "endereco", site: $("siteEngano").value });
  if (!r?.dominio) return;
  if (!confirm(traduzir("O aviso fica público no GitHub e precisa de uma conta. O endereço do site vai aparecer. Abrir?"))) return;
  const en = LANG === "en", versao = chrome.runtime.getManifest().version;
  const titulo = (en ? "Blocked by mistake: " : "Bloqueado por engano: ") + r.dominio;
  const corpo = en ? "Site: " + r.dominio + "\nSkyline version: " + versao + "\n\nWhat is this site about?\n"
    : "Site: " + r.dominio + "\nVersão da Skyline: " + versao + "\n\nDo que é esse site?\n";
  chrome.tabs.create({ url: "https://github.com/Recalltheangels/skyline/issues/new?title=" + encodeURIComponent(titulo) + "&body=" + encodeURIComponent(corpo) });
};
$("criarCanal").onclick = () => enviar({ tipo: "criarCanal" });
$("cancelarCanal").onclick = () => enviar({ tipo: "cancelarAviso" });
$("copiarCanal").onclick = () => navigator.clipboard.writeText($("canal").textContent);
$("testar").onclick = async () => { const r = await enviar({ tipo: "testarAviso" }); $("respostaTeste").textContent = r?.aviso || ""; };
$("formCodigo").onsubmit = async ev => { ev.preventDefault(); await enviar({ tipo: "confirmarAviso", codigo: $("codigoAviso").value }); $("codigoAviso").value = ""; };
$("formSenha").onsubmit = async ev => { ev.preventDefault();
  if ($("senha1").value !== $("senha2").value) { $("erro").textContent = "As duas senhas estão diferentes."; return; }
  await enviar({ tipo: "criarSenha", senha: $("senha1").value }); $("formSenha").reset(); };
$("tirarSenha").onclick = () => enviar({ tipo: "pedir", acao: "removerSenha" });
const abas = [...document.querySelectorAll("[data-aba]")];
for (const b of abas) b.onclick = () => aba(b.dataset.aba);
function tema(id) {
  for (const b of document.querySelectorAll("[data-tema]")) b.classList.toggle("on", b.dataset.tema === id);
  for (const p of document.querySelectorAll("[data-legenda]")) p.hidden = p.dataset.legenda !== id;
  tocarVideo($("tutorial"), id);
}
for (const b of document.querySelectorAll("[data-tema]")) b.onclick = () => tema(b.dataset.tema);
function aba(nome) {
  if (nome === "ajuda") tema(document.querySelector("[data-tema].on")?.dataset.tema || "bloquear"); else $("tutorial").pause();
  abas.forEach((b, i) => {
    const on = b.dataset.aba === nome;
    b.classList.toggle("on", on);
    $("aba-" + b.dataset.aba).hidden = !on;
    if (on) $("pilula").style.transform = "translateX(" + i * 100 + "%)";
  });
}
estado().then(e => $("som").checked = e.som);
$("som").onchange = () => enviar({ tipo: "pref", chave: "som", valor: $("som").checked });
$("fazerBackup").onclick = async () => {
  if (!confirm(traduzir("Baixar um arquivo de backup neste computador?"))) return;
  const r = await enviar({ tipo: "exportar" });
  if (!r?.arquivo) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([r.arquivo], { type: "application/octet-stream" }));
  a.download = "meu-backup.skyline"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  $("codigoBackup").textContent = r.codigo.replace(/(\d{4})(?=\d)/g, "$1 ");
  $("saidaBackup").hidden = false;
};
$("formRestaurar").onsubmit = async ev => {
  ev.preventDefault();
  const f = $("arquivo").files[0];
  if (!f || f.size > 1500000) { $("erro").textContent = "Escolha um arquivo de backup válido."; return; }
  $("resultadoBackup").textContent = "Abrindo...";
  const r = await enviar({ tipo: "importar", arquivo: await f.text(), codigo: $("codigoRestaurar").value });
  $("resultadoBackup").textContent = r?.aviso || "";
  if (r?.aviso) $("formRestaurar").reset();
};
for (const b of document.querySelectorAll(".ligarFantasma")) b.onclick = () => enviar({ tipo: "fantasma", ligar: true });
ligarComum(); aba("sites");
// quem vem da página bloqueada já encontra o último site preenchido
mostrar().then(async () => {
  if (location.hash !== "#engano") return;
  const ultimo = (await estado()).diario.filter(d => d.tipo === "site").at(-1);
  if (ultimo && Date.now() - ultimo.t < 600000) $("siteEngano").value = ultimo.alvo.replace(/^www\./, "");
  await mostrar();
  $("engano").scrollIntoView();
}); setInterval(mostrar, 1000);
