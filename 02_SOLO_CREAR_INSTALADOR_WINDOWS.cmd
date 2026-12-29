@echo off
setlocal
cd /d "%~dp0"
title Dieta Facil - Crear solo instalador Inno Setup
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Herramientas\Crear-Instalador.ps1" -SoloInstalador
set "CODIGO=%ERRORLEVEL%"
echo.
if not "%CODIGO%"=="0" (
  echo No se ha generado el instalador. Lee el mensaje anterior.
) else (
  echo Instalador generado. Consulta la carpeta INSTALADORES.
)
echo.
pause
exit /b %CODIGO%
