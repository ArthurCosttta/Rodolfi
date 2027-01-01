@echo off
powershell.exe -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:4173/' -TimeoutSec 3; if ($r.Content -match '<title>Rodolfi') {exit 0} } catch {} exit 1"
if errorlevel 1 (
  call "%~dp0Iniciar.cmd"
) else (
  start "" "http://127.0.0.1:4173/"
)
