/* ===== CELULARES Y TABLETS: se carga al final ===== */
// Pantalla completa en iPhone (Safari y Chrome usan un método propio del video)
$("btn-pantalla").onclick = () => {
  try {
    if (vid.requestFullscreen) vid.requestFullscreen();
    else if (vid.webkitEnterFullscreen) { if (!vid.readyState) vid.play(); vid.webkitEnterFullscreen(); }
  } catch (e) { vid.play(); }
};
// Al bloquear el celular o cambiar de app: se pausan animaciones y se sincroniza el botón ▶
document.addEventListener("visibilitychange", () => {
  document.body.classList.toggle("oculta", document.hidden);
  if (!document.hidden && audio.paused && $("reproductor").classList.contains("sonando")) Reproductor.pausar();
});
// Confeti más ligero en pantallas táctiles
if (matchMedia("(pointer: coarse)").matches) {
  const confetiCompleto = confeti;
  confeti = n => confetiCompleto(Math.ceil(n * .6));
}
