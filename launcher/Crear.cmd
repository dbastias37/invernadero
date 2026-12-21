@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
  echo Uso: Crear.cmd "ruta al index.html de produccion"
  exit /b 1
)
python empaquetar.py "%~f1" || exit /b 1
rc /nologo /fo inicio.res inicio.rc || exit /b 1
cl /nologo /Os /utf-8 /c inicio.c || exit /b 1
link /nologo /subsystem:windows /entry:start /machine:x64 /manifest:no /dynamicbase /nxcompat /out:Invernadero.exe inicio.obj inicio.res kernel32.lib shell32.lib shlwapi.lib user32.lib || exit /b 1
echo Listo: Invernadero.exe
