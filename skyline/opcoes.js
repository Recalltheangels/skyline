let passo = null;
async function mostrar() {
  const e = await estado();
  mostrarBase(e); mostrarAgenda(e); mostrarNotas(e);
  $("temSenha").hidden = !e.senha;
  if (e.senha) { passo = null; $("selo").textContent = seloDe(e.senha.hash); }
  $("linhaSelo").hidden = e.senha?.tipo !== "convite";
  // quem já tem protetor ainda pode criar um código para outra pessoa
  $("escolha").hidden = !!passo;
  for (const b of $("escolha").querySelectorAll("[data-passo=perto], [data-passo=longe]")) b.hidden = !!e.senha;
  for (const id of ["perto", "longe", "souEu"]) $(id).hidden = passo !== id;
  $("voltar").hidden = !passo;
}
$("formSenha").onsubmit = async ev => { ev.preventDefault();
  if ($("senha1").value !== $("senha2").value) { $("erro").textContent = "As duas senhas estão diferentes."; return; }
  await enviar({ tipo: "criarSenha", senha: $("senha1").value }); $("formSenha").reset(); };
$("tirarSenha").onclick = () => enviar({ tipo: "pedir", acao: "removerSenha" });
for (const b of document.querySelectorAll("[data-passo]")) b.onclick = () => { passo = b.dataset.passo; mostrar(); };
$("voltar").onclick = () => { passo = null; mostrar(); };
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
$("usar").onclick = () => enviar({ tipo: "usarConvite", convite: $("convite").value });
// Protetor: a senha fica com ele; o código só leva a "impressão digital" dela
$("gerar").onclick = async () => {
  const l = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const senha = Array.from(crypto.getRandomValues(new Uint32Array(10)), n => l[n % l.length]).join("");
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const chave = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const h = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 200000, salt: sal }, chave, 256));
  const convite = "SKY-" + btoa(String.fromCharCode(...sal, ...h));
  await enviar({ tipo: "meuConvite", convite });
  $("minhaSenha").textContent = senha.slice(0, 5) + "-" + senha.slice(5);
  $("meuConvite").value = convite; $("meuSelo").textContent = seloDe(h); $("resultado").hidden = false;
};
$("copiar").onclick = async () => { await navigator.clipboard.writeText($("meuConvite").value); $("copiar").textContent = "Copiado ✓"; };
chrome.permissions.contains({ permissions: ["history"] }).then(v => $("hist").checked = v);
$("hist").onchange = async () => {
  if ($("hist").checked) $("hist").checked = await chrome.permissions.request({ permissions: ["history"] });
  else await chrome.permissions.remove({ permissions: ["history"] });
};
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
ligarComum(); aba("sites"); mostrar(); setInterval(mostrar, 1000);
