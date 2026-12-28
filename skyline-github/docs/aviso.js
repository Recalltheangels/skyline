// Abre quando a extensão é removida: avisa o protetor. O canal vem depois do "#" e não vai para o GitHub.
const q = new URLSearchParams(location.hash.slice(1)), c = q.get("c") || "", pt = q.get("l") !== "en";
history.replaceState(null, "", location.pathname);
const mostrar = (t, p) => { document.getElementById("t").textContent = t; document.getElementById("p").textContent = p; };
if (!/^skyline-[a-z0-9]{20}$/.test(c)) mostrar(pt ? "Nada a fazer" : "Nothing to do", "");
else fetch("https://ntfy.sh/" + c, { method: "POST", headers: { Title: "Skyline", Priority: "high" }, body: pt ? "A Skyline foi REMOVIDA do computador. Vale conversar." : "Skyline was REMOVED from the computer. Worth a talk." })
  .then(r => { if (!r.ok) throw 0; fetch("https://ntfy.sh/" + c + "/sinal", { method: "DELETE" }); mostrar(pt ? "A Skyline foi removida" : "Skyline was removed", pt ? "Seu protetor foi avisado. Se quiser voltar, é só instalar de novo." : "Your guardian was told. You can install it again any time."); })
  .catch(() => mostrar(pt ? "A Skyline foi removida" : "Skyline was removed", pt ? "Não foi possível avisar o protetor agora." : "The guardian could not be told right now."));
