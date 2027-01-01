/* =====================================================================
   🎵 REPRODUCTOR DE DIANAFEST (reproductor.js)
   - Lee las canciones de playlist.js (lo genera generar_playlist.py).
   - Las canciones están en assets/music/ con rutas relativas, así que
     funciona igual en tu PC y en Netlify.
   - Si no hay canciones, suena una melodía incluida.
   ===================================================================== */
const Reproductor = (() => {
  // ⚙️ AJUSTES: cámbialos solo si mueves carpetas o archivos
  const RUTA_MUSICA = "assets/music/";                  // Carpeta de canciones (relativa)
  const FAVORITA = "Mi canción favorita";               // Canción de bienvenida (sin extensión)
  const CLAVE_ALEATORIO = "dianafest_aleatorio";        // Aquí se recuerda el modo aleatorio
  const TIPOS = { mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", m4a: "audio/mp4", aac: "audio/aac" };
  const NOTAS = [523, 587, 659, 784, 880, 784, 659, 587]; // Melodía incluida (si no hay canciones)
  const MELODIA_DE_RESPALDO = false;                   // true = suena la melodía si no hay canciones (apagada)
  const MENSAJE_SIN_CANCIONES = "No hay canciones cargadas. Revisa la carpeta assets/music y ejecuta generar_playlist.py.";
  const NOMBRE_REPETIR = { off: "desactivada", una: "una canción" };

  const q = id => document.getElementById(id);
  const audio = q("audio");
  // iPhone y iPad no permiten cambiar el volumen desde la página: se oculta el control
  const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  let canciones = [];          // Lista cargada desde playlist.js
  let orden = [];              // Orden de reproducción (cambia con el modo aleatorio)
  let pos = 0;                 // Posición actual dentro de "orden"
  let sonando = false, ducked = false, volumen = .6;
  let aleatorio = false, repetir = "off";   // repetir: "off" | "una" (la lista siempre vuelve a empezar)
  let fallos = 0;
  try { aleatorio = localStorage.getItem(CLAVE_ALEATORIO) === "1"; } catch (e) {}
  let ctxA = null, ganancia = null, timerSint = null, tSint = 0;

  const actual = () => canciones[orden[pos]];
  const esSintetica = c => !c || !c.archivo;                    // Sin archivo (o sin canción) = no reproducir
  // encodeURIComponent cuida espacios, paréntesis y símbolos como # o ?
  const urlAudio = c => RUTA_MUSICA + encodeURIComponent(c.archivo);
  // Imágenes que elegiste tú (se guardan en este navegador, no en la carpeta)
  const CLAVE_IMAGENES = "dianafest_imagenes_propias";
  function imagenesPropias() {
    try { return JSON.parse(localStorage.getItem(CLAVE_IMAGENES) || "{}") || {}; }
    catch (e) { return {}; }
  }
  function guardarImagenes(g) {
    try { localStorage.setItem(CLAVE_IMAGENES, JSON.stringify(g)); return true; }
    catch (e) { aviso("No pude guardar la imagen: el navegador no tiene espacio. Prueba con una imagen más chica."); return false; }
  }
  // Reduce la imagen a 320 px para que quepa en el navegador
  function reducirImagen(archivo) {
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(archivo);
      const img = new Image();
      img.onload = () => {
        const esc = Math.min(1, 320 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * esc);
        c.height = Math.round(img.height * esc);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error("imagen no valida")); };
      img.src = url;
    });
  }
  const urlPortada = c => {
    const propia = imagenesPropias()[c.archivo];
    if (propia) return propia;                          // Tu imagen tiene prioridad
    return c.portada ? RUTA_MUSICA + encodeURIComponent(c.portada) : null;
  };
  // Actualiza la imagen en el reproductor y en la tarjeta
  function refrescarImagen() {
    const c = actual();
    if (!c) return;
    ponerPortada(c);
    ponerPortada(c, q("tarjeta-img"));
    q("rep-quitar-img").hidden = !imagenesPropias()[c.archivo];
    mostrarTarjeta();
  }
  const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";

  function aviso(texto) {
    q("rep-aviso").textContent = texto;
    q("rep-aviso").hidden = !texto;
  }

  /* ---------- Orden de reproducción ---------- */
  function mezclar(a) {                                          // Mezcla Fisher-Yates
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // En aleatorio, la canción indicada queda primero y el resto se mezcla
  function construirOrden(indiceActual) {
    orden = canciones.map((_, i) => i);
    if (!aleatorio) { pos = indiceActual || 0; return; }
    if (indiceActual === undefined) mezclar(orden);              // Al entrar: cualquiera
    else orden = [indiceActual, ...mezclar(orden.filter(i => i !== indiceActual))];
    pos = 0;
  }
  function marcarAleatorio() {
    q("aleatorio").classList.toggle("activo", aleatorio);
    q("aleatorio").setAttribute("aria-pressed", aleatorio);
  }

  /* ---------- Cargar una canción (sin reproducirla) ---------- */
  function cargarPos(p) {
    pos = (p + orden.length) % orden.length;
    const c = actual();
    audio.pause(); pararSint();
    if (esSintetica(c)) audio.removeAttribute("src");
    else audio.src = urlAudio(c);                                // Solo rutas de la lista: sin 404
    q("titulo-cancion").textContent = c.titulo || c.archivo;
    q("rep-titulo-min").textContent = c.titulo || c.archivo;
    q("rep-texto").textContent = c.texto || "";
    q("rep-texto").hidden = !c.texto;
    q("rep-quitar-img").hidden = !imagenesPropias()[c.archivo];
    ponerPortada(c);
    q("progreso").value = 0;
    q("tiempo-actual").textContent = "0:00";
    q("tiempo-total").textContent = "0:00";
    marcarLista();
  }
  function ponerPortada(c, cont = q("portada")) {
    const u = urlPortada(c);
    cont.textContent = "🎵";
    if (!u) return;
    const img = new Image();
    img.alt = "Portada del álbum";
    img.onload = () => { cont.textContent = ""; cont.appendChild(img); };
    img.onerror = () => { cont.textContent = "🎵"; };        // Si la portada falla, se queda la nota
    img.src = u;
  }

  /* ---------- Tarjeta "ahora suena" (aparece arriba y se oculta sola) ---------- */
  let tarjetaTimer = null;
  function mostrarTarjeta() {
    const c = actual();
    if (!c) return;
    q("tarjeta-titulo").textContent = c.titulo || c.archivo;
    q("tarjeta-texto").textContent = c.texto || "";
    q("tarjeta-texto").hidden = !c.texto;
    ponerPortada(c, q("tarjeta-img"));
    q("tarjeta").classList.add("visible");
    clearTimeout(tarjetaTimer);
    tarjetaTimer = setTimeout(() => q("tarjeta").classList.remove("visible"), 5000);
  }

  /* ---------- Reproducir y pausar ---------- */
  function reproducir() {
    porVideo = false; q("video").pause();
    if (!canciones.length) { aviso(MENSAJE_SIN_CANCIONES); return; }
    sonando = true;
    q("reproductor").classList.add("sonando");
    actualizarPlay();
    mostrarTarjeta();
    const c = actual();
    if (esSintetica(c)) return iniciarSint();
    const p = audio.play();
    if (p) p.catch(err => {
      // En celulares el navegador exige un toque: se pausa y se pide tocar ▶
      if (err && err.name === "NotAllowedError") { pausar(); aviso("Toca ▶ para escuchar la música 🎶"); }
    });
  }
  function pausar() {
    sonando = false;
    audio.pause(); pararSint();
    q("reproductor").classList.remove("sonando");
    q("tarjeta").classList.remove("visible");
    actualizarPlay();
  }
  /* ---------- Pausa y reanudación por el video ---------- */
  let porVideo = false;                         // true si el video interrumpió la canción
  function antesDeVideo() { if (sonando) { pausar(); porVideo = true; } }
  function despuesDeVideo() { if (porVideo) reproducir(); }

  function actualizarPlay() {
    const b = q("play");
    b.textContent = sonando ? "❚❚" : "▶";
    b.setAttribute("aria-label", sonando ? "Pausar" : "Reproducir");
  }

  /* ---------- Siguiente / anterior / repetición automática ---------- */
  function siguiente(dir = 1, automatico = false) {
    if (!canciones.length) return;
    if (automatico && repetir === "una") {                       // Repetir la misma canción
      audio.currentTime = 0;
      return reproducir();
    }
    if (aleatorio && dir > 0 && pos === orden.length - 1 && orden.length > 1) {
      const anterior = orden[pos];                               // Nueva mezcla sin repetir la última
      mezclar(orden);
      if (orden[0] === anterior) orden.push(orden.shift());
      pos = -1;
    }
    cargarPos(pos + dir);
    if (sonando) reproducir();                                   // Mantiene la música sin cortarla
  }

  /* ---------- Melodía incluida (si no hay canciones) ---------- */
  function iniciarSint() {
    if (timerSint) return;
    if (!ctxA) {
      ctxA = new (window.AudioContext || window.webkitAudioContext)();
      ganancia = ctxA.createGain();
      ganancia.connect(ctxA.destination);
    }
    ctxA.resume(); aplicarVolumen();
    let k = 0;
    timerSint = setInterval(() => {
      const t = ctxA.currentTime, o = ctxA.createOscillator(), g = ctxA.createGain();
      o.type = "triangle"; o.frequency.value = NOTAS[k++ % NOTAS.length];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.45, t + .05);
      g.gain.exponentialRampToValueAtTime(.001, t + .7);
      o.connect(g).connect(ganancia); o.start(t); o.stop(t + .75);
    }, 450);
  }
  function pararSint() { clearInterval(timerSint); timerSint = null; }

  /* ---------- Volumen y ducking (el video baja la música) ---------- */
  function aplicarVolumen() {
    const v = volumen * (ducked ? .2 : 1);                       // Con video: 20 % del volumen
    audio.volume = v;
    if (ganancia) ganancia.gain.value = v * .5;
  }
  function bajar(on) { ducked = on; aplicarVolumen(); }
  function subirVolumen() {                                      // Al final, la música sube poco a poco
    if (!sonando) reproducir();
    const ini = volumen;
    let t = 0;
    const id = setInterval(() => {
      t += .1;
      volumen = ini + (.9 - ini) * Math.min(t / 3, 1);
      q("volumen").value = volumen;
      aplicarVolumen();
      if (t >= 3) clearInterval(id);
    }, 100);
  }

  /* ---------- Lista de reproducción ---------- */
  function renderLista() {
    const ul = q("lista");
    ul.innerHTML = "";
    canciones.forEach((c, i) => {
      const li = document.createElement("li");
      li.textContent = `${i + 1}. ${c.titulo || c.archivo}`;   // textContent: nombres seguros
      li.dataset.i = i;
      li.onclick = () => { cargarPos(orden.indexOf(i)); reproducir(); };
      ul.appendChild(li);
    });
    marcarLista();
  }
  function marcarLista() {
    const cur = orden[pos];
    q("lista").querySelectorAll("li").forEach(li => li.classList.toggle("actual", +li.dataset.i === cur));
  }

  /* ---------- Carga de la lista ---------- */
  const limpio = s => s.normalize("NFC").trim().toLowerCase();
  const esFavorita = c => limpio(c.archivo.replace(/\.[^.]+$/, "")) === limpio(FAVORITA);
  const compatible = c => {
    const tipo = TIPOS[c.archivo.split(".").pop().toLowerCase()];
    return !!tipo && audio.canPlayType(tipo) !== "";
  };
  function cargarLista() {
    const datos = window.PLAYLIST_DATA;
    canciones = ((datos && datos.canciones) || []).filter(c => c && c.archivo && compatible(c));
    canciones.sort((a, b) => esFavorita(b) - esFavorita(a));     // La favorita va primero
    if (!canciones.length && MELODIA_DE_RESPALDO) {
      canciones = [{ titulo: "Melodía de nubes", archivo: null, portada: null }];
    }
    marcarAleatorio();
    if (!canciones.length) {
      q("titulo-cancion").textContent = "Sin canciones";
      q("rep-titulo-min").textContent = "Sin canciones";
      aviso(MENSAJE_SIN_CANCIONES);
      return;
    }
    construirOrden();
    cargarPos(pos);
    renderLista();
  }

  /* ---------- Inicio automático (o con el primer toque) ---------- */
  const GESTOS = ["click", "touchend", "keydown"];
  const quitarGestos = () => GESTOS.forEach(g => document.removeEventListener(g, primerGesto, true));
  function primerGesto(e) {
    quitarGestos();
    // El botón de inicio y el reproductor ya tienen su propia acción
    if (sonando || (e.target.closest && e.target.closest("#btn-abrir, #reproductor"))) return;
    reproducir();
  }
  function intentarInicio() {
    GESTOS.forEach(g => document.addEventListener(g, primerGesto, true));
    if (!canciones.length || esSintetica(actual())) return;
    const p = audio.play();
    if (p) p.then(() => {
      sonando = true;
      q("reproductor").classList.add("sonando");
      actualizarPlay();
    }).catch(() => {});                                          // Bloqueado: se espera el primer toque
  }

  /* ---------- Eventos del audio ---------- */
  audio.addEventListener("playing", () => { fallos = 0; aviso(""); });
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    q("progreso").value = audio.currentTime / audio.duration * 100;
    q("tiempo-actual").textContent = fmt(audio.currentTime);
  });
  audio.addEventListener("loadedmetadata", () => { q("tiempo-total").textContent = fmt(audio.duration); });
  audio.addEventListener("ended", () => siguiente(1, true));     // Reproducción automática
  audio.addEventListener("error", () => {
    if (esSintetica(actual()) || !sonando) return;
    fallos++;
    aviso(`No se pudo reproducir "${actual().titulo || actual().archivo}". Paso a la siguiente.`);
    if (fallos >= canciones.length) {                            // Ninguna canción funciona
      fallos = 0;
      pausar();
      aviso("Ninguna canción se pudo reproducir. Revisa assets/music y actualiza la lista.");
      return;
    }
    setTimeout(() => { if (sonando) siguiente(1); }, 1200);      // Si una falla, sigue con la otra
  });

  /* ---------- Controles ---------- */
  q("play").onclick = () => sonando ? pausar() : reproducir();
  q("sig").onclick = () => siguiente(1);
  q("ant").onclick = () => siguiente(-1);
  q("volumen").addEventListener("input", e => { volumen = +e.target.value; aplicarVolumen(); });
  q("progreso").addEventListener("input", e => {                // Barra de progreso interactiva
    const p = +e.target.value;
    if (esSintetica(actual())) tSint = p / 100 * 60;
    else if (audio.duration) audio.currentTime = p / 100 * audio.duration;
  });
  q("aleatorio").onclick = () => {                               // Modo aleatorio
    aleatorio = !aleatorio;
    try { localStorage.setItem(CLAVE_ALEATORIO, aleatorio ? "1" : "0"); } catch (e) {}
    construirOrden(orden[pos]);                                  // Mantiene la canción actual
    marcarAleatorio();
    marcarLista();
  };
  q("repetir").onclick = () => {                                 // Repetir la canción actual: sí / no
    repetir = repetir === "off" ? "una" : "off";
    const b = q("repetir");
    b.textContent = repetir === "una" ? "🔂" : "🔁";
    b.classList.toggle("activo", repetir !== "off");
    b.setAttribute("aria-label", "Repetir: " + NOMBRE_REPETIR[repetir]);
  };
  q("lista-btn").onclick = () => {                               // Mostrar u ocultar la lista
    const ul = q("lista"), mostrar = ul.hidden;
    ul.hidden = !mostrar;
    q("lista-btn").setAttribute("aria-expanded", mostrar);
    q("lista-btn").classList.toggle("activo", mostrar);
  };
  q("rep-minimizar").onclick = () => {                           // Minimizar sin detener la música
    const mini = q("reproductor").classList.toggle("mini");
    q("rep-minimizar").setAttribute("aria-expanded", !mini);
    q("rep-minimizar").setAttribute("aria-label", mini ? "Expandir reproductor" : "Minimizar reproductor");
    if (mini) q("lista").hidden = true;
  };
  if (esIOS) q("volumen-wrap").hidden = true;

  // Botones para elegir (🖼️) o quitar (✖) tu imagen de la canción actual
  const btnImg = document.createElement("button");
  btnImg.id = "rep-imagen";
  btnImg.className = "rep-icon-btn";
  btnImg.textContent = "🖼️";
  btnImg.title = "Elegir imagen para esta canción";
  btnImg.setAttribute("aria-label", "Elegir imagen para esta canción");
  const btnQuitar = document.createElement("button");
  btnQuitar.id = "rep-quitar-img";
  btnQuitar.className = "rep-icon-btn";
  btnQuitar.textContent = "✖";
  btnQuitar.title = "Quitar mi imagen";
  btnQuitar.setAttribute("aria-label", "Quitar mi imagen de esta canción");
  btnQuitar.hidden = true;
  q("rep-minimizar").after(btnImg);
  btnImg.after(btnQuitar);

  // Selector de archivos oculto: se abre con el botón 🖼️
  const inputImg = document.createElement("input");
  inputImg.type = "file";
  inputImg.accept = "image/*";
  inputImg.hidden = true;
  document.body.appendChild(inputImg);

  btnImg.onclick = () => inputImg.click();
  inputImg.onchange = async () => {
    const archivo = inputImg.files && inputImg.files[0];
    inputImg.value = "";
    if (!archivo || !actual()) return;
    try {
      const datos = await reducirImagen(archivo);
      const g = imagenesPropias();
      g[actual().archivo] = datos;
      guardarImagenes(g);
      refrescarImagen();
    } catch (e) {
      aviso("No pude usar esa imagen. Prueba con JPG, PNG o WEBP.");
    }
  };
  btnQuitar.onclick = () => {
    const g = imagenesPropias();
    delete g[actual().archivo];
    guardarImagenes(g);
    refrescarImagen();
  };

  // Texto sugerido bajo el nombre y tarjeta "ahora suena"
  const repTexto = document.createElement("div");
  repTexto.id = "rep-texto";
  repTexto.className = "rep-texto";
  repTexto.hidden = true;
  q("titulo-cancion").after(repTexto);

  const tarjeta = document.createElement("div");
  tarjeta.id = "tarjeta";
  tarjeta.className = "tarjeta";
  tarjeta.setAttribute("aria-live", "polite");
  tarjeta.innerHTML = '<div class="tarjeta-img" id="tarjeta-img">🎵</div>' +
    '<div class="tarjeta-info"><div class="tarjeta-titulo" id="tarjeta-titulo"></div>' +
    '<div class="tarjeta-texto" id="tarjeta-texto"></div></div>';
  document.body.appendChild(tarjeta);

  // Osito pequeño al lado del reproductor (decorativo). Para cambiar sus colores, edita los fill.
  const icono = document.createElement("div");
  icono.className = "rep-icono";
  icono.setAttribute("aria-hidden", "true");
  icono.innerHTML = '<svg viewBox="0 0 64 64">' +
    '<circle cx="16" cy="18" r="9" fill="#ffc2dd"/><circle cx="48" cy="18" r="9" fill="#ffc2dd"/>' +
    '<circle cx="16" cy="18" r="5" fill="#ffd6ea"/><circle cx="48" cy="18" r="5" fill="#ffd6ea"/>' +
    '<ellipse cx="32" cy="36" rx="20" ry="18" fill="#ffc2dd"/>' +
    '<ellipse cx="32" cy="44" rx="10" ry="8" fill="#fffdfb"/>' +
    '<circle cx="25" cy="33" r="2.6" fill="#4a3360"/><circle cx="39" cy="33" r="2.6" fill="#4a3360"/>' +
    '<path d="M28 40q4 3 8 0" stroke="#6a4a7a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M12 30a20 20 0 0 1 40 0" stroke="#8a5fc4" stroke-width="3" fill="none"/>' +
    '<rect x="8" y="28" width="7" height="12" rx="3" fill="#8a5fc4"/>' +
    '<rect x="49" y="28" width="7" height="12" rx="3" fill="#8a5fc4"/>' +
    '</svg>';
  q("reproductor").appendChild(icono);

  // Barra de progreso de la melodía incluida
  setInterval(() => {
    if (!(sonando && esSintetica(actual()))) return;
    tSint = (tSint + .25) % 60;
    q("progreso").value = tSint / 60 * 100;
    q("tiempo-actual").textContent = fmt(tSint);
  }, 250);

  cargarLista();
  intentarInicio();

  // Lo que usa script.js
  return {
    reproducir,
    pausar,
    subirVolumen,
    bajar,
    antesDeVideo,
    despuesDeVideo,
    mostrar() { q("reproductor").classList.add("show"); }
  };
})();
