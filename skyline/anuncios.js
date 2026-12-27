// Disfarce: os números e botões daqui são enfeite e não mexem na proteção
const agora = new Date();
let total = 40 + agora.getHours() * 17 + Math.floor(agora.getMinutes() / 4);
const numero = document.getElementById("total");
function contar() {
  numero.textContent = total;
  document.getElementById("dados").textContent = (total * 0.06).toFixed(1) + " MB";
  document.getElementById("tempo").textContent = Math.ceil(total / 25) + " min";
}
contar();
setInterval(() => { total += 1; contar(); }, 7000);
document.querySelector("input").onchange = e => {
  document.getElementById("estado").textContent = e.target.checked ? "Ativado neste navegador" : "Desativado neste navegador";
};
// Botão secreto: segurar o número da versão por 2 segundos
const versao = document.getElementById("versao");
let espera;
const soltar = () => { clearTimeout(espera); versao.classList.remove("segurando"); };
versao.onpointerdown = () => {
  versao.classList.add("segurando");
  espera = setTimeout(async () => {
    await chrome.runtime.sendMessage({ tipo: "fantasma", ligar: false });
    location.replace(innerWidth < 500 ? "popup.html" : "opcoes.html");
  }, 2000);
};
versao.onpointerup = versao.onpointerleave = versao.onpointercancel = soltar;
versao.oncontextmenu = e => e.preventDefault();
