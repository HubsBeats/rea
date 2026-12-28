@echo off
rem The RUN command. "RUN HUBS DESIGNS" starts Hubs Designs.
rem "RUN HUBS DESIGNS UPDATE" downloads the latest version first.
setlocal
set "HD=%LOCALAPPDATA%\HubsDesigns"
if /i not "%~1"=="HUBS" goto usage
if /i not "%~2"=="DESIGNS" goto usage
if /i "%~3"=="UPDATE" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%HD%\install.ps1"
  exit /b %errorlevel%
)
if not "%~3"=="" goto usage
start "Hubs Designs" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%HD%\serve.ps1"
exit /b 0

:usage
echo Usage:
echo   RUN HUBS DESIGNS          start Hubs Designs in your browser
echo   RUN HUBS DESIGNS UPDATE   download the latest Hubs Designs
exit /b 1
