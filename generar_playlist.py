#!/usr/bin/env python3
"""
🎵 GENERADOR DE PLAYLIST DE DIANAFEST

Lee las canciones de assets/music/ y crea playlist.json y playlist.js con rutas relativas.
playlist.js sirve para abrir index.html con doble clic; playlist.json sirve con servidor o en Netlify.
Úsalo cada vez que agregues o quites canciones:

    py generar_playlist.py        (Windows)
    python3 generar_playlist.py   (Mac / Linux)

Reglas:
- Solo incluye archivos que existen, así no hay errores 404.
- Si una canción tiene una imagen con el mismo nombre (por ejemplo
  "cancion.mp3" y "cancion.jpg"), esa imagen se usa como portada.
- Si ya editaste un "titulo" en playlist.json, el generador lo conserva.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent                 # Carpeta DianaFest
CARPETA_MUSICA = RAIZ / "assets" / "music"             # Donde pones tus canciones
SALIDA = RAIZ / "playlist.json"                        # Archivo que lee el reproductor en Netlify o con servidor
SALIDA_JS = RAIZ / "playlist.js"                       # Mismo contenido para abrir index.html con doble clic

# Lista de fotos para la galería (assets/images -> fotos.js)
FOTOS = sorted(p.name for p in (RAIZ / "assets" / "images").glob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif"} and not p.stem.lower().startswith("music-logo"))
if "--solo-musica" not in sys.argv:                    # Al publicar no se tocan las fotos
    (RAIZ / "fotos.js").write_text("window.FOTOS = " + json.dumps(["assets/images/" + n for n in FOTOS], ensure_ascii=False) + ";\n", encoding="utf-8")

FAVORITA = "mi canción favorita"                      # Siempre va primero
EXT_AUDIO = {".mp3", ".m4a", ".aac", ".wav", ".ogg"}   # Formatos de audio aceptados
EXT_IMAGEN = {".jpg", ".jpeg", ".png", ".webp"}        # Formatos de portada aceptados


def titulo_desde_nombre(archivo: Path) -> str:
    """Limpia el nombre para mostrarlo: quita '00 - ' al inicio y ' (1)' al final."""
    titulo = archivo.stem
    titulo = re.sub(r"^\s*\d+\s*-\s*", "", titulo)
    titulo = re.sub(r"\s*\(\d+\)\s*$", "", titulo)
    return titulo.strip() or archivo.name


def portada_para(archivo: Path, imagenes: dict):
    """Busca una imagen con el mismo nombre (sin importar mayúsculas)."""
    for ext in EXT_IMAGEN:
        nombre = (archivo.stem + ext).lower()
        if nombre in imagenes:
            return imagenes[nombre]
    return None


def orden_natural(p: Path):
    """La favorita primero; después por nombre (Canción 2 antes que Canción 10)."""
    nombre = unicodedata.normalize("NFC", p.stem).strip().lower()
    partes = [(0, int(x), "") if x.isdigit() else (1, 0, x) for x in re.split(r"(\d+)", nombre) if x]
    return (nombre != FAVORITA, partes)


def main():
    CARPETA_MUSICA.mkdir(parents=True, exist_ok=True)

    # Títulos que ya editaste a mano: se conservan
    anteriores = {}
    textos = {}
    if SALIDA.exists():
        try:
            datos = json.loads(SALIDA.read_text(encoding="utf-8"))
            for c in datos.get("canciones", []):
                if c.get("archivo") and c.get("texto"):
                    textos[c["archivo"]] = c["texto"]
                if c.get("archivo") and c.get("titulo"):
                    anteriores[c["archivo"]] = c["titulo"]
        except (json.JSONDecodeError, OSError):
            print("Aviso: playlist.json anterior no se pudo leer; se creará de nuevo.")

    archivos = sorted(CARPETA_MUSICA.iterdir(), key=orden_natural)
    imagenes = {p.name.lower(): p.name for p in archivos
                if p.is_file() and p.suffix.lower() in EXT_IMAGEN}

    canciones = []
    for archivo in archivos:
        if not archivo.is_file() or archivo.suffix.lower() not in EXT_AUDIO:
            continue
        portada = portada_para(archivo, imagenes)
        canciones.append({
            "titulo": anteriores.get(archivo.name, titulo_desde_nombre(archivo)),
            "archivo": archivo.name,              # Nombre real, con espacios y símbolos
            "portada": portada,                   # Nombre de la imagen o null
        })
        if archivo.name in textos:
            canciones[-1]["texto"] = textos[archivo.name]

    datos = {"canciones": canciones}
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SALIDA_JS.write_text("// Generado por generar_playlist.py. Para cambiar títulos, edita playlist.json y vuelve a ejecutar el script.\n"
                         "window.PLAYLIST_DATA = " + json.dumps(datos, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")

    if canciones:
        print(f"Listo: {len(canciones)} canción(es) guardadas en playlist.json")
        for i, c in enumerate(canciones, 1):
            print(f"  {i}. {c['titulo']}" + ("  (con portada)" if c["portada"] else ""))
    else:
        print("No encontré canciones en assets/music. Copia tus MP3 ahí y vuelve a ejecutar el script.")


if __name__ == "__main__":
    main()
