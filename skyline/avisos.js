// Avisos ao protetor (ntfy.sh) e verificação de atualizações (GitHub).
// São as ÚNICAS conexões que a Skyline faz. Nenhum endereço visitado é enviado.
const NTFY = "https://ntfy.sh/";
const SITE = "https://recalltheangels.github.io/skyline/";
const ULTIMA = "https://api.github.com/repos/Recalltheangels/skyline/releases/latest";
const DIAS = 86400000, INTERVALO = 14 * DIAS;
const idiomaDe = e => e.idioma || (chrome.i18n.getUILanguage().toLowerCase().startsWith("pt") ? "pt" : "en");
const canalValido = c => typeof c === "string" && /^skyline-[a-z0-9]{20}$/.test(c);
const TEXTOS = {
  pt: { acesso: "Houve uma tentativa de acessar conteúdo adulto. O site foi bloqueado.", pausar: "Pediram para DESLIGAR a proteção. A espera de 1 hora começou.",
    removerSite: "Pediram para remover um site da lista de bloqueio.", liberar: "Pediram para DESBLOQUEAR um site. A espera de 1 hora começou.", liberou: "Um site bloqueado foi liberado.", ligouLite: "O modo lite foi ligado: os sites não estão mais sendo bloqueados.", acessou: "Houve um acesso a conteúdo adulto. A contagem de dias recomeçou.", removerSenha: "Pediram para REMOVER o protetor. A espera de 1 hora começou.",
    pausou: "A proteção foi desligada por 15 minutos.", removeuSite: "Um site foi removido da lista de bloqueio.", removeu: "O protetor foi removido. Você não vai mais receber avisos.",
    ativado: "Tudo certo: você agora é o protetor. Se a Skyline ficar 3 dias sem dar sinal, você será avisado.",
    silencio: "A Skyline está há 3 dias sem dar sinal. Ela pode ter sido desativada ou removida, ou o computador ficou desligado. Vale conversar.",
    teste: c => "Teste da Skyline. Código para digitar no computador: " + c },
  en: { acesso: "There was an attempt to reach adult content. The site was blocked.", pausar: "Someone asked to TURN OFF protection. The 1-hour wait has started.",
    removerSite: "Someone asked to remove a site from the block list.", liberar: "Someone asked to UNBLOCK a site. The 1-hour wait has started.", liberou: "A blocked site was allowed.", ligouLite: "Lite mode is on: sites are no longer being blocked.", acessou: "Adult content was accessed. The day count started over.", removerSenha: "Someone asked to REMOVE the guardian. The 1-hour wait has started.",
    pausou: "Protection was turned off for 15 minutes.", removeuSite: "A site was removed from the block list.", removeu: "The guardian was removed. You will not get more alerts.",
    ativado: "All set: you are now the guardian. If Skyline stays silent for 3 days, you will be told.",
    silencio: "Skyline has been silent for 3 days. It may have been disabled or removed, or the computer was off. Worth a talk.",
    teste: c => "Skyline test. Code to type on the computer: " + c } };
function novoCanal() {
  const l = "abcdefghijklmnopqrstuvwxyz0123456789";
  let c = "";
  while (c.length < 20) { const [n] = crypto.getRandomValues(new Uint8Array(1)); if (n < 252) c += l[n % 36]; }
  return "skyline-" + c;
}
async function ntfy(caminho, opcoes) {
  try { return (await fetch(NTFY + caminho, { ...opcoes, signal: AbortSignal.timeout(8000), credentials: "omit" })).ok; }
  catch { return false; }
}
const publicar = (canal, texto, extra = {}, seq) =>
  ntfy(canal + (seq ? "/" + seq : ""), { method: "POST", body: texto, headers: { Title: "Skyline", ...extra } });
// alarme de silêncio: fica sempre 3 dias à frente; se a extensão parar, ele é entregue
const sinalDeVida = e => publicar(e.aviso.canal, TEXTOS[idiomaDe(e)].silencio, { Delay: "3d", Priority: "high" }, "sinal");
const calarSinal = canal => ntfy(canal + "/sinal", { method: "DELETE" });
const avisoDeRemocao = e => chrome.runtime.setUninstallURL(e.aviso ? SITE + "aviso.html#c=" + e.aviso.canal + "&l=" + idiomaDe(e) : "");

const maisNova = (a, b) => {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
const PAGINA = "https://github.com/Recalltheangels/skyline/releases/latest";
const versaoValida = t => { const v = String(t).replace(/^v/i, ""); return /^\d{1,4}(\.\d{1,4}){1,3}$/.test(v) ? v : null; };
const pedirSemDados = url => fetch(url, { cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(8000) });
async function buscarVersao() {
  try {
    const r = await pedirSemDados(ULTIMA);
    const v = r.ok && versaoValida((await r.json()).tag_name);
    if (v) return v;
  } catch {}
  // a API tem limite por hora; a página comum leva a .../releases/tag/NÚMERO
  try {
    const r = await pedirSemDados(PAGINA);
    const m = r.ok && r.url.match(/^https:\/\/github\.com\/Recalltheangels\/skyline\/releases\/tag\/([^/?#]+)$/i);
    return m ? versaoValida(m[1]) : null;
  } catch { return null; }
}
