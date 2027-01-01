@echo off
cd /d "%~dp0"
where py >nul 2>nul && (py generar_playlist.py --solo-musica) || (python generar_playlist.py --solo-musica)
pause
