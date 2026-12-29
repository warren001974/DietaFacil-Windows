@echo off
setlocal
cd /d "%~dp0"
title Dieta Facil - Crear instalador Windows
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Herramientas\Crear-Instalador.ps1"
set "CODIGO=%ERRORLEVEL%"
echo.
if not "%CODIGO%"=="0" (
  echo Ha ocurrido un error. Lee el mensaje anterior.
) else (
  echo Proceso finalizado. Consulta INSTALADORES.
)
echo.
pause
exit /b %CODIGO%
