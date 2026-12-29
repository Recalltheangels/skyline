// Dados guardados com AES-256-GCM. A chave não pode ser exportada e fica no IndexedDB da extensão.
const PADRAO = { sites: [], liberados: [], rapidos: {}, modo: "bloqueio", strikeDesde: 0, recorde: 0, novos: {}, senha: null, pedido: null, pausaAte: 0, diario: [], notas: [], som: true,
  menu: { agenda: true, notas: true, protetor: false, lista: false }, avisoVisto: false, fantasma: false, meusConvites: [], idioma: null,
  aviso: null, testeAviso: null, pendentes: [], avisoEm: 0, autoAtualizar: true, atualizacao: null };
function banco(modo, acao) {
  return new Promise((ok, falha) => {
    const abrir = indexedDB.open("skyline", 1);
    abrir.onupgradeneeded = () => abrir.result.createObjectStore("chaves");
    abrir.onerror = () => falha(abrir.error);
    abrir.onblocked = () => falha(new Error("banco ocupado"));
    abrir.onsuccess = () => {
      const t = abrir.result.transaction("chaves", modo), pedido = acao(t.objectStore("chaves"));
      t.oncomplete = () => { abrir.result.close(); ok(pedido.result); };
      t.onerror = () => falha(t.error);
    };
  });
}
const pegarChave = () => banco("readonly", s => s.get("dados"));
async function cifrar(chave, objeto) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, chave, new TextEncoder().encode(JSON.stringify(objeto)));
  return { iv: Array.from(iv), dados: Array.from(new Uint8Array(dados)) };
}
// Devolve null se não houver dados ou se alguém mexeu neles
async function abrirCofre() {
  try {
    const { cofre } = await chrome.storage.local.get("cofre"), chave = await pegarChave();
    if (!cofre || !chave) return null;
    const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(cofre.iv) }, chave, new Uint8Array(cofre.dados));
    return JSON.parse(new TextDecoder().decode(claro));
  } catch { return null; }
}
const lerCofre = async () => ({ ...structuredClone(PADRAO), ...await abrirCofre() });
// dias de calendário sem acesso, contados desde o último (ou desde a instalação)
const diasLimpos = desde => desde ? Math.max(0, Math.round((new Date().setHours(0, 0, 0, 0) - new Date(desde).setHours(0, 0, 0, 0)) / 86400000)) : 0;
