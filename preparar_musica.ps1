# preparar_musica.ps1
# Copia tu cancion, su imagen y su texto a la carpeta DianaFest y regenera la lista.
#
# Uso: abre PowerShell dentro de la carpeta DianaFest y pega una sola linea, cambiando las rutas:
#   powershell -ExecutionPolicy Bypass -File .\preparar_musica.ps1 -Cancion "C:\Ruta\mi cancion.mp3" -Imagen "C:\Ruta\mi foto.jpg" -Texto "Para ti, con mucho amor"
#
# -Imagen y -Texto son opcionales. Puedes repetir el comando para cada cancion.

param(
    [Parameter(Mandatory = $true)]
    [string]$Cancion,              # Ruta completa del MP3 que quieres usar

    [string]$Imagen = "",          # Imagen para la tarjeta (opcional)

    [string]$Texto = ""            # Texto que aparece debajo del nombre (opcional)
)

$ErrorActionPreference = "Stop"

# Carpetas del proyecto (relativas a donde esta este script)
$Raiz      = Split-Path -Parent $MyInvocation.MyCommand.Path
$Musica    = Join-Path $Raiz "assets\music"
$Imagenes  = Join-Path $Raiz "assets\images"
$Videos    = Join-Path $Raiz "assets\videos"
$Playlist  = Join-Path $Raiz "playlist.json"
$Generador = Join-Path $Raiz "generar_playlist.py"

# 1. Crear las carpetas que falten
foreach ($carpeta in @($Musica, $Imagenes, $Videos)) {
    if (-not (Test-Path -LiteralPath $carpeta)) {
        New-Item -ItemType Directory -Path $carpeta | Out-Null
        Write-Host "Carpeta creada: $carpeta"
    }
}

# 2. Revisar la cancion
if (-not (Test-Path -LiteralPath $Cancion)) { throw "No encuentro la cancion: $Cancion" }
$extCancion = [System.IO.Path]::GetExtension($Cancion).ToLower()
if ($extCancion -notin @(".mp3", ".m4a", ".aac", ".wav", ".ogg")) {
    throw "Formato de cancion no valido: $extCancion. Usa MP3."
}
$nombreCancion = [System.IO.Path]::GetFileName($Cancion)
$baseCancion   = [System.IO.Path]::GetFileNameWithoutExtension($Cancion)

# 3. Copiar la cancion a assets\music (conserva su nombre)
$destinoCancion = Join-Path $Musica $nombreCancion
if ((Resolve-Path -LiteralPath $Cancion).Path -ne $destinoCancion) {
    Copy-Item -LiteralPath $Cancion -Destination $destinoCancion -Force
    Write-Host "Cancion copiada a assets\music"
}

# 4. Copiar la imagen con el MISMO nombre que la cancion: el generador la reconoce sola
if ($Imagen -ne "") {
    if (-not (Test-Path -LiteralPath $Imagen)) { throw "No encuentro la imagen: $Imagen" }
    $extImagen = [System.IO.Path]::GetExtension($Imagen).ToLower()
    if ($extImagen -notin @(".jpg", ".jpeg", ".png", ".webp")) {
        throw "Formato de imagen no valido: $extImagen. Usa JPG, PNG o WEBP."
    }
    # Copia temporal, por si la imagen ya estaba en assets\music con el mismo nombre
    $temporal = Join-Path $env:TEMP ("dianafest_" + [guid]::NewGuid().ToString() + $extImagen)
    Copy-Item -LiteralPath $Imagen -Destination $temporal -Force

    # Quitar imagenes viejas de esta cancion para que quede solo una
    Get-ChildItem -LiteralPath $Musica | Where-Object {
        $_.BaseName -eq $baseCancion -and $_.Extension.ToLower() -in @(".jpg", ".jpeg", ".png", ".webp")
    } | Remove-Item -Force

    Copy-Item -LiteralPath $temporal -Destination (Join-Path $Musica ($baseCancion + $extImagen)) -Force
    Remove-Item -LiteralPath $temporal -Force
    Write-Host "Imagen guardada como: $baseCancion$extImagen"
}

# 5. Regenerar la lista (playlist.json y playlist.js)
function Ejecutar-Generador {
    if (Get-Command py -ErrorAction SilentlyContinue) {
        & py $Generador
    } elseif (Get-Command python -ErrorAction SilentlyContinue) {
        & python $Generador
    } else {
        throw "No encuentro Python. Instalalo desde python.org y marca 'Add python.exe to PATH'."
    }
    if ($LASTEXITCODE -ne 0) { throw "El generador termino con error." }
}
Ejecutar-Generador

# 6. Guardar el texto sugerido (si lo pasaste) y volver a generar playlist.js
if ($Texto -ne "") {
    $lista = Get-Content -LiteralPath $Playlist -Raw -Encoding UTF8 | ConvertFrom-Json
    $encontrada = $false
    foreach ($c in $lista.canciones) {
        if ($c.archivo -eq $nombreCancion) {
            if ($c.PSObject.Properties.Name -contains "texto") { $c.texto = $Texto }
            else { $c | Add-Member -NotePropertyName "texto" -NotePropertyValue $Texto }
            $encontrada = $true
        }
    }
    if (-not $encontrada) { throw "La cancion no aparecio en playlist.json." }

    $json = $lista | ConvertTo-Json -Depth 5
    # Se guarda en UTF-8 SIN BOM, que es lo que lee Python
    [System.IO.File]::WriteAllText($Playlist, $json + "`n", (New-Object System.Text.UTF8Encoding($false)))
    Ejecutar-Generador
}

# 7. Resumen
Write-Host ""
Write-Host "Lista actualizada:" -ForegroundColor Green
$final = Get-Content -LiteralPath $Playlist -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($c in $final.canciones) {
    Write-Host ("  - " + $c.titulo + "  | texto: " + $c.texto + "  | portada: " + $c.portada)
}
Write-Host ""
Write-Host "Ahora abre index.html y presiona Ctrl + Shift + R." -ForegroundColor Yellow
