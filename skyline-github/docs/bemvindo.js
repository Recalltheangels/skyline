const o = new IntersectionObserver(l => l.forEach(x => x.isIntersecting && x.target.classList.add("visto")), { threshold: .12 });
document.querySelectorAll(".rev").forEach(s => o.observe(s));
document.querySelectorAll(".abrir").forEach(b => b.onclick = () => chrome.runtime.openOptionsPage());
// só um vídeo carregado por vez, e só quando aparece na tela
const caminho = id => "tour/" + (LANG === "en" ? "en/" : "") + id + ".webm";
const demo = document.getElementById("demo");
function escolher(id) {
  for (const b of document.querySelectorAll("[data-v]")) b.classList.toggle("on", b.dataset.v === id);
  demo.dataset.auto = id;
  demo.src = caminho(id);
  demo.play().catch(() => {});
}
for (const b of document.querySelectorAll("[data-v]")) b.onclick = () => escolher(b.dataset.v);
demo.dataset.auto = "bloquear"; document.querySelector("[data-v]").classList.add("on");
const tela = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting }) => {
  if (!isIntersecting) return v.pause();
  if (!v.getAttribute("src")) v.src = caminho(v.dataset.auto);
  v.play().catch(() => {});
}));
document.querySelectorAll("video").forEach(v => tela.observe(v));
