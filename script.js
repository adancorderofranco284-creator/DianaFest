/* =====================================================================
   ⚙️ CONFIGURACIÓN: aquí cambias nombres, mensajes, música, fotos y rutas
   ===================================================================== */
const CONFIG = {
  nombre: "Diana",                                    // 👈 Nombre de la persona
  textoInicio: "Hoy es un día muy especial…",
  mensajePrincipal: "Hoy celebramos que existes y que haces de este mundo un lugar más bonito.",
  mensajeDeseo: "Tu deseo ya viaja entre las nubes 🌟 Que todo lo que pediste con el corazón llegue a ti.",
  /* ========== 💌 TEXTO DE LA CARTA: edita aquí ========== */
  cartaTexto: `
Querida amiga, hoy quiero recordarte lo mucho que significas para mí.

Hoy es un día muy especial porque cumple años una persona muy bonita y quería hacerte algo diferente para que lo recordaras.

Espero que esta pequeña sorpresa te saque una sonrisa y te recuerde lo importante que eres para las personas que te queremos.

Gracias por tu amistad, por las risas, por los momentos que hemos compartido y por todos esos recuerdos que todavía nos faltan por crear.

Deseo que este nuevo año de tu vida esté lleno de felicidad, aventuras, amistades sinceras y muchísimas razones para sonreír. Que nunca te falten motivos para seguir adelante y que puedas cumplir cada uno de tus sueños.

Nunca olvides lo especial que eres y lo bonito que es tenerte como amiga.

Preparé esta página pensando en ti y en las cosas que te gustan, especialmente en tus queridos Ositos Cariñositos. Espero que cada detalle te guste tanto como a mí me gustó prepararlo.

Disfruta muchísimo tu día, come pastel, ríe, diviértete y guarda muchos recuerdos bonitos.

¡Feliz cumpleaños, Diana! 🎂🧸🌈

Que la vida te regale muchísimos momentos hermosos y que este sea uno de tus mejores cumpleaños.

Con mucho cariño,.

Gracias por ser como eres. Te quiero muchísimo.
`.trim().split(/\n\s*\n/),   // Escribe libremente entre las comillas invertidas ` `
                                                      // Una línea en blanco separa los párrafos.
  cartaFirma: "Con todo mi cariño 💕",
  mensajeFinal: "¡Feliz cumpleaños, Diana!\n\nEspero que tengas un cumpleaños lleno de momentos bonitos, alegría y muchísimas sonrisas.", // 👈 Mensaje final
  rutas: { video: "assets/videos/cumpleanos.mp4" },   // 👈 Tu video (en assets/videos/)
  // 🎵 Las canciones se leen de playlist.json (créalo con generar_playlist.py)
  fotos: [                                            // 👈 Tus fotos van en assets/images/
    { src: "assets/images/foto1.jpg", texto: "Nuestro primer día juntos" },
    { src: "assets/images/foto2.jpg", texto: "Ese viaje que nunca olvidaremos" },
    { src: "assets/images/foto3.jpg", texto: "Tu sonrisa favorita" }
  ],                                                  // Sin foto, aparece un marco bonito.
  osos: [                                             // 👈 Osinubes originales: nombre, color e insignia
    { nombre: "Lunita", color: "#c7b2ff", insignia: "luna" },
    { nombre: "Cupcake", color: "#ffc2dd", insignia: "cupcake" },
    { nombre: "Cometín", color: "#b8e6ff", insignia: "cometa" },
    { nombre: "Hongüito", color: "#ffeca0", insignia: "hongo" }
  ]
};

/* ---------------------- Utilidades y constantes ---------------------- */
const $ = id => document.getElementById(id);
const vid = $("video");
const audio = $("audio");
const REDUCIDO = matchMedia("(prefers-reduced-motion: reduce)").matches; // Respeta movimiento reducido
const rnd = (a, b) => a + Math.random() * (b - a);
const PASTEL = ["#ffd6ea", "#d6ecff", "#e4d9ff"];
const COLORES = ["#ff9ccb", "#b8e6ff", "#c7b2ff", "#fff2a8", "#c9f5e0"];
// Posiciones de los osos (puedes moverlas aquí)
const POS_PRINCIPAL = [{ left: "-4%", top: "8%" }, { right: "-4%", top: "30%" }, { left: "2%", bottom: "0" }, { right: "0", bottom: "-6px" }];
const POS_FINAL = [{ left: "6%", top: "14%" }, { right: "8%", top: "26%" }, { left: "16%", bottom: "20%" }, { right: "14%", bottom: "16%" }];

