/* ===== CAPA MÁGICA: se carga después de script.js ===== */
document.body.dataset.en = "s-inicio";

// Título de bienvenida letra por letra (sin cortar palabras)
let n = 0;
$("titulo-inicio").innerHTML = `¡Feliz cumpleaños, ${CONFIG.nombre}!`.split(" ").map(p =>
  `<span style="animation:none">${[...p].map(l => `<span style="animation-delay:${.6 + n++ * .09}s">${l}</span>`).join("")}</span>`).join(" ");
globos(6);

// Transición de nubes; al salir del video se restaura la música
const irDirecto = ir;
let tTelon;
ir = id => {
  if (id !== "s-video") { vid.pause(); Reproductor.despuesDeVideo(); }
  const cambiar = () => {
    irDirecto(id);
    document.body.dataset.en = id;
    $(id).scrollTop = 0;
    // El reproductor se abre en Música y se minimiza en lo demás
    if ($("reproductor").classList.contains("mini") === (id === "s-musica")) $("rep-minimizar").click();
    $("telon").classList.remove("cubre");
  };
  clearTimeout(tTelon);
  if (REDUCIDO) return cambiar();
  $("telon").classList.add("cubre");
  tTelon = setTimeout(cambiar, 550);
};

$("btn-abrir").onclick = () => {
  $("btn-abrir").disabled = true;
  Reproductor.reproducir();
  Reproductor.mostrar();
  confeti(30);
  const o = CONFIG.osos[1];
  $("oso-esquina").innerHTML = osoSVG(o.color, o.insignia);
  $("oso-esquina").classList.add("mostrar");
  ir("s-principal");
};

// Sobre accesible con teclado y corazones mientras se lee la carta
sobre.tabIndex = 0;
sobre.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sobre.click(); } };
setInterval(() => {
  if (document.body.dataset.en === "s-carta" && !papel.hidden && !document.hidden)
    brotar(papel.querySelector(".papel-oso"), Math.random() < .5 ? "♥" : "✦", 2, "#ff8fc2");
}, 1800);

// Galería: anterior / siguiente con botones, flechas y deslizamiento
let indice = 0;
const zoom = $("zoom"), fotos = () => [...document.querySelectorAll("#galeria .pic img")];
abrirZoom = (src, texto) => {
  indice = fotos().findIndex(i => i.src === src);
  const img = $("zoom-img");
  img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
  img.src = src; $("zoom-txt").textContent = texto; zoom.classList.add("on");
};
function mover(d) {
  const l = fotos(), i = l[(indice + d + l.length) % l.length];
  if (i) abrirZoom(i.src, i.closest("figure").querySelector("input").value);
}
[["z-ant", "‹", -1, "Anterior"], ["z-sig", "›", 1, "Siguiente"]].forEach(([c, t, d, a]) => {
  const b = document.createElement("button");
  b.className = c; b.textContent = t; b.setAttribute("aria-label", a);
  b.onclick = e => { e.stopPropagation(); mover(d); };
  zoom.appendChild(b);
});
addEventListener("keydown", e => {
  if (!zoom.classList.contains("on")) return;
  if (e.key === "Escape") zoom.classList.remove("on");
  if (e.key === "ArrowLeft") mover(-1);
  if (e.key === "ArrowRight") mover(1);
});
let x0 = 0;
zoom.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
zoom.addEventListener("touchend", e => {
  const d = e.changedTouches[0].clientX - x0;
  if (Math.abs(d) > 50) { e.preventDefault(); mover(d < 0 ? 1 : -1); }
});

// Gran final: el regalo tiembla, se abre y celebra
const celebrar = final, caja = $("caja-final");
let tFinal = [];
final = () => {
  tFinal.forEach(clearTimeout);
  $("s-final").classList.remove("abierta");
  caja.classList.remove("tiembla"); $("regalo").classList.remove("abierto"); caja.disabled = false;
};
caja.onclick = () => {
  caja.disabled = true;
  caja.classList.add("tiembla");
  tFinal = [
    setTimeout(() => { $("regalo").classList.add("abierto"); brotar(caja, "✦", 14, "#ffd84d"); brotar(caja, "♥", 12, "#ff5fa8"); confeti(60); }, 1400),
    setTimeout(() => { $("s-final").classList.add("abierta"); celebrar(); }, 2300)
  ];
};
