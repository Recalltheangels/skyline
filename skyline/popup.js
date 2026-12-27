const MODS = ["agenda", "notas", "protetor", "lista"];
async function mostrar() {
  const e = await estado();
  mostrarBase(e); mostrarAgenda(e); mostrarNotas(e);
  $("aviso").classList.toggle("some", e.avisoVisto);
  for (const m of MODS) { $("m-" + m).classList.toggle("aberto", !!e.menu[m]); $("m-" + m).inert = !e.menu[m]; $("v-" + m).checked = !!e.menu[m]; }
  $("colar").hidden = !!e.senha;
  $("estadoProtetor").textContent = e.senha ? "✅ Protetor ativado" + (e.senha.tipo === "convite" ? " · selo " + seloDe(e.senha.hash) : "") : "Peça o código a alguém de confiança.";
}
for (const m of MODS) $("v-" + m).onchange = async () => {
  const { menu } = await estado();
  await enviar({ tipo: "pref", chave: "menu", valor: { ...menu, [m]: $("v-" + m).checked } });
};
$("gaveta").inert = true;
$("boxFantasma").inert = true;
$("abrirFantasma").onclick = () => { $("boxFantasma").inert = !$("boxFantasma").classList.toggle("aberto"); };
$("abrirPersonalizar").onclick = () => { $("gaveta").inert = !$("gaveta").classList.toggle("aberto"); };
$("fecharAviso").onclick = () => enviar({ tipo: "pref", chave: "avisoVisto", valor: true });
$("usar").onclick = () => enviar({ tipo: "usarConvite", convite: $("convite").value });
$("esteSite").onclick = async () => {
  const [a] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https?:/.test(a?.url || "")) { $("erro").textContent = "Esta página não pode ser bloqueada."; return; }
  const r = await enviar({ tipo: "adicionar", site: a.url.slice(0, a.url.indexOf("/", 8) + 1) });
  if (!r?.erro) chrome.tabs.reload(a.id);
};
$("config").onclick = $("maisProtetor").onclick = () => chrome.runtime.openOptionsPage();
for (const b of document.querySelectorAll(".ligarFantasma")) b.onclick = () => enviar({ tipo: "fantasma", ligar: true });
$("irBackup").onclick = () => chrome.runtime.openOptionsPage();
ligarComum(); mostrar(); setInterval(mostrar, 1000);