/* ---------------------- Osinubes (dibujados en SVG, originales) ---------------------- */
function osoSVG(color, insignia) {
  const marcas = {
    luna: '<circle cx="60" cy="94" r="8" fill="#ffe066"/><circle cx="64" cy="91" r="7" fill="#fffdfb"/>',
    cupcake: '<path d="M50 90h20l-3 9H53z" fill="#ffb3d9"/><path d="M48 90q12-12 24 0z" fill="#ff8fc4"/>',
    cometa: '<path d="M60 84l7 9-7 10-7-10z" fill="#8ee6d6"/>',
    hongo: '<path d="M50 92a10 8 0 0 1 20 0z" fill="#ff8c8c"/><rect x="56" y="92" width="8" height="8" rx="2" fill="#fff"/>'
  };
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="28" cy="34" r="15" fill="${color}"/><circle cx="92" cy="34" r="15" fill="${color}"/>
    <circle cx="28" cy="34" r="8" fill="#ffd6ea"/><circle cx="92" cy="34" r="8" fill="#ffd6ea"/>
    <ellipse cx="60" cy="66" rx="44" ry="38" fill="${color}"/>
    <ellipse cx="60" cy="88" rx="24" ry="18" fill="#fffdfb"/>
    ${marcas[insignia] || ""}
    <ellipse cx="44" cy="60" rx="4.5" ry="6.5" fill="#4a3360"/><ellipse cx="76" cy="60" rx="4.5" ry="6.5" fill="#4a3360"/>
    <circle cx="45.5" cy="58" r="1.8" fill="#fff"/><circle cx="77.5" cy="58" r="1.8" fill="#fff"/>
    <ellipse cx="60" cy="70" rx="4" ry="3" fill="#6a4a7a"/>
    <path d="M55 76q5 5 10 0" stroke="#6a4a7a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="72" r="5" fill="#ff9ccb" opacity=".6"/><circle cx="86" cy="72" r="5" fill="#ff9ccb" opacity=".6"/>
  </svg>`;
}
function osoEl(i, pos = {}) {
  const o = CONFIG.osos[i % CONFIG.osos.length], d = document.createElement("div");
  d.className = "oso";
  d.innerHTML = osoSVG(o.color, o.insignia);
  d.style.animationDelay = -rnd(0, 6) + "s";
  Object.assign(d.style, pos);
  return d;
}

/* ---------------------- Fondo, globos, confeti y partículas ---------------------- */
function crearFondo() {
  const cielo = $("cielo");
  for (let i = 0; i < (REDUCIDO ? 2 : 5); i++) {               // Pocas nubes para que no se trabe en celulares
    const n = document.createElement("div");
    n.className = "nube";
    Object.assign(n.style, { top: rnd(4, 70) + "vh", animationDuration: rnd(45, 75) + "s", animationDelay: -rnd(0, 60) + "s", scale: rnd(.6, 1.2) });
    cielo.appendChild(n);
  }
  for (let i = 0; i < (REDUCIDO ? 0 : 14); i++) {
    const s = document.createElement("span");
    s.className = "estrella"; s.textContent = "✦";
    Object.assign(s.style, { left: rnd(0, 100) + "vw", top: rnd(0, 100) + "vh", fontSize: rnd(10, 22) + "px", animationDelay: -rnd(0, 2.4) + "s" });
    cielo.appendChild(s);
  }
}
function globos(n) {
  for (let i = 0; i < n; i++) {
    const g = document.createElement("div");
    g.className = "globo";
    Object.assign(g.style, {
      left: rnd(3, 95) + "%", animationDuration: rnd(14, 22) + "s", animationDelay: -rnd(0, 20) + "s",
      background: `radial-gradient(circle at 35% 30%, #fff 0 6%, ${COLORES[i % 5]} 45%)`
    });
    $("globos").appendChild(g);
  }
}
function confeti(n) {
  if (REDUCIDO) return;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i");
    c.className = "conf";
    Object.assign(c.style, { left: rnd(0, 100) + "vw", background: COLORES[i % 5], animationDuration: rnd(2.5, 4.5) + "s", animationDelay: rnd(0, .4) + "s" });
    c.style.setProperty("--x", rnd(-60, 60) + "px");
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}
function brotar(el, simbolo, n, color) {                         // Corazones o destellos alrededor de un elemento
  if (REDUCIDO) return;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    p.className = "particula"; p.textContent = simbolo;
    Object.assign(p.style, { left: x + "px", top: y + "px", color });
    const a = rnd(0, 6.28), d = rnd(40, 90);
    p.style.setProperty("--x", Math.cos(a) * d + "px");
    p.style.setProperty("--y", Math.sin(a) * d + "px");
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

/* ---------------------- Navegación entre secciones ---------------------- */
function ir(id) {
  document.querySelectorAll(".pantalla").forEach(s => s.classList.toggle("activa", s.id === id));
  if (id !== "s-video") vid.pause();                              // Al salir del video, la música recupera volumen
  if (id === "s-principal") revelar();
  if (id === "s-final") final();
}
function revelar() {                                              // Aparición progresiva de los elementos
  const els = document.querySelectorAll("#s-principal .rev");
  els.forEach(e => e.classList.remove("mostrar"));
  els.forEach((e, i) => setTimeout(() => e.classList.add("mostrar"), 300 + i * 450));
}
let finalListo = false;
function final() {
  $("mensaje-final").textContent = CONFIG.mensajeFinal;
  const arco = $("arco-final");
  arco.classList.remove("crecer"); void arco.offsetWidth; arco.classList.add("crecer");
  Reproductor.subirVolumen();                                                 // La música sube suavemente
  if (finalListo) return;
  finalListo = true;
  globos(5);
  for (let i = 0; i < 24; i++) {                                  // Lluvia suave: pocas partículas
    const s = document.createElement("span");
    s.className = i % 3 ? "est" : "cor";
    s.textContent = i % 3 ? "✦" : "♥";
    Object.assign(s.style, { left: rnd(0, 100) + "%", fontSize: rnd(12, 22) + "px", animationDuration: rnd(5, 9) + "s", animationDelay: -rnd(0, 8) + "s" });
    $("lluvia").appendChild(s);
  }
  POS_FINAL.forEach((p, i) => $("s-final").appendChild(osoEl(i + 1, p)));
}

/* ---------------------- 5. Video: música baja mientras se reproduce ---------------------- */
// Música y video nunca suenan a la vez; la canción sigue donde se quedó
vid.addEventListener("play", () => Reproductor.antesDeVideo());
vid.addEventListener("ended", () => Reproductor.despuesDeVideo());
vid.addEventListener("loadedmetadata", () => { $("aviso-video").hidden = true; });
vid.addEventListener("error", () => { $("aviso-video").hidden = false; });
$("btn-pantalla").onclick = () => {
  const f = vid.requestFullscreen || vid.webkitRequestFullscreen;
  if (f) f.call(vid);
};

/* ---------------------- 6. Carta: sobre, papel y máquina de escribir ---------------------- */
const sobre = $("sobre"), papel = $("papel"), textoCarta = $("texto-carta");
const parrafosCarta = [...CONFIG.cartaTexto, CONFIG.cartaFirma];
let escT = null;
function escribir() {
  clearTimeout(escT);
  textoCarta.innerHTML = "";
  if (REDUCIDO) {                                                 // Sin efecto si hay movimiento reducido
    parrafosCarta.forEach(t => { const p = document.createElement("p"); p.textContent = t; textoCarta.appendChild(p); });
    return;
  }
  textoCarta.classList.add("escribiendo");
  let i = 0, j = 0, p = null;
  const paso = () => {
    if (i >= parrafosCarta.length) { textoCarta.classList.remove("escribiendo"); return; }
    if (!p) { p = document.createElement("p"); textoCarta.appendChild(p); }
    p.textContent = parrafosCarta[i].slice(0, ++j);
    if (j < parrafosCarta[i].length) escT = setTimeout(paso, 30);
    else { i++; j = 0; p = null; escT = setTimeout(paso, 350); }
  };
  paso();
}
sobre.onclick = () => {
  if (sobre.classList.contains("abierto")) return;
  sobre.classList.add("abierto");
  brotar(sobre, "♥", 8, "#ff5fa8");
  setTimeout(() => {
    sobre.classList.add("gone");
    papel.hidden = false; papel.classList.add("out");
    $("pista-sobre").hidden = true;
    brotar(papel, "♥", 6, "#ff5fa8");
  }, 900);
  setTimeout(escribir, 1500);
};
$("btn-releer").onclick = escribir;

/* ---------------------- 7. Galería de fotos Polaroid ---------------------- */
// Fotos de CONFIG + las que detecte generar_playlist.py en assets/images
function listaFotos() {
  const extra = (window.FOTOS || []).filter(src => !CONFIG.fotos.some(f => f.src === src));
  const base = extra.length ? CONFIG.fotos.filter(f => (window.FOTOS || []).includes(f.src)) : CONFIG.fotos;
  return [...base, ...extra.map(src => ({ src, texto: "" }))];
}
function crearGaleria() {
  listaFotos().forEach((f, i) => {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--r", (i % 2 ? 3 : -3) + "deg");
    fig.style.background = PASTEL[i % 3];
    fig.style.animationDelay = -i * 1.3 + "s";
    fig.innerHTML = '<div class="pic"><span class="pic-ph">📷</span></div><input type="text" placeholder="Escribe una descripción…" aria-label="Descripción">';
    const pic = fig.querySelector(".pic"), txt = fig.querySelector("input");
    txt.value = f.texto;
    const img = new Image();
    let lista = false;
    img.alt = f.texto;
    img.onload = () => { lista = true; pic.querySelector(".pic-ph").remove(); pic.prepend(img); };
    if (f.src) img.src = f.src;                                    // Si no hay foto, se queda el marco bonito
    pic.onclick = () => { if (lista) abrirZoom(img.src, txt.value); };
    $("galeria").appendChild(fig);
  });
}
function abrirZoom(src, texto) {
  $("zoom-img").src = src; $("zoom-txt").textContent = texto; $("zoom").classList.add("on");
}
$("zoom").onclick = () => $("zoom").classList.remove("on");

/* ---------------------- 8. Velas para pedir un deseo ---------------------- */
function crearVelas(cont, n, base = 0) {
  for (let i = 0; i < n; i++) {
    const v = document.createElement("div");
    v.className = "vela";
    v.style.animationDelay = (base + i * .2) + "s";
    v.innerHTML = '<div class="llama"></div>';
    cont.appendChild(v);
  }
}
function soplar() {
  const b = $("btn-soplar");
  if (b.hidden) return;
  b.hidden = true;
  document.querySelectorAll("#velas-sorpresa .vela").forEach((v, i) => setTimeout(() => {
    v.classList.add("apagada");
    const h = document.createElement("div");
    h.className = "humo";
    v.appendChild(h);
    setTimeout(() => h.remove(), 1800);
  }, i * 160));
  confeti(50);
  brotar($("velas-sorpresa"), "✦", 12, "#ffe066");
  setTimeout(() => { $("mensaje-especial").hidden = false; $("btn-ultima").hidden = false; }, 900);
}
$("btn-soplar").onclick = soplar;

/* ---------------------- Inicio de la experiencia ---------------------- */
$("btn-abrir").onclick = () => {                                  // 2. Abrir el regalo
  const btn = $("btn-abrir");
  btn.hidden = true;
  $("regalo").classList.add("abierto");
  brotar($("regalo"), "✦", 12, "#ffe066");
  brotar($("regalo"), "♥", 8, "#ff5fa8");
  confeti(45);
  Reproductor.reproducir();                                                   // La música empieza al abrir el regalo
  Reproductor.mostrar();
  const o = CONFIG.osos[0];
  $("oso-bienvenida").innerHTML = `${osoSVG(o.color, o.insignia)}<div class="burbuja">¡Hola! Soy ${o.nombre}. ¡Bienvenid@ a nuestro mundo! 🎉</div>`;
  setTimeout(() => $("oso-bienvenida").classList.add("mostrar"), 400);
  const o2 = CONFIG.osos[1];
  $("oso-esquina").innerHTML = osoSVG(o2.color, o2.insignia);
  $("oso-esquina").classList.add("mostrar");
  globos(8);
  setTimeout(() => ir("s-principal"), 2800);
};
function iniciar() {
  $("texto-inicio").textContent = CONFIG.textoInicio;
  $("titulo").textContent = `¡Feliz cumpleaños, ${CONFIG.nombre}!`;
  $("mensaje").textContent = CONFIG.mensajePrincipal;
  $("mensaje-especial").textContent = CONFIG.mensajeDeseo;
  crearFondo();
  crearVelas($("velas-main"), 5, .4);
  crearVelas($("velas-sorpresa"), 5);
  POS_PRINCIPAL.forEach((p, i) => $("escena").appendChild(osoEl(i, p)));
  $("papel").insertAdjacentHTML("afterbegin", `<div class="papel-oso">${osoSVG(CONFIG.osos[2].color, CONFIG.osos[2].insignia)}</div>`);
  crearGaleria();
  vid.src = CONFIG.rutas.video;
  document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => ir(b.dataset.ir)));
  document.querySelectorAll(".btn").forEach(b => b.addEventListener("click", () => brotar(b, "♥", 5, "#ff5fa8")));
}
iniciar();
