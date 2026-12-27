// No modo fantasma, nenhuma tela da Skyline aparece: só o "Limpa Anúncios"
document.documentElement.style.visibility = "hidden";
const conferirDisfarce = () => lerCofre().then(e => {
  if (e.fantasma) location.replace("anuncios.html");
  else document.documentElement.style.visibility = "";
});
conferirDisfarce();
chrome.storage.onChanged.addListener(m => { if (m.cofre) lerCofre().then(e => e.fantasma && location.replace("anuncios.html")); });
